"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reducedMotion } from "./motion";
import { sfx } from "@/lib/sfx";

const INTERACTIVE = "a, button, [data-cursor], input, textarea, select, label";

/**
 * Custom cursor: a music note (top of the stem = hotspot) that swings with mouse speed,
 * grows over clickable things and bounces on click; a ring that grows and shows a label over links,
 * magnetic pull on primary buttons, and UI hover/click sounds. Desktop pointers only.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const pick = useRef<HTMLDivElement>(null);
  const note = useRef<SVGSVGElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnabled(window.matchMedia("(pointer: fine)").matches && !reducedMotion());
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.(INTERACTIVE)) sfx.click();
    };
    window.addEventListener("click", onClick);
    if (!enabled || !dot.current || !ring.current || !pick.current) return () => window.removeEventListener("click", onClick);
    document.documentElement.classList.add("note-cursor");
    const tilt = gsap.quickTo(pick.current, "rotation", { duration: 0.5, ease: "power3" });
    let lastX = 0;

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.35, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.35, ease: "power3" });
    let hovered: Element | null = null;
    let magnet: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
      tilt(Math.max(-28, Math.min(28, (e.clientX - lastX) * 1.4)));
      lastX = e.clientX;

      const el = (e.target as Element).closest?.(INTERACTIVE) ?? null;
      if (el !== hovered) {
        hovered = el;
        if (el) sfx.hover();
        const text = el?.getAttribute("data-cursor") ?? "";
        setLabel(text);
        gsap.to(ring.current, { scale: el ? (text ? 2.6 : 1.8) : 1, duration: 0.3, ease: "power3" });
        gsap.to(pick.current, { scale: el ? 1.2 : 1, duration: 0.4, ease: "back.out(3)" });
      }

      const m = (e.target as Element).closest?.(".btn-hot, [data-magnetic]") as HTMLElement | null;
      if (magnet && magnet !== m) gsap.to(magnet, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" });
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        gsap.to(m, {
          x: (e.clientX - (r.left + r.width / 2)) * 0.25,
          y: (e.clientY - (r.top + r.height / 2)) * 0.35,
          duration: 0.3,
          ease: "power3",
        });
      }
    };
    const onDown = () => {
      gsap.to(ring.current, { scale: 0.7, duration: 0.15 });
      // a little "beat" swing that springs back
      gsap.fromTo(pick.current, { rotation: -35 }, { rotation: 0, duration: 0.6, ease: "elastic.out(1.2, 0.35)" });
    };
    const onUp = () => gsap.to(ring.current, { scale: hovered ? 1.8 : 1, duration: 0.3, ease: "back.out(3)" });

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      document.documentElement.classList.remove("note-cursor");
      window.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={ring} aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full border border-magenta mix-blend-difference">
        {label && <span className="font-mono text-[5px] uppercase tracking-widest text-paper">{label}</span>}
      </div>
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[61]">
        {/* hotspot = top of the note stem; the glyph swings around it */}
        <div ref={pick} className="absolute -left-[12px] -top-[1px] h-[30px] w-[22px] origin-[12px_1px] drop-shadow-[0_0_6px_rgba(255,46,147,0.95)]">
          {/* eighth note */}
          <svg ref={note} viewBox="0 0 22 30" className="absolute inset-0 h-full w-full">
            <ellipse cx="7" cy="24.5" rx="5.6" ry="4.1" transform="rotate(-22 7 24.5)" fill="#ff2e93" stroke="#ffd1e8" strokeWidth="0.8" />
            <rect x="11.2" y="1" width="1.7" height="23" rx="0.8" fill="#ffd1e8" />
            <path d="M12.9 1c0.6 3.6 3.6 5.2 5.6 7.6 2 2.4 1.6 6 0.2 8.4 0.6-3.2-0.8-5.4-3-6.6-1.1-0.6-2.1-1-2.8-1.2z" fill="#ff2e93" stroke="#ffd1e8" strokeWidth="0.6" />
          </svg>
        </div>
      </div>
    </>
  );
}
