"use client";

import { useStore } from "@/lib/store";

const PHASE = {
  ro: ["artist secret", "indicii", "artistul lunii · 2X", "artistul lunii · 2X · finala"],
  en: ["secret artist", "hints", "artist of the month · 2X", "artist of the month · 2X · final"],
};

/** Demo: pick the week of the 4-week season (1 secret, 2 hints, 3-4 artist of the month with double XP). */
export function DemoWeek({ onChange }: { onChange?: () => void }) {
  const s = useStore();
  const ro = s.lang === "ro";
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="label mr-2 text-dim">{s.t("demo_week")}</span>
      {[1, 2, 3, 4].map((w) => (
        <button key={w} type="button" title={PHASE[s.lang][w - 1]}
          onClick={() => { s.patch({ demoWeek: w }); onChange?.(); }}
          className={`label border px-2 py-1 ${s.season.week === w ? "border-magenta text-magenta" : "border-line text-dim hover:text-paper"}`}>
          {ro ? "S" : "W"}{w}
        </button>
      ))}
      <span className="label ml-2 text-dim">{PHASE[s.lang][s.season.week - 1]}</span>
    </div>
  );
}
