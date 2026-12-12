"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { ARTISTS, RELEASES, GUESS_XP, artistById } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import { Marquee } from "@/components/Marquee";
import { ArtistPoster } from "@/components/ArtistTile";
import { VinylHero } from "@/components/VinylHero";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Scramble } from "@/components/Scramble";
import { burstFrom } from "@/components/burst";
import { sfx } from "@/lib/sfx";

const DAYS = {
  ro: ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};

function Mystery() {
  const s = useStore();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const answer = artistById(s.mystery.answerArtistId);
  const revealed = s.day === 7;
  const guessed = s.guess?.weekId === s.mystery.id ? s.guess : null;
  const worth = GUESS_XP[Math.min(s.day, 6) - 1];

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (q.length < 1) return [];
    return ARTISTS.filter((a) => a.name.toLowerCase().includes(q)).slice(0, 5);
  }, [value]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return setError(s.t("mystery_empty"));
    const g = s.submitGuess(value.trim());
    if (g.correct) {
      sfx.success();
      burstFrom(e.currentTarget as Element, 80);
    } else sfx.fail();
  };

  return (
    <section className="grid gap-8 border-b border-line pb-10 lg:grid-cols-[1.3fr_1fr]">
      <Reveal deps={[s.lang]}>
        <p data-reveal className="label text-magenta">● {s.t("mystery_kicker")}</p>
        <h1 data-reveal className="display mt-3 text-[clamp(4rem,14vw,10rem)]">
          {revealed && answer ? answer.name : s.t("mystery_title")}
        </h1>
        <ol className="mt-8 border-t border-line">
          {s.mystery.hints.map((h, i) => {
            const open = s.day >= i + 1;
            return (
              <li key={i} data-reveal className="grid grid-cols-[3rem_1fr] items-baseline gap-2 border-b border-line py-3">
                <span className={`label ${open ? "text-magenta" : "text-dim"}`}>{String(i + 1).padStart(2, "0")}</span>
                {open ? (
                  <Scramble text={s.p(h)} delay={i * 120} className="text-lg" />
                ) : (
                  <span className="label text-dim">
                    {s.t("mystery_locked")} · {DAYS[s.lang][i]}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </Reveal>

      <div className="flex flex-col justify-end gap-4">
        <div className="border border-line p-5">
          {revealed ? (
            <>
              <p className="label text-dim">{s.t("mystery_revealed")}</p>
              <p className="display mt-2 text-5xl text-magenta">{answer?.name}</p>
              {guessed && (
                <p className="mt-3">{guessed.correct ? `${s.t("mystery_correct")} · +${guessed.xp} XP` : s.t("mystery_wrong")}</p>
              )}
            </>
          ) : guessed ? (
            <>
              <p className={`display text-5xl md:text-6xl ${guessed.correct ? "text-magenta" : "text-alert"}`}>
                {guessed.correct ? s.t("mystery_correct") : s.t("mystery_wrong")}
              </p>
              <p className="label mt-3 text-dim">
                “{guessed.value}” · {DAYS[s.lang][guessed.day - 1]}
                {guessed.correct && <span className="text-magenta"> · +{guessed.xp} XP</span>}
              </p>
              <p className="mt-4 text-dim">{s.t("mystery_reveal_sunday")}</p>
            </>
          ) : (
            <form onSubmit={submit} className="relative">
              <p className="label text-dim">{s.t("mystery_now_worth")}</p>
              <p className="display text-7xl text-magenta">+{worth} XP</p>
              <p className="mb-4 mt-2 text-sm text-dim">{s.t("mystery_one_try")}</p>
              <label htmlFor="guess" className="label mb-2 block text-dim">{s.t("mystery_input")}</label>
              <input
                id="guess"
                className="field"
                value={value}
                autoComplete="off"
                onChange={(e) => { setValue(e.target.value); setError(""); }}
                placeholder="NOVA? INNA? …"
              />
              {suggestions.length > 0 && suggestions[0].name.toLowerCase() !== value.toLowerCase() && (
                <ul className="absolute inset-x-0 z-10 border border-t-0 border-line bg-ink">
                  {suggestions.map((a) => (
                    <li key={a.id}>
                      <button type="button" onClick={() => setValue(a.name)}
                        className="w-full px-4 py-2 text-left hover:bg-ink-2">
                        {a.name} <span className="label text-dim">{a.genre}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {error && <p className="mt-2 text-sm text-alert">{error}</p>}
              <button className="btn btn-hot mt-4 w-full">{s.t("mystery_send")}</button>
            </form>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="label mr-2 text-dim">{s.t("demo_day")}</span>
          {DAYS[s.lang].map((d, i) => (
            <button
              key={d}
              onClick={() => s.patch({ demoDay: i + 1 })}
              className={`label border px-2 py-1 ${s.day === i + 1 ? "border-magenta text-magenta" : "border-line text-dim hover:text-paper"}`}
            >
              {d.slice(0, 2)}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Discover() {
  const s = useStore();
  const rising = ARTISTS.filter((a) => a.emerging);
  const roster = ARTISTS.filter((a) => !a.emerging);

  return (
    <div className="space-y-12">
      <VinylHero />
      <Mystery />

      <div className="-mx-4">
        <Marquee items={["New release", "Rising stars", "2X XP", "Season 03", "Global Records"]} />
      </div>

      <ScrollReveal>
      <section>
        <div className="mb-4 flex items-end justify-between gap-4 border-b border-line pb-3">
          <h2 data-sr className="display text-5xl md:text-7xl"><Scramble text={s.t("rising")} /></h2>
          <p className="label max-w-xs text-right text-dim">{s.t("rising_sub")}</p>
        </div>
        <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
          {rising.map((a, i) => (
            <Link data-sr data-cursor="2x xp" key={a.id} href="/missions" className="group relative overflow-hidden bg-ink">
              <ArtistPoster artist={a} index={i} className="transition-[transform,background-color] duration-500 ease-out group-hover:-rotate-2 group-hover:scale-105 group-hover:bg-magenta-deep" />
              <span className="label absolute bottom-3 right-3 bg-magenta px-2 py-1 text-ink">{s.t("double_xp")}</span>
              <p className="p-3 text-sm text-dim">{s.p(a.bio)}</p>
            </Link>
          ))}
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section>
        <h2 data-sr className="display mb-4 border-b border-line pb-3 text-5xl md:text-7xl"><Scramble text={s.t("releases")} /></h2>
        <ul>
          {RELEASES.map((r, i) => {
            const a = artistById(r.artistId)!;
            return (
              <li data-sr key={r.id}>
                <Link href="/missions" className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-3 border-b border-line py-4 hover:bg-ink-2">
                  <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="display text-3xl group-hover:text-magenta md:text-4xl"><Scramble text={r.title} hover={false} /></span>
                    <span className="label ml-3 text-dim">{a.name}</span>
                  </span>
                  <span className="label text-dim">{r.date.slice(5).split("-").reverse().join(".")}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section>
        <h2 data-sr className="display mb-4 border-b border-line pb-3 text-5xl md:text-7xl"><Scramble text={s.t("roster")} /></h2>
        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {roster.map((a, i) => (
            <div data-sr key={a.id} className="group overflow-hidden bg-ink">
              <ArtistPoster artist={a} index={i} className="transition-[transform,background-color] duration-500 ease-out group-hover:scale-105 group-hover:bg-magenta-deep" />
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
