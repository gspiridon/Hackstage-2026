"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "./motion";

/** Ticker whose speed and direction follow the scroll: scroll fast and it races, scroll up and it reverses. */
export function Marquee({ items }: { items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const row = [...items, ...items, ...items, ...items];

  useEffect(() => {
    const el = track.current;
    if (!el || reducedMotion()) return;
    let x = 0;
    let dir = 1;
    let boost = 0;
    let lastY = window.scrollY;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (dy !== 0) dir = dy > 0 ? 1 : -1;
      boost += (Math.min(Math.abs(dy) * 40, 2400) - boost) * 0.1;
      x -= dir * (80 + boost) * dt;
      const half = el.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      el.style.transform = `translate3d(${x}px,0,0) skewX(${-dir * Math.min(boost / 120, 12)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="overflow-hidden border-y border-line bg-magenta text-ink" aria-hidden="true">
      <div ref={track} className="flex w-max whitespace-nowrap py-2 will-change-transform">
        {[0, 1].map((k) => (
          <div key={k} className="flex">
            {row.map((it, i) => (
              <span key={`${k}-${i}`} className="display px-4 text-2xl md:text-4xl">
                {it} <span className="pl-4">●</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
