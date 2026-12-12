"use client";

import { useStore } from "@/lib/store";
import { Reveal } from "@/components/motion";

// Demo numbers. With the backend connected, these come from GET /api/insights.
const DATA = {
  total: 1248,
  sentiment: { positive: 78, neutral: 15, negative: 7 },
  liked: [
    { ro: "Refren", en: "Chorus", v: 82 },
    { ro: "Vocea artistului", en: "Vocals", v: 71 },
    { ro: "Instrumental", en: "Production", v: 63 },
    { ro: "Versuri", en: "Lyrics", v: 58 },
  ],
  rising: [
    { name: "NOVA", v: 412 },
    { name: "MIRA K", v: 318 },
    { name: "Luca Vânt", v: 245 },
    { name: "SAVA", v: 170 },
  ],
  collabs: [
    { pair: "INNA × NOVA", v: 96 },
    { pair: "The Motans × Luca Vânt", v: 71 },
    { pair: "Irina Rimes × MIRA K", v: 54 },
  ],
  insight: {
    ro: "Refrenul din Midnight Rain e cel mai apreciat element. Merită testat ca fragment principal în următoarea campanie TikTok.",
    en: "The Midnight Rain chorus is the most liked element. Worth testing as the main snippet in the next TikTok campaign.",
  },
};

function Bar({ label, value, max, suffix = "%" }: { label: string; value: number; max: number; suffix?: string }) {
  return (
    <li className="grid grid-cols-[8rem_1fr_3.5rem] items-center gap-3 py-2 md:grid-cols-[12rem_1fr_4rem]">
      <span className="truncate">{label}</span>
      <span className="h-3 bg-line"><span className="block h-full bg-magenta" style={{ width: `${(value / max) * 100}%` }} /></span>
      <span className="label text-right">{value}{suffix}</span>
    </li>
  );
}

export default function Insights() {
  const s = useStore();
  const lang = s.lang;
  return (
    <div className="space-y-10">
      <Reveal deps={[lang]} className="border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● Global Records · admin · {s.t("demo_data")}</p>
        <h1 data-reveal className="display mt-3 text-[clamp(3.5rem,11vw,8rem)]">{s.t("insights_title")}</h1>
        <p data-reveal className="mt-3 text-dim">{s.t("insights_sub")}</p>
      </Reveal>

      <section className="grid gap-px bg-line sm:grid-cols-4">
        <div className="bg-ink p-5"><p className="label text-dim">{s.t("feedback_count")}</p><p className="display mt-2 text-6xl">{DATA.total.toLocaleString("en-US")}</p></div>
        <div className="bg-ink p-5"><p className="label text-dim">{s.t("positive")}</p><p className="display mt-2 text-6xl text-magenta">{DATA.sentiment.positive}%</p></div>
        <div className="bg-ink p-5"><p className="label text-dim">{s.t("neutral")}</p><p className="display mt-2 text-6xl">{DATA.sentiment.neutral}%</p></div>
        <div className="bg-ink p-5"><p className="label text-dim">{s.t("negative")}</p><p className="display mt-2 text-6xl text-alert">{DATA.sentiment.negative}%</p></div>
      </section>

      <section className="border border-magenta p-5">
        <p className="label text-magenta">{s.t("ai_insight")} · Midnight Rain</p>
        <p className="display mt-3 text-3xl md:text-4xl">{DATA.insight[lang]}</p>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="display mb-3 border-b border-line pb-2 text-4xl">{s.t("liked_most")}</h2>
          <ul>{DATA.liked.map((x) => <Bar key={x.en} label={x[lang]} value={x.v} max={100} />)}</ul>
        </section>
        <section>
          <h2 className="display mb-3 border-b border-line pb-2 text-4xl">{s.t("top_rising")}</h2>
          <ul>{DATA.rising.map((x) => <Bar key={x.name} label={x.name} value={x.v} max={DATA.rising[0].v} suffix="" />)}</ul>
        </section>
      </div>

      <section>
        <h2 className="display mb-3 border-b border-line pb-2 text-4xl">{s.t("wanted_collabs")}</h2>
        <ol>
          {DATA.collabs.map((c, i) => (
            <li key={c.pair} className="grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b border-line py-3">
              <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
              <span className="display text-3xl">{c.pair}</span>
              <span className="label text-dim">{c.v} fans</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
