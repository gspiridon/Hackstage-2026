"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { reducedMotion } from "@/components/motion";
import { useStore } from "@/lib/store";
import type { Text } from "@/lib/types";

/** The page name on the curtain, in the app's language (same words as the menu). */
const NAMES: Record<string, Text> = {
  "/": { ro: "Descoperă", en: "Discover" }, "/play": { ro: "Joacă", en: "Play" },
  "/missions": { ro: "Misiuni", en: "Missions" }, "/ranking": { ro: "Clasament", en: "Ranking" },
  "/shop": { ro: "Magazin", en: "Shop" }, "/profile": { ro: "Profil", en: "Profile" }, "/account": { ro: "Cont", en: "Account" },
  "/admin": { ro: "Verificare", en: "Review" }, "/admin/create": { ro: "Creare", en: "Create" },
  "/admin/insights": { ro: "Statistici", en: "Insights" }, "/admin/activity": { ro: "Oficial", en: "Official" },
};

/** Re-mounts on every navigation: a magenta curtain with the page name wipes away. */
export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const s = useStore();
  const curtain = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const page = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!curtain.current) return;
    if (reducedMotion()) {
      gsap.set(curtain.current, { display: "none" });
      return;
    }
    const tl = gsap.timeline();
    tl.set(curtain.current, { yPercent: 0, display: "flex" })
      .fromTo(word.current, { yPercent: 110 }, { yPercent: 0, duration: 0.35, ease: "power4.out" })
      .to(word.current, { yPercent: -110, duration: 0.3, ease: "power4.in" }, "+=0.1")
      .to(curtain.current, { yPercent: -100, duration: 0.55, ease: "expo.inOut" }, "<0.1")
      .from(page.current, { y: 60, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: "all" }, "<0.25")
      .set(curtain.current, { display: "none" });
    return () => { tl.kill(); };
  }, [path]);

  return (
    <>
      <div ref={curtain} aria-hidden="true"
        className="fixed inset-0 z-[55] hidden items-center justify-center overflow-hidden bg-magenta">
        <span ref={word} className="display block text-[clamp(4rem,18vw,14rem)] text-ink">{NAMES[path] ? s.p(NAMES[path]) : "Fan/Stage"}</span>
      </div>
      <div ref={page}>{children}</div>
    </>
  );
}
