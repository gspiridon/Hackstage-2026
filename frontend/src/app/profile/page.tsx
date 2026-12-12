"use client";

import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { ARTISTS, REWARDS_WIN1, REWARDS_WIN2, SHOP, artistById } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import type { RewardOption } from "@/lib/types";
import { LEVELS, badges, levelInfo, personalStats } from "@/lib/progress";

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
  const lvl = levelInfo(s.xp);
  const ro = s.lang === "ro";
  const stats = personalStats({
    xp: s.xp, submissions: s.submissions, missions: s.missions, purchases: s.purchases,
    gamesPlayed: s.gamesPlayed, guessCorrect: !!s.guess?.correct, account: s.account, artistOfMonth: s.artistOfMonth,
  });
  const allBadges = badges(stats, s.xp);
  const earned = allBadges.filter((b) => b.value >= b.goal).length;
  const purchases = s.purchases.map((id) => SHOP.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="space-y-12">
      <Reveal deps={[s.lang]} className="border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● @{s.account?.username ?? ME.name}</p>
        <h1 data-reveal className="display neon mt-3 text-[clamp(4rem,14vw,10rem)]">{s.t("level")} {lvl.n}</h1>
        <p data-reveal className="display text-3xl text-paper md:text-5xl">{s.p(lvl.name)}</p>
        <div data-reveal className="mt-4 h-2 w-full max-w-xl bg-line">
          <div className="h-full bg-magenta transition-[width] duration-700" style={{ width: `${Math.round(lvl.progress * 100)}%` }} />
        </div>
        <p data-reveal className="label mt-2 text-dim">
          {lvl.next !== null ? `${(lvl.next - s.xp).toLocaleString("en-US")} XP → ${s.t("level")} ${lvl.n + 1} · ${s.p(lvl.nextName!)}` : (ro ? "Nivel maxim atins" : "Top level reached")}
        </p>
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
        <h2 className="display mb-4 text-5xl md:text-7xl">{ro ? "Statisticile tale" : "Your stats"}</h2>
        <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
          {[
            { k: ro ? "Loc în clasament" : "Ranking", v: `#${stats.rank}`, sub: ro ? `din ${stats.fans} fani` : `of ${stats.fans} fans` },
            { k: ro ? "Misiuni trimise" : "Missions sent", v: stats.sent, sub: ro ? `${stats.approved} aprobate · ${stats.pending} în așteptare` : `${stats.approved} approved · ${stats.pending} pending` },
            { k: ro ? "Rată de aprobare" : "Approval rate", v: `${stats.approvalRate}%`, sub: ro ? "verificate de AI și echipă" : "checked by AI and the team" },
            { k: ro ? "XP din misiuni" : "XP from missions", v: stats.missionXp.toLocaleString("en-US"), sub: ro ? `${stats.autoVerified} verificate automat` : `${stats.autoVerified} auto-verified` },
            { k: ro ? "Comentarii aprobate" : "Approved comments", v: stats.comments, sub: ro ? "feedback pentru artiști" : "feedback for artists" },
            { k: ro ? "Promovări" : "Promotions", v: stats.promos, sub: ro ? "repostări și clipuri" : "reposts and videos" },
            { k: ro ? "Artiști susținuți" : "Artists supported", v: `${stats.artistsSupported}/${stats.totalArtists}`, sub: stats.favorite ? (ro ? `favorit: ${stats.favorite}` : `favourite: ${stats.favorite}`) : "—" },
            { k: ro ? "FanCoins cheltuite" : "FanCoins spent", v: stats.spent.toLocaleString("en-US"), sub: ro ? `${stats.purchases} recompense` : `${stats.purchases} rewards` },
          ].map((x) => (
            <div key={x.k} className="bg-ink p-5">
              <p className="label text-dim">{x.k}</p>
              <p className="display mt-2 text-5xl">{x.v}</p>
              <p className="label mt-1 text-dim">{x.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="display mb-4 text-5xl md:text-7xl">{ro ? "Niveluri" : "Levels"}</h2>
        <ol className="grid grid-cols-2 gap-px bg-line sm:grid-cols-5">
          {LEVELS.map((l, i) => {
            const n = i + 1;
            const state = n < lvl.n ? "done" : n === lvl.n ? "now" : "locked";
            return (
              <li key={l.min} className={`bg-ink p-4 ${state === "locked" ? "opacity-40" : ""} ${state === "now" ? "outline outline-2 -outline-offset-2 outline-magenta" : ""}`}>
                <p className={`label ${state === "now" ? "text-magenta" : "text-dim"}`}>{s.t("level")} {n}{state === "done" && " ✓"}</p>
                <p className={`display mt-1 text-2xl ${state === "now" ? "neon-soft" : ""}`}>{s.p(l.name)}</p>
                <p className="label mt-1 text-dim">{l.min.toLocaleString("en-US")} XP</p>
              </li>
            );
          })}
        </ol>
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
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="display text-5xl md:text-7xl">{s.t("badges")}</h2>
          <span className="label text-magenta">{earned} / {allBadges.length}</span>
        </div>
        <ul className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-4">
          {allBadges.map((b) => {
            const done = b.value >= b.goal;
            return (
              <li key={b.id} className={`bg-ink p-5 ${done ? "" : "opacity-50"}`}>
                <span aria-hidden="true" className={`grid h-12 w-12 place-items-center rounded-full border text-xl ${done ? "border-magenta text-magenta shadow-[0_0_18px_#ff2e93]" : "border-line text-dim"}`}>{b.icon}</span>
                <p className={`display mt-3 text-2xl ${done ? "text-magenta" : ""}`}>{s.p(b.name)}</p>
                <p className="mt-1 text-sm text-dim">{s.p(b.how)}</p>
                {!done && (
                  <div className="mt-3 h-1 bg-line" aria-label={`${Math.min(b.value, b.goal)} / ${b.goal}`}>
                    <div className="h-full bg-magenta" style={{ width: `${Math.round((Math.min(b.value, b.goal) / b.goal) * 100)}%` }} />
                  </div>
                )}
                {done && <p className="label mt-2 text-magenta">✓ {ro ? "Obținut" : "Earned"}</p>}
              </li>
            );
          })}
        </ul>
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
