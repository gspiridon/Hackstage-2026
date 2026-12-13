"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { GAME_INFO, SCHEDULE, WEEKDAYS, dailyGame, type Round } from "@/lib/games";
import { DemoWeek } from "@/components/DemoWeek";
import { Reveal } from "@/components/motion";
import { burst } from "@/components/burst";
import { sfx } from "@/lib/sfx";
import Link from "next/link";

function Prompt({ r }: { r: Round }) {
  const s = useStore();
  if (r.type === "photo") {
    return (
      <div>
        <div role="img" aria-label={s.t("who_is_it")} className="relative aspect-square w-full max-w-[320px] overflow-hidden border border-line bg-ink-2">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${r.imageUrl})`,
              // Scaled up so the blur does not fade out at the edges.
              transform: r.blur ? "scale(1.15)" : undefined,
              filter: r.blur ? "blur(9px) grayscale(1) brightness(1.25) contrast(1.1)" : undefined,
            }}
          />
        </div>
        {r.blur && <p className="label mt-3 max-w-[320px] text-dim">{s.t("childhood_demo")}</p>}
        <p className="display mt-4 text-4xl">{s.t("who_is_it")}</p>
      </div>
    );
  }
  if (r.type === "albums") {
    return (
      <ul className="grid gap-px bg-line sm:grid-cols-3">
        {r.albums.map((a) => (
          <li key={a.title} className="bg-ink p-4">
            <p className="display text-3xl">{a.title}</p>
            <p className="label mt-1 text-dim">{a.year}</p>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      {r.artist && <p className="label text-magenta">{r.artist}</p>}
      {r.clues ? (
        <dl className="grid gap-px bg-line sm:grid-cols-2">
          {r.clues.map((c) => (
            <div key={c.label.en} className="bg-ink p-4">
              <dt className="label text-dim">{s.p(c.label)}</dt>
              <dd className="display mt-1 text-2xl">{typeof c.value === "string" ? c.value : s.p(c.value)}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="display mt-2 text-5xl md:text-7xl">{r.big}</p>
      )}
    </>
  );
}

function Quiz({ rounds, onFinish }: { rounds: Round[]; onFinish: (correct: number) => void }) {
  const s = useStore();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const r = rounds[i];
  const last = i === rounds.length - 1;

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === r.answer) { setCorrect((c) => c + 1); sfx.coin(); } else sfx.fail();
  };
  const next = () => {
    if (last) return onFinish(correct);
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div>
      <p className="label text-dim">{i + 1} / {rounds.length} · {s.t("score")} {correct}</p>
      <div className="my-6">
        <Prompt r={r} />
      </div>
      <div className="grid gap-px bg-line sm:grid-cols-2">
        {r.options.map((o, k) => {
          const state = picked === null ? "" : k === r.answer ? "bg-magenta text-ink" : k === picked ? "bg-alert text-ink" : "opacity-40";
          return (
            <button key={o} onClick={() => choose(k)} className={`bg-ink p-4 text-left text-lg transition-colors hover:bg-ink-2 ${state}`}>
              <span className="label mr-3">{String.fromCharCode(65 + k)}</span>{o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button onClick={next} className="btn btn-hot mt-6">{last ? s.t("finish") : s.t("next")} →</button>
      )}
    </div>
  );
}

function Puzzle({ image, onSolved }: { image: string; onSolved: () => void }) {
  const s = useStore();
  const [tiles, setTiles] = useState(() => {
    const t = [...Array(9).keys()];
    do t.sort(() => Math.random() - 0.5); while (t.every((v, i) => v === i));
    return t;
  });
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const solved = tiles.every((v, i) => v === i);

  const tap = (pos: number) => {
    if (solved) return;
    if (sel === null) return setSel(pos);
    if (sel !== pos) {
      const t = [...tiles];
      [t[sel], t[pos]] = [t[pos], t[sel]];
      setTiles(t);
      setMoves((m) => m + 1);
    }
    setSel(null);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,420px)_1fr]">
      <div className="grid aspect-square grid-cols-3 gap-0.5 bg-line">
        {tiles.map((v, pos) => (
          <button
            key={pos}
            onClick={() => tap(pos)}
            aria-label={`Tile ${pos + 1}`}
            className={`relative aspect-square overflow-hidden bg-ink-2 transition-transform ${sel === pos ? "scale-95 outline outline-2 outline-magenta" : ""}`}
          >
            {/* The whole photo at 3x the tile, cropped to a centred square, shifted to this tile's piece. */}
            <span
              className="pointer-events-none absolute bg-cover bg-center"
              style={{
                backgroundImage: `url(${image})`,
                width: "300%",
                height: "300%",
                left: `${-(v % 3) * 100}%`,
                top: `${-Math.floor(v / 3) * 100}%`,
              }}
            />
          </button>
        ))}
      </div>
      <div>
        <p className="label text-dim">{moves} {s.t("moves")}</p>
        <p className="mt-3 text-dim">{solved ? s.t("puzzle_done") : s.t("puzzle_help")}</p>
        {solved && <button onClick={onSolved} className="btn btn-hot mt-6">{s.t("who_is_it")} →</button>}
      </div>
    </div>
  );
}

const short = (d: string) => d.slice(0, 2);

/** FanCoins for a perfect bonus game. The Pass gives no XP, so the ranking stays fair. */
const BONUS_FC = 40;

/**
 * FAN/STAGE Pass: one extra game a day, with other rounds than today's game (another weekday's game,
 * rounds drawn for the next week). Rewards FanCoins only.
 */
function PassBonus({ day, week }: { day: number; week: number }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const [open, setOpen] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  // The next weekday's game that isn't the puzzle (the puzzle needs its own image of the day).
  const bonusDay = [1, 2, 3, 4, 5, 6].map((i) => ((day - 1 + i) % 7) + 1).find((d) => SCHEDULE[d - 1] !== "puzzle")!;
  const game = dailyGame(bonusDay, week + 1);
  const info = GAME_INFO[game.kind];
  const key = `pass-${day}-${week}`;
  const played = s.playedToday(key);

  if (!s.pass) {
    return (
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-dashed border-line p-5">
        <div>
          <p className="label text-magenta">FAN/STAGE Pass · {ro ? "joc bonus" : "bonus game"} 🔒</p>
          <p className="mt-1 text-sm text-dim">{ro
            ? `Cu Pass-ul ai încă un joc pe zi, cu până la +${BONUS_FC} FanCoins.`
            : `With the Pass you get one more game a day, up to +${BONUS_FC} FanCoins.`}</p>
        </div>
        <Link href="/shop" className="btn text-xs">{ro ? "Vezi Pass-ul" : "See the Pass"} →</Link>
      </section>
    );
  }

  const finish = (ratio: number) => {
    const fc = Math.round(BONUS_FC * ratio);
    s.patch((st) => ({ gamesPlayed: { ...st.gamesPlayed, [key]: new Date().toISOString().slice(0, 10) } }));
    s.give(0, fc);
    if (fc > 0) sfx.coin();
    setWon(fc);
    setOpen(false);
  };

  return (
    <section className="mt-6 border border-magenta bg-magenta/5 p-5 md:p-8">
      <p className="label text-magenta">FAN/STAGE Pass · {ro ? "joc bonus de azi" : "today's bonus game"}</p>
      <h2 className="display mt-2 text-4xl md:text-6xl">{s.p(info.name)}</h2>
      <p className="mt-3 text-dim">{s.p(info.how)}</p>
      <p className="label mt-2 text-[11px] text-dim">{ro
        ? "Doar FanCoins, fără XP: clasamentul rămâne egal pentru toți."
        : "FanCoins only, no XP: the ranking stays equal for everyone."}</p>
      {won !== null && <p className="mt-6 border border-magenta p-4 text-magenta">+{won} FC (Pass)</p>}
      {!open && (
        played
          ? <p className="label mt-6 text-dim">{s.t("played_today")}</p>
          : <button onClick={() => { setOpen(true); setWon(null); }} className="btn btn-hot mt-6">{s.t("start")} · +{BONUS_FC} FC</button>
      )}
      {open && (
        <div className="mt-8" key={key}>
          <Quiz rounds={game.rounds} onFinish={(c) => finish(c / game.rounds.length)} />
        </div>
      )}
    </section>
  );
}

export default function Play() {
  const s = useStore();
  const [open, setOpen] = useState(false);
  const [puzzleDone, setPuzzleDone] = useState(false);
  const [result, setResult] = useState<{ xp: number } | null>(null);

  // Dates only after hydration, so the prerendered page and the browser agree.
  if (!s.ready) return null;

  const day = s.day;
  const week = s.week;
  const game = dailyGame(day, week);
  const info = GAME_INFO[game.kind];
  const key = `${game.kind}-${week}`;
  const played = s.playedToday(key);

  const reset = () => { setOpen(false); setPuzzleDone(false); setResult(null); };

  const finish = (ratio: number) => {
    const xp = Math.round(info.xp * ratio);
    s.markPlayed(key, xp);
    if (xp > 0) { sfx.success(); burst(undefined, window.innerHeight * 0.4, 50); }
    setResult({ xp });
    setOpen(false);
  };

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <h1 data-reveal className="display text-[clamp(3.5rem,11vw,8rem)]">{s.t("play_title")}</h1>
        <p data-reveal className="label mt-3 text-dim">{s.t("play_sub")}</p>
      </Reveal>

      <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-1">
          <span className="label mr-2 text-dim">{s.t("demo_day")}</span>
          {WEEKDAYS.map((d, i) => (
            <button
              key={d.en}
              onClick={() => { s.patch({ demoDay: i + 1 }); reset(); }}
              className={`label border px-2 py-1 ${day === i + 1 ? "border-magenta text-magenta" : "border-line text-dim hover:text-paper"}`}
            >
              {short(s.p(d))}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <DemoWeek onChange={reset} />
        </div>
      </div>

      <section className="border border-magenta p-5 md:p-8">
        <p className="label text-magenta">{s.t("today_game")} · {s.p(WEEKDAYS[day - 1])}</p>
        <h2 className="display mt-2 text-5xl md:text-7xl">{s.p(info.name)}</h2>
        <p className="mt-3 text-dim">{s.p(info.how)}</p>

        {result && <p className="mt-6 border border-magenta p-4 text-magenta">+{result.xp} XP · +{Math.round(result.xp / 4)} FC</p>}

        {!open && (
          played
            ? <p className="label mt-6 text-dim">{s.t("played_today")}</p>
            : <button onClick={() => { setOpen(true); setResult(null); }} className="btn btn-hot mt-6">{s.t("start")} · +{info.xp} XP</button>
        )}

        {open && (
          <div className="mt-8" key={key}>
            {game.kind === "puzzle" && !puzzleDone
              ? <Puzzle image={game.puzzleImage!} onSolved={() => setPuzzleDone(true)} />
              : <Quiz rounds={game.rounds} onFinish={(c) => finish(c / game.rounds.length)} />}
          </div>
        )}
      </section>

      <PassBonus key={`${day}-${week}`} day={day} week={week} />

      <h3 className="label mt-10 mb-3 text-dim">{s.t("week_schedule")}</h3>
      <ol className="border-t border-line">
        {SCHEDULE.map((k, i) => {
          const isToday = i + 1 === day;
          const done = s.playedToday(`${k}-${week}`);
          return (
            <li key={k} className={`grid grid-cols-[5.5rem_1fr_auto] md:grid-cols-[8rem_1fr_auto] items-center gap-3 border-b border-line py-3 ${isToday ? "text-paper" : "text-dim"}`}>
              <span className={`label ${isToday ? "text-magenta" : ""}`}>{s.p(WEEKDAYS[i])}</span>
              <span className={isToday ? "display text-2xl" : ""}>{s.p(GAME_INFO[k].name)}</span>
              <span className="label">{done ? "✓" : isToday ? `+${GAME_INFO[k].xp} XP` : i + 1 > day ? <span aria-label={s.t("locked_until")}>🔒</span> : "—"}</span>
            </li>
          );
        })}
      </ol>
      <p className="label mt-6 text-dim">{s.t("games_source")}</p>
    </div>
  );
}
