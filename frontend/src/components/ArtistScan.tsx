"use client";

// Artist presentation: a curved, draggable 3D carousel of backlit "portrait" cards,
// framed like a scanner HUD (fps, date, timer, counter) with a pixel-dissolve on change.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useStore } from "@/lib/store";
import type { Artist } from "@/lib/types";
import { reducedMotion } from "./motion";
import { Scramble } from "./Scramble";
import { sfx } from "@/lib/sfx";

type Filter = "all" | "rising" | "roster";
const CELLS = 48; // 6 x 8 dissolve grid on the active card

// Three silhouette variants so the placeholder portraits don't all look the same.
const HAIR = [
  "M50 16c-17 0-27 12-27 28 0 6 2 12 4 16l-2 14h50l-2-14c2-4 4-10 4-16 0-16-10-28-27-28z",
  "M50 18c-15 0-24 10-24 25 0 4 1 8 2 11l-6 30h56l-6-30c1-3 2-7 2-11 0-15-9-25-24-25z",
  "M50 20c-14 0-22 9-22 23 0 5 1 9 3 12l-1 5h40l-1-5c2-3 3-7 3-12 0-14-8-23-22-23z",
];

function Portrait({ artist, i }: { artist: Artist; i: number }) {
  if (artist.imageUrl) {
    return (
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={artist.imageUrl} alt="" className="h-full w-full object-cover grayscale contrast-125" draggable={false} />
        <div className="absolute inset-0 bg-magenta mix-blend-multiply" />
      </div>
    );
  }
  const hue = (i * 37) % 60; // small shift around the brand magenta
  return (
    <div className="absolute inset-0" style={{ filter: `hue-rotate(${hue - 30}deg)` }}>
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_35%,#ff2e93_0%,#b0005f_38%,#1a0010_70%,#050505_100%)]" />
      <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d={HAIR[i % HAIR.length]} fill="#070707" />
        <ellipse cx="50" cy="47" rx="17" ry="21" fill="#0b0b0b" />
        <path d="M41 64h18l2 12c14 3 26 9 32 20v29H7V96c6-11 18-17 32-20z" fill="#090909" />
        <ellipse cx="44" cy="44" rx="9" ry="13" fill="#ff2e93" opacity="0.13" />
      </svg>
      <span className="display absolute left-2 top-1 text-[2.2rem] leading-none text-paper/15">{artist.name.slice(0, 2)}</span>
    </div>
  );
}

export function ArtistScan() {
  const s = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const list = useMemo(() => {
    const rising = s.artists.filter((a) => a.emerging);
    const roster = s.artists.filter((a) => !a.emerging);
    return filter === "rising" ? rising : filter === "roster" ? roster : [...rising, ...roster];
  }, [s.artists, filter]);
  const n = list.length;

  const [active, setActive] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const cells = useRef<HTMLDivElement>(null);
  const fpsEl = useRef<HTMLSpanElement>(null);
  const timeEl = useRef<HTMLSpanElement>(null);
  const pos = useRef({ value: 0 });
  const activeRef = useRef(0);

  const wrap = useCallback((x: number) => ((x % n) + n) % n, [n]);

  // Places every card on the inside of a cylinder around the viewer.
  const layout = useCallback(() => {
    const first = cards.current[0];
    if (!first || !n) return;
    const w = first.offsetWidth;
    const R = w * 3.1;
    const step = (2 * Math.asin((w * 1.14) / 2 / R) * 180) / Math.PI;
    cards.current.forEach((el, i) => {
      if (!el) return;
      let off = i - pos.current.value;
      off = ((off % n) + n + n / 2) % n - n / 2; // shortest way round, so it loops
      const a = Math.abs(off);
      el.style.transform = `translate(-50%,-50%) translateZ(${R}px) rotateY(${off * step}deg) translateZ(${-R}px)`;
      el.style.opacity = a > 4.5 ? "0" : String(1 - Math.max(0, a - 2.5) * 0.45);
      el.style.filter = `brightness(${a < 0.5 ? 1 : 0.55})`;
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.pointerEvents = a > 4.5 ? "none" : "auto";
    });
    const idx = wrap(Math.round(pos.current.value));
    if (idx !== activeRef.current) {
      activeRef.current = idx;
      setActive(idx);
    }
  }, [n, wrap]);

  const goTo = useCallback((target: number) => {
    gsap.to(pos.current, {
      value: target,
      duration: reducedMotion() ? 0 : 0.9,
      ease: "power3.out",
      onUpdate: layout,
    });
  }, [layout]);

  const step = useCallback((dir: number) => goTo(Math.round(pos.current.value) + dir), [goTo]);

  // New list (filter changed): back to the first card.
  useEffect(() => {
    pos.current.value = 0;
    activeRef.current = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(0);
    requestAnimationFrame(layout);
  }, [list, layout]);

  useEffect(() => {
    const onResize = () => layout();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [layout]);

  // Pixel dissolve + click each time the active artist changes.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    sfx.hover();
    if (reducedMotion() || !cells.current) return;
    const els = cells.current.children;
    gsap.killTweensOf(els);
    gsap.set(els, { opacity: 1 });
    gsap.to(els, { opacity: 0, duration: 0.05, stagger: { amount: 0.45, from: "random" }, delay: 0.05 });
  }, [active]);

  // Drag with inertia; a tap on a side card brings it to the centre.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let startX = 0, startPos = 0, lastX = 0, lastT = 0, vel = 0, down = false, moved = 0;
    const per = () => (cards.current[0]?.offsetWidth ?? 200) * 1.1;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a, [data-noscan]")) return;
      down = true; moved = 0;
      startX = lastX = e.clientX; lastT = performance.now(); vel = 0;
      startPos = pos.current.value;
      gsap.killTweensOf(pos.current);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      pos.current.value = startPos - (e.clientX - startX) / per();
      layout();
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      if (moved < 6) {
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
        if (card) {
          const i = Number(card.dataset.card);
          let off = i - pos.current.value;
          off = ((off % n) + n + n / 2) % n - n / 2;
          goTo(Math.round(pos.current.value + off));
          return;
        }
      }
      goTo(Math.round(pos.current.value - (vel * 260) / per()));
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // leave vertical scroll to the page
      e.preventDefault();
      gsap.killTweensOf(pos.current);
      pos.current.value += e.deltaX / per();
      layout();
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(() => goTo(Math.round(pos.current.value)), 140);
    };
    let wheelEnd: ReturnType<typeof setTimeout>;
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("wheel", onWheel);
      clearTimeout(wheelEnd);
    };
  }, [layout, goTo, n]);

  // HUD: live fps and a running timer, written straight to the DOM (no re-render).
  useEffect(() => {
    let raf = 0, frames = 0, last = performance.now();
    const t0 = last;
    const tick = (now: number) => {
      frames++;
      if (now - last > 500) {
        if (fpsEl.current) fpsEl.current.textContent = `${Math.round((frames * 1000) / (now - last))} fps`;
        frames = 0; last = now;
      }
      if (timeEl.current) {
        const t = (now - t0) / 1000;
        const mm = String(Math.floor(t / 60)).padStart(2, "0");
        const ss = String(Math.floor(t % 60)).padStart(2, "0");
        const cs = String(Math.floor((t * 100) % 100)).padStart(2, "0");
        timeEl.current.textContent = `[ ${mm} : ${ss} : ${cs} ]`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const a = list[active];
  const today = new Date();
  const date = `[ ${String(today.getDate()).padStart(2, "0")} / ${String(today.getMonth() + 1).padStart(2, "0")} / ${String(today.getFullYear()).slice(2)} ]`;
  const ro = s.lang === "ro";
  const FILTERS: [Filter, string][] = [["all", ro ? "Toți" : "All"], ["rising", "Rising"], ["roster", "Global Records"]];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={ro ? "Artiști" : "Artists"}
      className="relative ml-[calc(50%-50vw)] w-screen overflow-hidden bg-[#040404] text-paper"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      }}
    >
      <div className="relative mx-auto flex min-h-[640px] h-[100dvh] max-h-[900px] flex-col">
        {/* warm glow + outline headline */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[45%] bg-[radial-gradient(70%_100%_at_50%_0%,rgba(255,46,147,0.35),transparent_70%)]" />
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />

        {/* HUD frame */}
        <div className="pointer-events-none absolute inset-3 sm:inset-5">
          {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
            <span key={c} className={`absolute h-5 w-5 border-paper/50 ${c}`} />
          ))}
          <span ref={fpsEl} className="label absolute left-3 top-2 text-[10px] text-dim">60 fps</span>
          <span className="label absolute bottom-2 left-3 text-[10px] text-dim">{date}</span>
          <span ref={timeEl} className="label absolute bottom-2 right-3 text-[10px] text-dim">[ 00 : 00 : 00 ]</span>
        </div>

        {/* counter + segmented controls */}
        <div className="relative z-10 flex flex-col items-center gap-2 pt-6 sm:pt-8">
          <span className="label text-[11px] text-paper/80">[ {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} ]</span>
          <div data-noscan className="flex items-stretch overflow-hidden rounded-md border border-line bg-ink-2/80 text-[11px] backdrop-blur">
            <button onClick={() => step(-1)} aria-label={ro ? "Artistul anterior" : "Previous artist"} className="px-3 py-1.5 hover:bg-line">‹</button>
            <button onClick={() => step(1)} aria-label={ro ? "Artistul următor" : "Next artist"} className="border-r border-line px-3 py-1.5 hover:bg-line">›</button>
            {FILTERS.map(([f, label]) => (
              <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f}
                className={`label px-3 py-1.5 ${filter === f ? "bg-magenta text-ink" : "hover:bg-line"}`}>
                {label}
              </button>
            ))}
          </div>
          <h2 className="pointer-events-none mt-2 select-none text-center font-[family-name:var(--font-anton)] text-[clamp(2.6rem,9vw,7rem)] uppercase leading-[0.9] text-transparent [-webkit-text-stroke:1px_rgba(242,239,230,0.55)]">
            {ro ? "Scanează artiștii" : "Scan the artists"}
          </h2>
        </div>

        {/* carousel */}
        <div
          ref={stage}
          tabIndex={0}
          data-cursor={ro ? "trage" : "drag"}
          className="relative z-10 flex-1 cursor-grab touch-pan-y select-none outline-none active:cursor-grabbing"
          style={{ perspective: "1100px" }}
        >
          <div className="absolute left-1/2 top-[46%] h-0 w-0" style={{ transformStyle: "preserve-3d" }}>
            {list.map((artist, i) => (
              <button
                key={artist.id}
                ref={(el) => { cards.current[i] = el; }}
                data-card={i}
                tabIndex={-1}
                aria-label={artist.name}
                className="absolute left-0 top-0 aspect-[3/4] w-[46vw] sm:w-[clamp(150px,19vw,210px)] overflow-hidden rounded-[3px] bg-ink-2 shadow-[0_30px_60px_rgba(0,0,0,0.6)] will-change-transform"
                style={{ backfaceVisibility: "hidden" }}
              >
                <Portrait artist={artist} i={i} />
                <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.28)_0_1px,transparent_1px_3px)]" />
                {artist.emerging && <span className="label absolute right-1.5 top-1.5 bg-magenta px-1.5 py-0.5 text-[9px] text-ink">2X XP</span>}
              </button>
            ))}
          </div>

          {/* frame + dissolve grid sit over the centre card */}
          <div className="pointer-events-none absolute left-1/2 top-[46%] aspect-[3/4] w-[calc(46vw+28px)] sm:w-[calc(clamp(150px,19vw,210px)+28px)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-paper/70">
            <div ref={cells} className="absolute inset-[14px] grid grid-cols-6 grid-rows-8 overflow-hidden rounded-[3px]">
              {Array.from({ length: CELLS }, (_, k) => <span key={k} className="bg-ink opacity-0" />)}
            </div>
          </div>
        </div>

        {/* name + bracket tags */}
        {a && (
          <div className="relative z-10 flex flex-col items-center gap-3 px-4 pb-12 text-center sm:pb-16">
            <p className="font-[family-name:var(--font-anton)] text-[clamp(2rem,5vw,3.5rem)] uppercase leading-none tracking-wide">
              <Scramble key={a.id} text={a.name} hover={false} />
            </p>
            <p className="label flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-paper/80">
              <span>[ {a.genre} ]</span>
              <span>[ {a.emerging ? (ro ? "Artist emergent" : "Emerging artist") : "Global Records"} ]</span>
              {a.emerging && <span className="text-magenta">[ 2X XP ]</span>}
            </p>
            <p className="max-w-md text-sm text-dim">{s.p(a.bio)}</p>
            <div className="flex gap-2">
              <Link href="/missions" className="btn btn-hot text-xs">{ro ? "Misiuni" : "Missions"} →</Link>
              <Link href="/play" className="btn text-xs">{ro ? "Joacă" : "Play"}</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
