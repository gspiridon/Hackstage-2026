"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useStore } from "@/lib/store";
import { reducedMotion } from "./motion";

/** "+60 XP" that bursts out of the score every time points land. */
export function AwardPop() {
  const { award } = useStore();
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !award) return;
    if (reducedMotion()) {
      gsap.set(el, { opacity: 1 });
      const id = setTimeout(() => gsap.set(el, { opacity: 0 }), 1800);
      return () => clearTimeout(id);
    }
    const tl = gsap.timeline();
    tl.fromTo(el, { opacity: 0, y: -6, scale: 0.4, rotate: -12 },
      { opacity: 1, y: 18, scale: 1.15, rotate: -6, duration: 0.45, ease: "back.out(3)" })
      .to(el, { y: 44, opacity: 0, duration: 0.8, ease: "power2.in" }, "+=0.9");
    return () => { tl.kill(); };
  }, [award]);

  if (!award) return null;
  return (
    <span
      ref={ref}
      aria-live="polite"
      className="display pointer-events-none absolute right-0 top-full whitespace-nowrap bg-magenta px-2 py-1 text-2xl text-ink opacity-0 sm:text-3xl"
    >
      +{award.xp} XP{award.coins ? ` · +${award.coins} FC` : ""}
    </span>
  );
}
