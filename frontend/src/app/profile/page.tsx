"use client";

import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { ARTISTS, REWARDS_WIN1, REWARDS_WIN2, SHOP, artistById } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import { badges } from "@/lib/badges";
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
        {title}{locked && ` · ${s.t("reward_locked")} ${lockedAt} ${s.lang === "ro" ? (lockedAt === 1 ? "victorie" : "victorii") : (lockedAt === 1 ? "win" : "wins")}`}
      </p>
      <div className={`grid gap-px bg-line sm:grid-cols-2 ${options.length === 3 ? "lg:grid-cols-3" : ""}`}>
        {options.map((o, i) => {
          const isChosen = chosen === o.id;
          // An odd last card fills the row on two columns (tablet), so no empty cell is left; three in a row on desktop.
          const fill = i === options.length - 1 && options.length % 2 === 1 ? "sm:col-span-2 lg:col-span-1" : "";
          return (
            <button key={o.id} disabled={locked || (!!chosen && !isChosen)} onClick={() => onChoose(o.id)}
              className={`bg-ink p-5 text-left transition-colors enabled:hover:bg-ink-2 ${fill} ${isChosen ? "outline outline-2 -outline-offset-2 outline-magenta" : ""}`}>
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

/** Win-2 reward: the fan sends their own song to the A&R team. Feedback comes from people, not invented here. */
function DemoTrackForm() {
  const s = useStore();
  const ro = s.lang === "ro";
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const sent = s.demoTrack;
  if (sent) {
    return (
      <div className="border border-magenta p-5">
        <p className="label text-magenta">✓ {ro ? "Trimisă către echipa A&R Global Records" : "Sent to the Global Records A&R team"}</p>
        <p className="display mt-3 text-4xl">«{sent.title}»</p>
        <a href={sent.link} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-sm text-magenta underline">{sent.link}</a>
        <p className="mt-3 text-sm text-dim">{ro
          ? `Trimisă pe ${new Date(sent.sentAt).toLocaleDateString("ro-RO")}. Primești feedback scris de la A&R în cel mult 30 de zile, aici și pe email.`
          : `Sent on ${new Date(sent.sentAt).toLocaleDateString("en-GB")}. You get written feedback from A&R within 30 days, here and by email.`}</p>
        <p className="label mt-4 text-dim">{ro ? "Status: în ascultare" : "Status: being listened to"}</p>
      </div>
    );
  }
  const send = () => {
    if (!title.trim()) return setError(ro ? "Scrie titlul piesei." : "Write the song title.");
    if (!/^https?:\/\/\S+\.\S+/.test(link.trim())) return setError(ro ? "Pune un link valid (SoundCloud, YouTube, Google Drive…)." : "Add a valid link (SoundCloud, YouTube, Google Drive…).");
    s.patch({ demoTrack: { title: title.trim(), link: link.trim(), note: note.trim(), sentAt: new Date().toISOString() } });
  };
  return (
    <div className="space-y-3 border border-line p-5">
      <p className="label text-dim">{ro ? "Piesa ta proprie, pentru echipa A&R" : "Your own song, for the A&R team"}</p>
      <input className="field" value={title} maxLength={80} onChange={(e) => { setTitle(e.target.value); setError(""); }}
        placeholder={ro ? "Titlul piesei" : "Song title"} />
      <input className="field" value={link} inputMode="url" onChange={(e) => { setLink(e.target.value); setError(""); }}
        placeholder={ro ? "Link (SoundCloud, YouTube, Google Drive…)" : "Link (SoundCloud, YouTube, Google Drive…)"} />
      <textarea className="field resize-none" rows={3} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)}
        placeholder={ro ? "Câteva cuvinte despre piesă (opțional)" : "A few words about the song (optional)"} />
      <p className="text-xs text-dim">{ro
        ? "Trimiți doar muzică proprie, la care deții drepturile. Echipa o ascultă și îți scrie ce merge și ce poți îmbunătăți."
        : "Send only your own music, that you hold the rights to. The team listens and writes what works and what to improve."}</p>
      {error && <p className="text-sm text-alert">{error}</p>}
      <button onClick={send} className="btn btn-hot">{ro ? "Trimite la label" : "Send to the label"}</button>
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
  const list = badges({
    xp: s.xp, level: s.level, submissions: s.submissions, gamesPlayed: s.gamesPlayed, purchases: s.purchases,
    guessedRight: !!s.guess?.correct,
    linkedPublic: Object.values(s.account?.socials ?? {}).filter((a) => a?.handle && a.isPublic).length,
    missionType: (id) => [...s.aomMissions, ...s.missions].find((m) => m.id === id)?.type,
  });
  const unlocked = list.filter((b) => b.have >= b.need).length;
  const purchases = s.purchases.map((id) => SHOP.find((x) => x.id === id)).filter(Boolean);

  return (
    <div className="space-y-12">
      <Reveal deps={[s.lang]} className={`border-b border-line pb-6 ${s.pass ? "border-l-4 border-l-magenta pl-4" : ""}`}>
        <p data-reveal className="label text-magenta">● @{ME.name}{s.pass && <span className="ml-2 bg-magenta px-2 py-0.5 text-ink">PASS</span>}</p>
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
          {s.wins >= 2 && s.reward2 === "w2-demo" && <DemoTrackForm />}
        </div>
      </section>

      <section>
        <h2 className="display mb-4 text-5xl md:text-7xl">{s.t("badges")}</h2>
        <p className="label mb-4 text-dim">{unlocked} / {list.length} {s.lang === "ro" ? "deblocate" : "unlocked"}</p>
        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-4">
          {list.map((b) => {
            const done = b.have >= b.need;
            return (
              <div key={b.id} className={`flex flex-col items-center gap-2 bg-ink p-5 text-center ${done ? "" : "opacity-45"}`}>
                <span className={`grid h-16 w-16 place-items-center rounded-full border-2 font-mono text-2xl ${done ? "border-magenta bg-magenta/15 text-magenta shadow-[0_0_24px_rgba(255,46,147,0.45)]" : "border-line text-dim"}`}>
                  {done ? b.icon : "🔒"}
                </span>
                <p className={`display text-2xl ${done ? "text-magenta" : ""}`}>{s.p(b.name)}</p>
                <p className="text-xs text-dim">{s.p(b.how)}</p>
                {!done && b.need > 1 && (
                  <div className="mt-1 w-full">
                    <div className="h-[3px] w-full bg-line"><div className="h-full bg-magenta" style={{ width: `${(b.have / b.need) * 100}%` }} /></div>
                    <p className="label mt-1 text-[10px] text-dim">{b.have} / {b.need}</p>
                  </div>
                )}
              </div>
            );
          })}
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

      <button onClick={s.resetDemo} className="label text-dim underline hover:text-paper">{s.lang === "ro" ? "Resetează demo-ul" : "Reset demo"}</button>
    </div>
  );
}
