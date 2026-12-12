"use client";

import { useEffect, useRef, useState } from "react";
import { reducedMotion } from "./motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>?!";

/** Text that decodes from random glyphs, like a signal locking in. Replays on hover. */
export function Scramble({ text, className, delay = 0, hover = true }: {
  text: string;
  className?: string;
  delay?: number;
  hover?: boolean;
}) {
  const [out, setOut] = useState(text);
  const raf = useRef(0);

  /** fast = hover replay: a quick flicker instead of the full first reveal. */
  const run = (startDelay: number, fast = false) => {
    if (reducedMotion()) return setOut(text);
    cancelAnimationFrame(raf.current);
    const start = performance.now() + startDelay;
    const dur = fast ? Math.min(260, 90 + text.length * 12) : Math.min(900, 250 + text.length * 35);
    const tick = (now: number) => {
      const p = Math.max(0, (now - start) / dur);
      const revealed = Math.floor(p * text.length);
      setOut(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < revealed ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(""),
      );
      if (p < 1) raf.current = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    // Starts a requestAnimationFrame animation; the first frame's state is the scrambled text.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    run(delay);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <span className={className} onMouseEnter={hover ? () => run(0, true) : undefined} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </span>
  );
}
