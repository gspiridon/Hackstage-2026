"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { reducedMotion } from "./motion";
import type { Status } from "@/lib/types";

const COLORS: Record<Status, string> = {
  approved: "text-magenta border-magenta",
  pending: "text-paper border-paper",
  rejected: "text-alert border-alert",
};

/** The big verdict moment: a stamp slams onto the screen. */
export function Stamp({ status, label, sub, onDone }: {
  status: Status;
  label: string;
  sub: string;
  onDone: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const stamp = useRef<HTMLDivElement>(null);

  const cb = useRef(onDone);
  const done = useRef(false);
  useLayoutEffect(() => { cb.current = onDone; });
  const finish = () => {
    if (done.current) return;
    done.current = true;
    cb.current();
  };

  useLayoutEffect(() => {
    const timer = setTimeout(finish, 2600);
    if (!reducedMotion() && box.current && stamp.current) {
      const tl = gsap.timeline();
      tl.fromTo(box.current, { opacity: 0 }, { opacity: 1, duration: 0.15 })
        .fromTo(stamp.current,
          { scale: 3.2, rotate: -24, opacity: 0 },
          { scale: 1, rotate: -8, opacity: 1, duration: 0.45, ease: "back.out(2.2)" })
        .fromTo(box.current, { x: -10 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" }, "<0.3");
    }
    return () => clearTimeout(timer);
     
  }, []);

  return (
    <div
      ref={box}
      role="status"
      onClick={finish}
      className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-ink/85 p-6 backdrop-blur-sm"
    >
      <div ref={stamp} className={`border-[6px] px-6 py-4 text-center md:px-12 ${COLORS[status]}`} style={{ transform: "rotate(-8deg)" }}>
        <div className="display text-[clamp(3rem,11vw,8rem)]">{label}</div>
        <div className="label mt-2 text-sm">{sub}</div>
      </div>
    </div>
  );
}
