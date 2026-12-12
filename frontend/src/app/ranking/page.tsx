"use client";

import { useStore, ME } from "@/lib/store";
import { DEMO_FANS } from "@/lib/mock";
import { seasonInfo } from "@/lib/season";
import { Reveal } from "@/components/motion";

export default function Ranking() {
  const s = useStore();
  const season = seasonInfo();
  const rows = [...DEMO_FANS, { id: ME.id, name: ME.name, xp: s.xp }].sort((a, b) => b.xp - a.xp);
  const [first, ...rest] = rows;

  return (
    <div>
      <Reveal deps={[s.lang, first.id]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">
          ● {s.t("season")} {String(season.number).padStart(2, "0")} · {s.t("week")} {season.week}/4 · {season.daysLeft} {s.t("days_left")}
        </p>
        <h1 data-reveal className="display mt-3 text-[clamp(3.5rem,11vw,8rem)]">{s.t("ranking_title")}</h1>
        <p data-reveal className="mt-3 max-w-xl text-dim">{s.t("ranking_sub")}</p>
      </Reveal>

      <div className={`mb-2 grid grid-cols-[auto_1fr] items-end gap-4 border-b border-line pb-6 ${first.id === ME.id ? "text-magenta" : ""}`}>
        <span className="display text-[clamp(7rem,24vw,16rem)] text-magenta">1</span>
        <div className="pb-4">
          <p className="display break-all text-4xl md:text-6xl">{first.name}{first.id === ME.id && ` (${s.t("you")})`}</p>
          <p className="label mt-2 text-dim">{first.xp.toLocaleString("en-US")} XP</p>
        </div>
      </div>

      <ol>
        {rest.map((f, i) => {
          const me = f.id === ME.id;
          return (
            <li key={f.id}
              className={`grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-3 border-b border-line py-4 ${me ? "bg-magenta px-3 text-ink" : ""}`}>
              <span className="display text-4xl">{i + 2}</span>
              <span className="text-lg">{f.name}{me && <span className="label ml-2">· {s.t("you")}</span>}</span>
              <span className="label">{f.xp.toLocaleString("en-US")} XP</span>
            </li>
          );
        })}
      </ol>
      <p className="label mt-4 text-dim">{s.t("demo_data")}</p>
    </div>
  );
}
