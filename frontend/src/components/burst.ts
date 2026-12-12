import gsap from "gsap";
import { reducedMotion } from "./motion";

const COLORS = ["#ff2e93", "#f2efe6", "#ff2e93", "#b0005f"];
const SHAPES = ["■", "●", "✦", "+", "★"];

/** Confetti-style burst of magenta glyphs from a screen point. */
export function burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 46) {
  if (typeof document === "undefined" || reducedMotion()) return;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden";
  document.body.appendChild(layer);

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.textContent = SHAPES[i % SHAPES.length];
    el.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-size:${10 + Math.random() * 18}px;color:${COLORS[i % COLORS.length]};will-change:transform`;
    layer.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const power = 120 + Math.random() * 320;
    gsap.timeline()
      .to(el, {
        x: Math.cos(angle) * power,
        y: Math.sin(angle) * power - 120,
        rotate: Math.random() * 720 - 360,
        duration: 0.7,
        ease: "power3.out",
      })
      .to(el, { y: `+=${260 + Math.random() * 200}`, opacity: 0, duration: 0.9, ease: "power2.in" });
  }
  setTimeout(() => layer.remove(), 1800);
}

/** Burst from the center of an element. */
export function burstFrom(el: Element | null, count?: number) {
  if (!el) return burst(undefined, undefined, count);
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, count);
}
