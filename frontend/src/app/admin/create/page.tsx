"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ARTISTS, GR_ARTISTS } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import type { Mission, MissionType } from "@/lib/types";

const TYPES: MissionType[] = ["comment", "repost", "sound", "ticket", "photo", "follow"];
const DAYS = { ro: ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };

function MissionForm() {
  const s = useStore();
  const [f, setF] = useState({ title: "", desc: "", type: "comment" as MissionType, artistId: "", xp: 30, coins: 10 });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.desc.trim()) return setMsg({ ok: false, text: s.t("fill_all") });
    const m: Mission = {
      id: `m-${Date.now()}`, artistId: f.artistId || undefined, type: f.type,
      title: { ro: f.title, en: f.title }, description: { ro: f.desc, en: f.desc },
      xp: Number(f.xp) || 0, coins: Number(f.coins) || 0, multiplier: 1,
    };
    s.patch((st) => ({ extraMissions: [m, ...st.extraMissions] }));
    setF({ ...f, title: "", desc: "" });
    setMsg({ ok: true, text: s.t("saved") });
  };

  return (
    <form onSubmit={save} className="space-y-4 border border-line p-5">
      <h2 className="display text-4xl">{s.t("new_mission")}</h2>
      <label className="block"><span className="label mb-2 block text-dim">{s.t("f_title")}</span>
        <input className="field" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
      <label className="block"><span className="label mb-2 block text-dim">{s.t("f_desc")}</span>
        <textarea rows={3} className="field resize-none" value={f.desc} onChange={(e) => setF({ ...f, desc: e.target.value })} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label><span className="label mb-2 block text-dim">{s.t("f_type")}</span>
          <select className="field" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as MissionType })}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select></label>
        <label><span className="label mb-2 block text-dim">{s.t("f_artist")}</span>
          <select className="field" value={f.artistId} onChange={(e) => setF({ ...f, artistId: e.target.value })}>
            <option value="">{s.t("any_artist")}</option>
            {GR_ARTISTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select></label>
        <label><span className="label mb-2 block text-dim">XP</span>
          <input type="number" min={0} className="field" value={f.xp} onChange={(e) => setF({ ...f, xp: +e.target.value })} /></label>
        <label><span className="label mb-2 block text-dim">FanCoins</span>
          <input type="number" min={0} className="field" value={f.coins} onChange={(e) => setF({ ...f, coins: +e.target.value })} /></label>
      </div>
      <p className="text-sm text-dim">
        {s.lang === "ro" ? "XP dublu se dă automat doar la misiunile artistului lunii, după anunț." : "Double XP applies automatically only to the artist of the month's missions, once announced."}
      </p>
      {msg && <p className={`text-sm ${msg.ok ? "text-magenta" : "text-alert"}`}>{msg.text}</p>}
      <button className="btn btn-hot">{s.t("save")}</button>
    </form>
  );
}

function ArtistOfMonth() {
  const s = useStore();
  const ro = s.lang === "ro";
  const aom = s.monthArtist;
  const set = (p: Partial<typeof aom>) => s.patch({ monthArtist: { ...aom, ...p } });
  return (
    <div className="space-y-4 border border-magenta p-5 lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="display text-4xl">★ {s.t("aom")}</h2>
        <span className={`label ${aom.announced ? "text-magenta" : "text-dim"}`}>
          {aom.announced ? (ro ? "Anunțat · XP dublu activ" : "Announced · double XP on") : (ro ? "Secret până la anunț" : "Secret until announced")}
        </span>
      </div>
      <p className="text-sm text-dim">
        {ro ? "Doar misiunile artistului lunii dau XP dublu, și doar după anunț. Până atunci fanii văd doar data anunțului."
          : "Only the artist of the month's missions give double XP, and only after the announcement. Until then fans only see the date."}
      </p>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <label><span className="label mb-2 block text-dim">{ro ? "Artist" : "Artist"}</span>
          <select className="field" value={aom.artistId} onChange={(e) => set({ artistId: e.target.value })}>
            {GR_ARTISTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select></label>
        <label><span className="label mb-2 block text-dim">{ro ? "Data anunțului" : "Announcement date"}</span>
          <input type="date" className="field" value={aom.announceOn} onChange={(e) => set({ announceOn: e.target.value })} /></label>
        <button type="button" onClick={() => set({ announced: !aom.announced })} className={`btn ${aom.announced ? "" : "btn-hot"}`}>
          {aom.announced ? (ro ? "Retrage anunțul" : "Undo announcement") : (ro ? "Anunță acum" : "Announce now")}
        </button>
      </div>
    </div>
  );
}

function MysteryForm() {
  const s = useStore();
  const [answer, setAnswer] = useState(s.mystery.answerArtistId);
  const [hints, setHints] = useState(s.mystery.hints.map((h) => s.p(h)));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (hints.some((h) => !h.trim())) return setMsg({ ok: false, text: s.t("fill_all") });
    s.patch((st) => ({
      mystery: {
        ...st.mystery,
        answerArtistId: answer,
        hints: hints.map((h, i) => (h === s.p(st.mystery.hints[i]) ? st.mystery.hints[i] : { ro: h, en: h })),
      },
      guess: null,
    }));
    setMsg({ ok: true, text: s.t("saved") });
  };

  return (
    <form onSubmit={save} className="space-y-4 border border-line p-5">
      <h2 className="display text-4xl">{s.t("new_mystery")}</h2>
      <label className="block"><span className="label mb-2 block text-dim">{s.t("f_answer")}</span>
        <select className="field" value={answer} onChange={(e) => setAnswer(e.target.value)}>
          {ARTISTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select></label>
      {hints.map((h, i) => (
        <label key={i} className="block"><span className="label mb-2 block text-dim">{s.t("f_hint_day")} {i + 1} · {DAYS[s.lang][i]}</span>
          <input className="field" value={h} onChange={(e) => setHints(hints.map((x, k) => (k === i ? e.target.value : x)))} /></label>
      ))}
      {msg && <p className={`text-sm ${msg.ok ? "text-magenta" : "text-alert"}`}>{msg.text}</p>}
      <button className="btn btn-hot">{s.t("save")}</button>
    </form>
  );
}

export default function Create() {
  const s = useStore();
  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● Global Records · admin</p>
        <h1 data-reveal className="display mt-3 text-[clamp(3.5rem,11vw,8rem)]">{s.t("create_title")}</h1>
      </Reveal>
      <div className="grid gap-6 lg:grid-cols-2">
        <ArtistOfMonth />
        <MissionForm />
        <MysteryForm />
      </div>
    </div>
  );
}
