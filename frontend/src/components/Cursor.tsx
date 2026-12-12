"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { reducedMotion } from "./motion";
import { sfx } from "@/lib/sfx";

const INTERACTIVE = "a, button, [data-cursor], input, textarea, select, label";

/**
 * Custom cursor (dot + ring that grows and shows a label over links),
 * magnetic pull on primary buttons, and UI hover/click sounds.
 * Desktop pointers only; the native cursor stays visible.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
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
    if (!enabled || !dot.current || !ring.current) return () => window.removeEventListener("click", onClick);

    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08 });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08 });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.35, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.35, ease: "power3" });
    let hovered: Element | null = null;
    let magnet: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);

      const el = (e.target as Element).closest?.(INTERACTIVE) ?? null;
      if (el !== hovered) {
        hovered = el;
        if (el) sfx.hover();
        const text = el?.getAttribute("data-cursor") ?? "";
        setLabel(text);
        gsap.to(ring.current, { scale: el ? (text ? 2.6 : 1.8) : 1, duration: 0.3, ease: "power3" });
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
    const onDown = () => gsap.to(ring.current, { scale: 0.7, duration: 0.15 });
    const onUp = () => gsap.to(ring.current, { scale: hovered ? 1.8 : 1, duration: 0.3, ease: "back.out(3)" });

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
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
      <div ref={dot} aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] -ml-1 -mt-1 h-2 w-2 rounded-full bg-magenta" />
    </>
  );
}
