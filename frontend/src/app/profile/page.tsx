"use client";

import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { ARTISTS, REWARDS_WIN1, REWARDS_WIN2, SHOP, artistById } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import type { RewardOption } from "@/lib/types";

function RewardRow({ title, options, chosen, locked, onChoose, lockedAt }: {
  title: string;
  options: RewardOption[];
  chosen?: string;
  locked: boolean;
  lockedAt: number;
  onChoose: (id: string) => void;
}) {
  const s = useStore();
  return (
    <div className={`border-t border-line pt-4 ${locked ? "opacity-40" : ""}`}>
      <p className="label mb-3 text-dim">
        {title}{locked && ` · ${s.t("reward_locked")} ${lockedAt} ${lockedAt === 1 ? "win" : "wins"}`}
      </p>
      <div className="grid gap-px bg-line sm:grid-cols-2">
        {options.map((o) => {
          const isChosen = chosen === o.id;
          return (
            <button key={o.id} disabled={locked || (!!chosen && !isChosen)} onClick={() => onChoose(o.id)}
              className={`bg-ink p-5 text-left transition-colors enabled:hover:bg-ink-2 ${isChosen ? "outline outline-2 -outline-offset-2 outline-magenta" : ""}`}>
              <span className="display block text-3xl">{s.p(o.title)}</span>
              <span className="mt-2 block text-dim">{s.p(o.description)}</span>
              <span className={`label mt-4 block ${isChosen ? "text-magenta" : "text-paper"}`}>
                {isChosen ? `✓ ${s.t("reward_chosen")}` : `${s.t("reward_choose")} →`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CollabPicker() {
  const s = useStore();
  const [a, setA] = useState(s.collab?.[0] ?? "");
  const [b, setB] = useState(s.collab?.[1] ?? "");
  if (s.collab) {
    return (
      <div className="border border-magenta p-5">
        <p className="label text-magenta">{s.t("collab_sent")}</p>
        <p className="display mt-3 text-[clamp(2.5rem,8vw,5rem)]">
          {artistById(s.collab[0])?.name} <span className="text-magenta">×</span> {artistById(s.collab[1])?.name}
        </p>
      </div>
    );
  }
  return (
    <div className="border border-line p-5">
      <p className="label mb-3 text-dim">{s.t("collab_pick")}</p>
      <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <select className="field" value={a} onChange={(e) => setA(e.target.value)}>
          <option value="">—</option>
          {ARTISTS.filter((x) => x.id !== b).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <span className="display text-center text-5xl text-magenta">×</span>
        <select className="field" value={b} onChange={(e) => setB(e.target.value)}>
          <option value="">—</option>
          {ARTISTS.filter((x) => x.id !== a).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <button disabled={!a || !b} onClick={() => s.patch({ collab: [a, b] })} className="btn btn-hot mt-4">
        {s.t("collab_send")}
      </button>
    </div>
  );
}

function SessionPicker() {
  const s = useStore();
  return (
    <div className="border border-line p-5">
      <label className="label mb-3 block text-dim" htmlFor="sess">{s.t("session_pick")}</label>
      <select id="sess" className="field" value={s.sessionArtist ?? ""} onChange={(e) => s.patch({ sessionArtist: e.target.value })}>
        <option value="">—</option>
        {ARTISTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
    </div>
  );
}

export default function Profile() {
  const s = useStore();
  const toNext = 1000 - (s.xp % 1000);
  const detective = s.guess?.correct;
  const purchases = s.purchases.map((id) => SHOP.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="space-y-12">
      <Reveal deps={[s.lang]} className="border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● @{ME.name}</p>
        <h1 data-reveal className="display neon mt-3 text-[clamp(4rem,14vw,10rem)]">{s.t("level")} {s.level}</h1>
        <div data-reveal className="mt-4 h-2 w-full max-w-xl bg-line">
          <div className="h-full bg-magenta transition-[width] duration-700" style={{ width: `${(s.xp % 1000) / 10}%` }} />
        </div>
        <p data-reveal className="label mt-2 text-dim">{toNext} XP → {s.t("level")} {s.level + 1}</p>
      </Reveal>

      <section className="grid gap-px bg-line sm:grid-cols-3">
        {[
          { k: "XP", v: s.xp.toLocaleString("en-US") },
          { k: "FanCoins", v: s.coins.toLocaleString("en-US") },
          { k: s.t("wins_year"), v: `${s.wins}/2` },
        ].map((x) => (
          <div key={x.k} className="bg-ink p-5">
            <p className="label text-dim">{x.k}</p>
            <p className="display mt-2 text-6xl">{x.v}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display text-5xl md:text-7xl">{s.t("reward_title")}</h2>
          <div className="flex items-center gap-1">
            <span className="label mr-2 text-dim">{s.t("demo_wins")}</span>
            {[0, 1, 2].map((n) => (
              <button key={n} onClick={() => s.patch({ wins: n })}
                className={`label border px-3 py-1 ${s.wins === n ? "border-magenta text-magenta" : "border-line text-dim"}`}>{n}</button>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <RewardRow title={s.t("reward_win1")} options={REWARDS_WIN1} chosen={s.reward1} locked={s.wins < 1} lockedAt={1}
            onChoose={(id) => s.patch({ reward1: id })} />
          <RewardRow title={s.t("reward_win2")} options={REWARDS_WIN2} chosen={s.reward2} locked={s.wins < 2} lockedAt={2}
            onChoose={(id) => s.patch({ reward2: id })} />
          {s.wins >= 2 && s.reward2 === "w2-collab" && <CollabPicker />}
          {s.wins >= 2 && s.reward2 === "w2-session" && <SessionPicker />}
        </div>
      </section>

      <section>
        <h2 className="display mb-4 text-5xl md:text-7xl">{s.t("badges")}</h2>
        <div className="grid gap-px bg-line sm:grid-cols-2">
          <div className="bg-ink p-5">
            <p className="display text-3xl text-magenta">{s.t("badge_early")}</p>
            <p className="mt-1 text-dim">{s.t("badge_early_sub")} · NOVA</p>
          </div>
          <div className={`bg-ink p-5 ${detective ? "" : "opacity-40"}`}>
            <p className={`display text-3xl ${detective ? "text-magenta" : ""}`}>{s.t("badge_detective")}</p>
            <p className="mt-1 text-dim">{s.t("badge_detective_sub")}</p>
          </div>
        </div>
      </section>

      <section>
        <h2 className="display mb-4 text-5xl md:text-7xl">{s.t("purchases")}</h2>
        {purchases.length === 0 ? (
          <p className="text-dim">{s.t("nothing_yet")}</p>
        ) : (
          <ul className="border-t border-line">
            {purchases.map((p, i) => (
              <li key={i} className="flex justify-between border-b border-line py-3">
                <span>{s.p(p!.title)}</span><span className="label text-dim">{p!.price} FC</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button onClick={s.resetDemo} className="label text-dim underline hover:text-paper">Reset demo</button>
    </div>
  );
}
