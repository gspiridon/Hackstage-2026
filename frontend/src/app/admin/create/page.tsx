"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { ARTISTS } from "@/lib/mock";
import { Reveal } from "@/components/motion";
import type { Mission, MissionType } from "@/lib/types";

const TYPES: MissionType[] = ["comment", "repost", "sound", "ticket", "photo", "follow"];
const DAYS = { ro: ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă"], en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };

function MissionForm() {
  const s = useStore();
  const [f, setF] = useState({ title: "", desc: "", type: "comment" as MissionType, artistId: "nova", xp: 30, coins: 10, double: true });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || !f.desc.trim()) return setMsg({ ok: false, text: s.t("fill_all") });
    const m: Mission = {
      id: `m-${Date.now()}`, artistId: f.artistId, type: f.type,
      title: { ro: f.title, en: f.title }, description: { ro: f.desc, en: f.desc },
      xp: Number(f.xp) || 0, coins: Number(f.coins) || 0, multiplier: f.double ? 2 : 1,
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
          <select className="field" value={f.artistId} onChange={(e) => {
            const a = ARTISTS.find((x) => x.id === e.target.value);
            setF({ ...f, artistId: e.target.value, double: !!a?.emerging });
          }}>
            {ARTISTS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select></label>
        <label><span className="label mb-2 block text-dim">XP</span>
          <input type="number" min={0} className="field" value={f.xp} onChange={(e) => setF({ ...f, xp: +e.target.value })} /></label>
        <label><span className="label mb-2 block text-dim">FanCoins</span>
          <input type="number" min={0} className="field" value={f.coins} onChange={(e) => setF({ ...f, coins: +e.target.value })} /></label>
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" className="h-4 w-4 accent-[#ff2e93]" checked={f.double} onChange={(e) => setF({ ...f, double: e.target.checked })} />
        <span>{s.t("f_double")}</span>
      </label>
      {msg && <p className={`text-sm ${msg.ok ? "text-magenta" : "text-alert"}`}>{msg.text}</p>}
      <button className="btn btn-hot">{s.t("save")}</button>
    </form>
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
        <MissionForm />
        <MysteryForm />
      </div>
    </div>
  );
}
