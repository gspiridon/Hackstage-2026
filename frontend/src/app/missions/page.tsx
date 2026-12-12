"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { GR_ARTISTS, artistById } from "@/lib/mock";
import { SONGS } from "@/lib/games";
import { MISSION_TYPE_LABEL } from "@/lib/i18n";
import { validateSubmission } from "@/lib/api";
import { Reveal } from "@/components/motion";
import { Stamp } from "@/components/Stamp";
import { burst } from "@/components/burst";
import { sfx } from "@/lib/sfx";
import { accessMessage, missionAccess, platformNames } from "@/lib/social";
import { AUTO_RULES } from "@/lib/official";
import { AutoVerify } from "@/components/AutoVerify";
import type { DictKey } from "@/lib/i18n";
import type { Mission, Submission, ValidationResult } from "@/lib/types";

/** Shrinks an uploaded image so it fits in local storage. */
function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL("image/jpeg", 0.7));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

const CHECKS: { k: keyof ValidationResult["checks"]; key: DictKey; good: boolean }[] = [
  { k: "relevant", key: "chk_relevant", good: true },
  { k: "specific", key: "chk_specific", good: true },
  { k: "spam", key: "chk_spam", good: false },
  { k: "offensive", key: "chk_offensive", good: false },
  { k: "duplicate", key: "chk_duplicate", good: false },
];

function MissionForm({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const [text, setText] = useState("");
  const [image, setImage] = useState<string>();
  const [link, setLink] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mission.type === "comment" && !text.trim()) return setError(s.t("need_text"));
    if (mission.type === "ticket" && !code.trim()) return setError(s.t("need_code"));
    if (!["comment", "ticket"].includes(mission.type) && !image) return setError(s.t("need_image"));
    setBusy(true);
    try {
      const previousTexts = s.submissions.filter((x) => x.text).map((x) => x.text!);
      const result = await validateSubmission({ userId: ME.id, mission, text, imageDataUrl: image, link, code, previousTexts });
      const sub: Submission = {
        id: crypto.randomUUID(), userId: ME.id, userName: ME.name, missionId: mission.id,
        text: text || undefined, imageDataUrl: image, link: link || undefined, code: code || undefined,
        createdAt: new Date().toISOString(), result,
        artistId: mission.artistId, song: mission.song, multiplier: mission.multiplier,
      };
      s.patch((st) => ({ submissions: [sub, ...st.submissions] }));
      onResult(result);
      setText(""); setImage(undefined); setLink(""); setCode("");
    } catch {
      setError(s.t("backend_error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {mission.type === "comment" && (
        <div>
          <label className="label mb-2 block text-dim" htmlFor="c">{s.t("your_comment")}</label>
          <textarea id="c" rows={4} className="field resize-none" value={text}
            onChange={(e) => { setText(e.target.value); setError(""); }} placeholder={s.t("comment_ph")} />
        </div>
      )}
      {mission.type === "ticket" && (
        <div>
          <label className="label mb-2 block text-dim" htmlFor="t">{s.t("ticket_code")}</label>
          <input id="t" className="field font-mono uppercase" value={code}
            onChange={(e) => { setCode(e.target.value); setError(""); }} placeholder="GR-2026-XXXX" />
        </div>
      )}
      {!["comment", "ticket"].includes(mission.type) && (
        <>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-line p-6 text-center hover:border-magenta">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="max-h-48" />
            ) : (
              <span className="label text-dim">+ {s.t("upload")}</span>
            )}
            <input type="file" accept="image/*" className="sr-only"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setImage(await readImage(f)); setError(""); } }} />
          </label>
          <div>
            <label className="label mb-2 block text-dim" htmlFor="l">{s.t("link")}</label>
            <input id="l" className="field" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://www.tiktok.com/@…" />
          </div>
        </>
      )}
      {error && <p className="text-sm text-alert">{error}</p>}
      <button disabled={busy} className="btn btn-hot w-full sm:w-auto">
        {busy ? s.t("checking") : s.t("submit")}
      </button>
    </form>
  );
}

function Verdict({ r }: { r: ValidationResult }) {
  const s = useStore();
  const color = r.status === "approved" ? "text-magenta border-magenta" : r.status === "rejected" ? "text-alert border-alert" : "text-paper border-paper";
  return (
    <div className={`border p-4 ${color}`}>
      <p className="display text-3xl">{s.t(`status_${r.status}`)}{r.xpAwarded > 0 && ` · +${r.xpAwarded} XP`}</p>
      <p className="mt-1 text-paper">{s.p(r.reason)}</p>
      <p className="label mt-4 text-dim">{s.t("ai_checks")}</p>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {CHECKS.map((c) => {
          const ok = r.checks[c.k] === c.good;
          return (
            <li key={c.k} className="label flex gap-2 text-paper">
              <span className={ok ? "text-magenta" : "text-alert"}>{ok ? "✓" : "✕"}</span>{s.t(c.key)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Automatic check on the official account where possible, screenshot as the fallback. */
function Proof({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const [tab, setTab] = useState<"auto" | "manual">("auto");
  if (!AUTO_RULES[mission.type]) return <MissionForm mission={mission} onResult={onResult} />;
  const ro = s.lang === "ro";
  return (
    <div className="space-y-4">
      <div className="flex border-b border-line" role="tablist">
        {(["auto", "manual"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`label border-b-2 px-3 py-2 ${tab === t ? "border-magenta text-paper" : "border-transparent text-dim hover:text-paper"}`}>
            {t === "auto" ? (ro ? "Automat" : "Automatic") : "Screenshot"}
          </button>
        ))}
      </div>
      {tab === "auto" ? <AutoVerify mission={mission} onResult={onResult} /> : <MissionForm mission={mission} onResult={onResult} />}
    </div>
  );
}

const NEEDS_SONG: Mission["type"][] = ["comment", "repost", "sound"];
const ARTISTS_AZ = [...GR_ARTISTS].sort((a, b) => a.name.localeCompare(b.name));

/** The fan picks the artist (and song) they promoted, then sends proof for that. */
function Aim({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const [artistId, setArtistId] = useState(mission.artistId ?? "");
  const [song, setSong] = useState("");
  const [other, setOther] = useState(false);
  const needsSong = NEEDS_SONG.includes(mission.type);
  const songs = SONGS.filter((x) => x.artistId === artistId).map((x) => x.title);
  const aom = s.monthArtist.announced ? s.monthArtist.artistId : null;
  const ready = !!artistId && (!needsSong || !!song.trim());
  const aimed = ready ? s.aimMission(mission, artistId, needsSong ? song : undefined) : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label mb-2 block text-dim">{s.t("pick_artist")}</span>
          <select className="field" value={artistId} disabled={!!mission.artistId}
            onChange={(e) => { setArtistId(e.target.value); setSong(""); setOther(false); }}>
            <option value="">{s.t("choose_artist")}</option>
            {ARTISTS_AZ.map((a) => <option key={a.id} value={a.id}>{a.name}{a.id === aom ? " ★ 2X" : ""}</option>)}
          </select>
        </label>
        {needsSong && artistId && (
          <label className="block">
            <span className="label mb-2 block text-dim">{s.t("pick_song")}</span>
            {songs.length > 0 && !other ? (
              <select className="field" value={song}
                onChange={(e) => (e.target.value === "__other" ? (setOther(true), setSong("")) : setSong(e.target.value))}>
                <option value="">{s.t("choose_song")}</option>
                {songs.map((t) => <option key={t} value={t}>{t}</option>)}
                <option value="__other">{s.t("other_song")}</option>
              </select>
            ) : (
              <input className="field" value={song} maxLength={80} placeholder={s.t("song_title_ph")}
                onChange={(e) => setSong(e.target.value)} />
            )}
          </label>
        )}
      </div>
      {aimed?.multiplier === 2 && (
        <p className="label text-magenta">★ {s.t("aom_bonus")} · +{aimed.xp * 2} XP</p>
      )}
      {aimed
        ? <Proof key={`${artistId}|${aimed.song ?? ""}`} mission={aimed} onResult={onResult} />
        : <p className="label text-dim">{s.t("pick_first")}</p>}
    </div>
  );
}

function Locked({ type }: { type: Mission["type"] }) {
  const s = useStore();
  const a = missionAccess(type, s.account);
  if (a.ok) return null;
  return (
    <div className="border border-magenta/60 bg-magenta/10 p-4">
      <p className="label mb-1 text-magenta">🔒 {s.lang === "ro" ? "Nu poate fi verificată încă" : "Can't be verified yet"}</p>
      <p className="text-sm">{s.p(accessMessage(a))}</p>
      <Link href="/account" className="btn btn-hot mt-3 inline-block text-xs">
        {a.why === "login" ? (s.lang === "ro" ? "Intră / Cont nou" : "Log in / Sign up") : (s.lang === "ro" ? "Setările contului" : "Account settings")} →
      </Link>
    </div>
  );
}

export default function Missions() {
  const s = useStore();
  const [open, setOpen] = useState<string | null>(s.missions[0]?.id ?? null);
  const [last, setLast] = useState<{ missionId: string; r: ValidationResult } | null>(null);
  const [stamp, setStamp] = useState<ValidationResult | null>(null);

  const onResult = (missionId: string, r: ValidationResult) => {
    setLast({ missionId, r });
    setStamp(r);
    if (r.status === "approved") {
      sfx.success();
      setTimeout(() => burst(undefined, undefined, 70), 350);
    } else if (r.status === "rejected") sfx.fail();
  };
  const { give } = s;
  const closeStamp = (r: ValidationResult) => {
    if (r.status === "approved") give(r.xpAwarded, r.coinsAwarded);
    setStamp(null);
  };

  return (
    <div>
      {stamp && (
        <Stamp
          status={stamp.status}
          label={s.t(`status_${stamp.status}`)}
          sub={stamp.status === "approved" ? `+${stamp.xpAwarded} XP · +${stamp.coinsAwarded} FC` : s.p(stamp.reason)}
          onDone={() => closeStamp(stamp)}
        />
      )}

      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <h1 data-reveal className="display text-[clamp(3.5rem,11vw,8rem)]">{s.t("missions_title")}</h1>
        <p data-reveal className="label mt-3 text-dim">{s.t("missions_sub")}</p>
      </Reveal>

      {s.monthArtist.announced ? (
        <div className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border border-magenta p-4">
          <span className="label text-magenta">★ {s.t("aom")}</span>
          <span className="display neon-soft text-3xl">{artistById(s.monthArtist.artistId)?.name}</span>
          <span className="text-sm text-dim">{s.lang === "ro" ? "XP dublu la toate misiunile lui, toată luna." : "Double XP on all their missions, all month."}</span>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border border-dashed border-line p-4">
          <span className="label text-magenta">★ {s.t("aom")}</span>
          <span className="display text-3xl">???</span>
          <span className="text-sm text-dim">
            {s.lang === "ro"
              ? `Se anunță pe ${new Date(s.monthArtist.announceOn).toLocaleDateString("ro-RO", { day: "numeric", month: "long" })}. Misiunile lui vor da XP dublu.`
              : `Announced on ${new Date(s.monthArtist.announceOn).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}. Their missions will give double XP.`}
          </span>
        </div>
      )}

      {!s.account && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-line p-4">
          <p className="text-sm text-dim">{s.lang === "ro"
            ? "Intră în cont și leagă-ți TikTok, Instagram, Facebook sau YouTube ca să deblochezi toate misiunile."
            : "Log in and link TikTok, Instagram, Facebook or YouTube to unlock every mission."}</p>
          <Link href="/account" className="btn btn-hot text-xs">{s.lang === "ro" ? "Intră / Cont nou" : "Log in / Sign up"} →</Link>
        </div>
      )}

      <ul className="border-t border-line">
        {s.missions.map((m, i) => {
          const a = m.artistId ? artistById(m.artistId) : undefined;
          const isOpen = open === m.id;
          const access = missionAccess(m.type, s.account);
          return (
            <li key={m.id} className="border-b border-line">
              <button onClick={() => setOpen(isOpen ? null : m.id)}
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-5 text-left">
                <span className="label text-magenta">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="label block text-dim">{a?.name ?? s.t("any_artist")} · {s.p(MISSION_TYPE_LABEL[m.type])}{!access.ok && <span className="ml-2 text-magenta">🔒 {platformNames(access.platforms)}</span>}</span>
                  <span className="display text-3xl group-hover:text-magenta md:text-5xl">{s.p(m.title)}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  {m.multiplier === 2 && <span className="label bg-magenta px-2 py-0.5 text-ink">{s.t("double_xp")}</span>}
                  <span className="label text-dim">+{m.xp * m.multiplier} XP</span>
                  {!m.artistId && s.monthArtist.announced && (
                    <span className="label text-magenta">2X · {artistById(s.monthArtist.artistId)?.name}</span>
                  )}
                </span>
              </button>
              {isOpen && (
                <div className="grid gap-6 pb-8 md:grid-cols-2 md:pl-[3.25rem]">
                  <div className="space-y-4">
                    <p className="text-dim">{s.p(m.description)}</p>
                    {access.ok ? <Aim mission={m} onResult={(r) => onResult(m.id, r)} /> : <Locked type={m.type} />}
                  </div>
                  {last?.missionId === m.id && <Verdict r={last.r} />}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {s.submissions.length > 0 && (
        <section className="mt-12">
          <h2 className="display mb-4 text-4xl">{s.t("history")}</h2>
          <ul className="border-t border-line">
            {s.submissions.map((sub) => {
              const m = s.missions.find((x) => x.id === sub.missionId);
              const st = sub.result.status;
              return (
                <li key={sub.id} className="grid grid-cols-[1fr_auto] gap-3 border-b border-line py-3">
                  <span className="truncate">{m ? s.p(m.title) : sub.missionId}{sub.artistId && <span className="text-magenta"> · {artistById(sub.artistId)?.name}{sub.song && ` · «${sub.song}»`}</span>}{sub.text && <span className="text-dim"> · “{sub.text}”</span>}</span>
                  <span className={`label ${st === "approved" ? "text-magenta" : st === "rejected" ? "text-alert" : "text-paper"}`}>
                    {s.t(`status_${st}`)}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
