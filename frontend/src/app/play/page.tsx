"use client";

import { useState } from "react";
import { useStore, type GameId } from "@/lib/store";
import { EMOJI_ROUNDS, GAME_XP, LYRIC_ROUNDS, artistById } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import type { DictKey } from "@/lib/i18n";
import { burst } from "@/components/burst";
import { sfx } from "@/lib/sfx";

const GAMES: { id: GameId; key: DictKey }[] = [
  { id: "lyric", key: "game_lyric" },
  { id: "emoji", key: "game_emoji" },
  { id: "puzzle", key: "game_puzzle" },
];

type Round = { prompt: React.ReactNode; options: string[]; answer: number };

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
      <div className="my-6">{r.prompt}</div>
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

function Puzzle({ onFinish }: { onFinish: () => void }) {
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
            className={`aspect-square bg-no-repeat transition-transform ${sel === pos ? "scale-95 outline outline-2 outline-magenta" : ""}`}
            style={{
              backgroundImage: "url(/puzzle-poster.svg)",
              backgroundSize: "300% 300%",
              backgroundPosition: `${(v % 3) * 50}% ${Math.floor(v / 3) * 50}%`,
            }}
          />
        ))}
      </div>
      <div>
        <p className="label text-dim">{moves} {s.t("moves")}</p>
        <p className="mt-3 text-dim">{solved ? s.t("puzzle_done") : s.t("puzzle_help")}</p>
        {solved && <button onClick={onFinish} className="btn btn-hot mt-6">{s.t("finish")} · +{GAME_XP.puzzle} XP</button>}
      </div>
    </div>
  );
}

export default function Play() {
  const s = useStore();
  const [open, setOpen] = useState<GameId | null>(null);
  const [result, setResult] = useState<{ game: GameId; xp: number } | null>(null);

  const finish = (game: GameId, ratio: number) => {
    const xp = Math.round(GAME_XP[game] * ratio);
    s.markPlayed(game, xp);
    if (xp > 0) { sfx.success(); burst(undefined, window.innerHeight * 0.4, 50); }
    setResult({ game, xp });
    setOpen(null);
  };

  const lyricRounds: Round[] = LYRIC_ROUNDS.map((r) => ({
    prompt: (
      <>
        <p className="label text-magenta">{artistById(r.artistId)?.name}</p>
        <p className="display mt-2 text-4xl md:text-6xl">“{s.p(r.line)}”</p>
      </>
    ),
    options: r.options,
    answer: r.answer,
  }));
  const emojiRounds: Round[] = EMOJI_ROUNDS.map((r) => ({
    prompt: <p className="text-7xl md:text-8xl" aria-label="emoji hint">{r.emojis}</p>,
    options: r.options,
    answer: r.answer,
  }));

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <h1 data-reveal className="display text-[clamp(3.5rem,11vw,8rem)]">{s.t("play_title")}</h1>
        <p data-reveal className="label mt-3 text-dim">{s.t("play_sub")}</p>
      </Reveal>

      {result && (
        <p className="mb-6 border border-magenta p-4 text-magenta">
          {s.t(GAMES.find((g) => g.id === result.game)!.key)} · +{result.xp} XP · +{Math.round(result.xp / 4)} FC
        </p>
      )}

      <ul className="border-t border-line">
        {GAMES.map((g, i) => {
          const played = s.ready && s.playedToday(g.id);
          const isOpen = open === g.id;
          return (
            <li key={g.id} className="border-b border-line">
              <button
                disabled={played}
                onClick={() => { setOpen(isOpen ? null : g.id); setResult(null); }}
                className="group grid w-full grid-cols-[3rem_1fr_auto] items-center gap-3 py-6 text-left disabled:cursor-default"
              >
                <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
                <span className={`display text-4xl md:text-6xl ${played ? "text-dim" : "group-hover:text-magenta"}`}>{s.t(g.key)}</span>
                <span className="label text-dim">{played ? s.t("played_today") : `+${GAME_XP[g.id]} XP`}</span>
              </button>
              {isOpen && (
                <div className="pb-8 md:pl-[3.75rem]">
                  {g.id === "lyric" && <Quiz rounds={lyricRounds} onFinish={(c) => finish("lyric", c / lyricRounds.length)} />}
                  {g.id === "emoji" && <Quiz rounds={emojiRounds} onFinish={(c) => finish("emoji", c / emojiRounds.length)} />}
                  {g.id === "puzzle" && <Puzzle onFinish={() => finish("puzzle", 1)} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
