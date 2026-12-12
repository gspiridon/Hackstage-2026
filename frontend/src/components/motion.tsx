"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Animates every child marked with data-reveal: lines rise in, one after another. */
export function Reveal({ children, className, deps = [] }: {
  children: React.ReactNode;
  className?: string;
  deps?: unknown[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!ref.current || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-reveal]", {
        yPercent: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power4.out",
        stagger: 0.07,
      });
    }, ref);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Number that tweens to its new value. */
export function Counter({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = prev.current;
    prev.current = value;
    if (reducedMotion() || from === value) {
      el.textContent = value.toLocaleString("en-US");
      return;
    }
    const o = { v: from };
    const tw = gsap.to(o, {
      v: value,
      duration: 1.2,
      ease: "power2.out",
      onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString("en-US"); },
    });
    gsap.fromTo(el, { scale: 1.35, display: "inline-block" }, { scale: 1, duration: 0.9, ease: "elastic.out(1, 0.4)" });
    return () => { tw.kill(); };
  }, [value]);
  return <span ref={ref} className={className}>{value.toLocaleString("en-US")}</span>;
}
