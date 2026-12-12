"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { GR_ARTISTS, GUESS_XP, artistById } from "@/lib/mock";
import { DemoWeek } from "@/components/DemoWeek";
import Link from "next/link";
import { LATEST } from "@/lib/latest";
import { TrackPlayer } from "@/components/TrackPlayer";
import { Reveal } from "@/components/motion";
import { Marquee } from "@/components/Marquee";
import { ArtistScan } from "@/components/ArtistScan";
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
  // Season: week 1 secret, week 2 one hint a day (reveal on Sunday), weeks 3-4 announced as artist of the month.
  const phase = s.season.week;
  const revealed = phase >= 3 || (phase === 2 && s.day === 7);
  const hintsOpen = phase === 1 ? 0 : phase === 2 ? s.day : 6;
  const ro = s.lang === "ro";
  const guessed = s.guess?.weekId === s.mystery.id ? s.guess : null;
  const worth = GUESS_XP[Math.min(s.day, 6) - 1];

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (q.length < 1) return [];
    return GR_ARTISTS.filter((a) => a.name.toLowerCase().includes(q)).slice(0, 5);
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
        <h1 data-reveal className="display neon mt-3 text-[clamp(4rem,14vw,10rem)]">
          {revealed && answer ? answer.name : s.t("mystery_title")}
        </h1>
        <ol className="mt-8 border-t border-line">
          {s.mystery.hints.map((h, i) => {
            const open = hintsOpen >= i + 1;
            return (
              <li key={i} data-reveal className="grid grid-cols-[3rem_1fr] items-baseline gap-2 border-b border-line py-3">
                <span className={`label ${open ? "text-magenta" : "text-dim"}`}>{String(i + 1).padStart(2, "0")}</span>
                {open ? (
                  <Scramble text={s.p(h)} delay={i * 120} className="text-lg" />
                ) : (
                  <span className="label text-dim">
                    {s.t("mystery_locked")} · {phase === 1 ? (ro ? "săptămâna 2, " : "week 2, ") : ""}{DAYS[s.lang][i]}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </Reveal>

      <div className="flex flex-col justify-end gap-4">
        <div className="border border-line p-5">
          {phase === 1 ? (
            <>
              <p className="label text-dim">{ro ? "Săptămâna 1 · artistul lunii e secret" : "Week 1 · the artist of the month is secret"}</p>
              <p className="display neon mt-2 text-7xl">???</p>
              <p className="mt-3 text-dim">{ro
                ? `Din săptămâna 2 primești un indiciu pe zi. Ghicește-l cât mai devreme: până la +${GUESS_XP[0]} XP.`
                : `From week 2 you get one hint a day. Guess early: up to +${GUESS_XP[0]} XP.`}</p>
            </>
          ) : revealed ? (
            <>
              <p className="label text-dim">{phase >= 3 ? (ro ? `Săptămâna ${phase} · artistul lunii` : `Week ${phase} · artist of the month`) : s.t("mystery_revealed")}</p>
              <p className="display mt-2 text-5xl text-magenta">{answer?.name}</p>
              {phase >= 3 && (
                <>
                  <p className="mt-3 text-dim">{ro ? "Misiunile lui dau XP dublu până la finalul lunii. Apoi se alege câștigătorul lunii din clasament."
                    : "Their missions give double XP until the end of the month. Then the ranking picks the fan of the month."}</p>
                  <Link href="/missions" className="btn btn-hot mt-4 inline-block text-xs">{ro ? "Misiuni 2X" : "2X missions"} →</Link>
                </>
              )}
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
              <p className="display neon text-7xl">+{worth} XP</p>
              <p className="mb-4 mt-2 text-sm text-dim">{s.t("mystery_one_try")}</p>
              <label htmlFor="guess" className="label mb-2 block text-dim">{s.t("mystery_input")}</label>
              <input
                id="guess"
                className="field"
                value={value}
                autoComplete="off"
                onChange={(e) => { setValue(e.target.value); setError(""); }}
                placeholder="INNA? Irina Rimes? …"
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

        <DemoWeek />
        {phase === 2 && <div className="flex flex-wrap items-center gap-1">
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
        </div>}
      </div>
    </section>
  );
}

// Newest real Global Records releases (one per artist, duplicates of a duet removed).
const NEWEST = Object.entries(LATEST)
  .filter(([, t], i, all) => all.findIndex(([, u]) => u.preview === t.preview) === i)
  .sort(([, x], [, y]) => y.date.localeCompare(x.date))
  .slice(0, 10);

export default function Discover() {
  const s = useStore();

  return (
    <div className="space-y-12">
      <VinylHero />
      <Mystery />

      <div className="-mx-4">
        <Marquee items={s.lang === "ro"
          ? ["Lansări noi", "În ascensiune", "Artistul lunii", "Sezonul 03", "Global Records"]
          : ["New release", "Rising stars", "Artist of the month", "Season 03", "Global Records"]} />
      </div>

      <ArtistScan />

      <ScrollReveal>
      <section>
        <h2 data-sr className="display mb-4 border-b border-line pb-3 text-5xl md:text-7xl"><Scramble text={s.t("releases")} /></h2>
        <ul>
          {NEWEST.map(([id, t], i) => (
            <li data-sr key={id} className="grid grid-cols-[2.5rem_1fr] items-center gap-3 border-b border-line py-3 hover:bg-ink-2">
              <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
              <TrackPlayer track={t} ro={s.lang === "ro"} compact />
            </li>
          ))}
        </ul>
        <p className="label mt-3 text-[10px] text-dim">{s.lang === "ro" ? "Fragmente oficiale de 30 s · Apple Music" : "Official 30 s previews · Apple Music"}</p>
      </section>
      </ScrollReveal>
    </div>
  );
}
