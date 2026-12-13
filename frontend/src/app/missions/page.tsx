"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore, ME } from "@/lib/store";
import { GR_ARTISTS, artistById } from "@/lib/mock";
import { SONGS } from "@/lib/games";
import { MISSION_TYPE_LABEL } from "@/lib/i18n";
import { songCheck, validateSubmission } from "@/lib/api";
import { LATEST } from "@/lib/latest";
import { Reveal } from "@/components/motion";
import { Stamp } from "@/components/Stamp";
import { burst } from "@/components/burst";
import { sfx } from "@/lib/sfx";
import { accessMessage, missionAccess, platformNames } from "@/lib/social";
import { AUTO_RULES } from "@/lib/official";
import { AutoVerify } from "@/components/AutoVerify";
import { LinkProof } from "@/components/LinkProof";
import { TikTokProof } from "@/components/TikTokProof";
import { readImage } from "@/lib/image";
import { sponsorGate, withPass, AD_LABELS } from "@/lib/sponsor";
import type { Mission, Submission, ValidationResult } from "@/lib/types";

type Check = { k: keyof ValidationResult["checks"]; label: { ro: string; en: string }; good: boolean };
const chk = (k: Check["k"], ro: string, en: string, good = k === "relevant" || k === "specific"): Check => ({ k, label: { ro, en }, good });

/** What the AI actually looks at, per mission type (a photo isn't judged on "positive message", a ticket on spam). */
const CHECKS: Record<Mission["type"], Check[]> = {
  comment: [
    chk("relevant", "Despre piesa aleasă", "About the chosen song"),
    chk("specific", "Mesaj pozitiv", "Supportive"),
    chk("spam", "Fără spam", "No spam"),
    chk("offensive", "Fără limbaj ofensator", "No offensive language"),
    chk("duplicate", "Comentariu nou, nefolosit", "New, unused comment"),
  ],
  repost: [
    chk("relevant", "Repostarea e a piesei alese", "The repost is of the chosen song"),
    chk("offensive", "Imagine potrivită", "Appropriate image"),
    chk("duplicate", "Screenshot nefolosit", "Unused screenshot"),
  ],
  sound: [
    chk("relevant", "Clipul e despre piesă", "The video is about the song"),
    chk("spam", "Clip original, nu spam", "Original video, not spam"),
    chk("offensive", "Conținut potrivit", "Appropriate content"),
    chk("duplicate", "Clip folosit o singură dată", "Video used only once"),
  ],
  photo: [
    chk("relevant", "Poză de la concert / întâlnire", "Photo from a show / meet-up"),
    chk("offensive", "Imagine potrivită", "Appropriate image"),
    chk("duplicate", "Poză nouă", "New photo"),
  ],
  follow: [
    chk("relevant", "Abonare la contul oficial", "Following the official account"),
    chk("duplicate", "Abonare nouă", "New follow"),
  ],
  ticket: [
    chk("relevant", "Cod de bilet valid", "Valid ticket code"),
    chk("duplicate", "Cod nefolosit", "Unused code"),
  ],
};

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
      // A screenshot carries no caption we can read: for a sponsored mission the team checks the hashtags.
      const result = sponsorGate(mission, await validateSubmission({ userId: ME.id, mission, text, imageDataUrl: image, link, code, previousTexts }), text.trim() || undefined);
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

/** The checks shown for a mission: its type's, plus the brand checks on a sponsored one. */
const checksFor = (m: Mission): Check[] => [
  ...CHECKS[m.type],
  ...(m.sponsor ? [
    chk("brand", `Hashtag brand ${m.sponsor.hashtag}`, `Brand hashtag ${m.sponsor.hashtag}`, true),
    chk("disclosure", "Marcat ca reclamă (#ad / #publicitate)", "Labelled as an ad (#ad / #publicitate)", true),
  ] : []),
];

function Verdict({ r, mission }: { r: ValidationResult; mission: Mission }) {
  const s = useStore();
  const color = r.status === "approved" ? "text-magenta border-magenta" : r.status === "rejected" ? "text-alert border-alert" : "text-paper border-paper";
  const rows = checksFor(mission).map((c) => {
    const v = r.checks[c.k];
    // Brand checks we couldn't read (screenshot) are left to the team.
    return { c, mark: v === undefined ? "…" : v === c.good ? "✓" : "✕" };
  });
  // A rejection (often: no proof found at all) shows only what failed: the other checks never ran on anything,
  // so ticking them would claim something the AI didn't see.
  const rejected = r.status === "rejected";
  const shown = r.noProof ? [] : rejected ? rows.filter((x) => x.mark === "✕") : rows;
  return (
    <div className={`border p-4 ${color}`}>
      <p className="display text-3xl">{s.t(`status_${r.status}`)}{r.xpAwarded > 0 && ` · +${r.xpAwarded} XP`}</p>
      <p className="mt-1 text-paper">{s.p(r.reason)}</p>
      {shown.length > 0 && (
        <p className="label mt-4 text-dim">{rejected ? (s.lang === "ro" ? "De ce nu a trecut" : "Why it didn't pass") : s.t("ai_checks")}</p>
      )}
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {shown.map(({ c, mark }) => {
          return (
            <li key={c.k} className="label flex gap-2 text-paper">
              <span className={mark === "✓" ? "text-magenta" : mark === "✕" ? "text-alert" : "text-dim"}>{mark}</span>{s.p(c.label)}
              {mark === "…" && <span className="text-dim">({s.lang === "ro" ? "echipa" : "team"})</span>}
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
  const ro = s.lang === "ro";
  // Comment: only a link to the fan's YouTube comment. Sound videos: TikTok login first.
  // Reposts: TikTok doesn't show reposts to apps, so the screenshot comes first.
  // Other social missions: automatic, link, screenshot.
  const tabs = mission.type === "follow" ? (["auto", "manual"] as const)
    : mission.type === "repost" ? (["manual", "link"] as const)
    : TIKTOK_TYPES.includes(mission.type) ? (["tiktok", "link", "manual"] as const)
    : AUTO_RULES[mission.type] ? (["auto", "link", "manual"] as const) : null;
  const [tab, setTab] = useState<string>(tabs?.[0] ?? "manual");
  if (mission.type === "comment") return <LinkProof mission={mission} onResult={onResult} />;
  if (!tabs) return <MissionForm mission={mission} onResult={onResult} />;
  const label = (t: string) => (t === "tiktok" ? "TikTok" : t === "auto" ? (ro ? "Automat" : "Automatic") : t === "link" ? "Link" : "Screenshot");
  return (
    <div className="space-y-4">
      <div className="flex border-b border-line" role="tablist">
        {tabs.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`label border-b-2 px-3 py-2 ${tab === t ? "border-magenta text-paper" : "border-transparent text-dim hover:text-paper"}`}>
            {label(t)}
          </button>
        ))}
      </div>
      {tab === "tiktok" ? <TikTokProof mission={mission} onResult={onResult} />
        : tab === "auto" ? <AutoVerify mission={mission} onResult={onResult} />
        : tab === "link" ? <LinkProof mission={mission} onResult={onResult} />
        : <MissionForm mission={mission} onResult={onResult} />}
    </div>
  );
}

/** Missions proved by a video the fan posts: on TikTok we read it through the fan's own TikTok login.
 *  Not reposts: TikTok's API lists only the fan's own videos, never their reposts. */
const TIKTOK_TYPES: Mission["type"][] = ["sound"];
const NEEDS_SONG: Mission["type"][] = ["comment", "repost", "sound"];
const ARTISTS_AZ = [...GR_ARTISTS].sort((a, b) => a.name.localeCompare(b.name));

/** The fan picks the artist (and song) they promoted, then sends proof for that. */
function Aim({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const [artistId, setArtistId] = useState(mission.artistId ?? "");
  const [song, setSong] = useState("");
  const [other, setOther] = useState(false);
  // A typed song must be found in the catalogue (backend /api/song/check) before the proof can be sent.
  const [lookup, setLookup] = useState<{ q: string; state: "checking" | "found" | "missing" | "offline"; title?: string }>({ q: "", state: "missing" });
  const needsSong = NEEDS_SONG.includes(mission.type);
  const latest = LATEST[artistId]?.title;
  const songs = [...new Set([...(latest ? [latest] : []), ...SONGS.filter((x) => x.artistId === artistId).map((x) => x.title)])];
  const typed = other || songs.length === 0;
  const verify = async (q: string) => {
    const name = artistById(artistId)?.name ?? "";
    if (!q.trim() || !name) return;
    setLookup({ q, state: "checking" });
    const r = await songCheck(name, q.trim());
    setLookup(r === null ? { q, state: "offline" } : r.found ? { q, state: "found", title: r.title } : { q, state: "missing" });
  };
  const songOk = !typed || (lookup.q === song && (lookup.state === "found" || lookup.state === "offline"));
  const finalSong = typed && lookup.state === "found" && lookup.q === song ? lookup.title ?? song : song;
  const aom = s.monthArtist.announced ? s.monthArtist.artistId : null;
  const ready = !!artistId && (!needsSong || (!!song.trim() && songOk));
  const aimed = ready ? s.aimMission(mission, artistId, needsSong ? finalSong : undefined) : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label mb-2 block text-dim">{s.t("pick_artist")}</span>
          <select className="field" value={artistId} disabled={!!mission.artistId}
            onChange={(e) => { setArtistId(e.target.value); setSong(""); setOther(false); setLookup({ q: "", state: "missing" }); }}>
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
              <>
                <div className="flex gap-2">
                  <input className="field" value={song} maxLength={80} placeholder={s.t("song_title_ph")}
                    onChange={(e) => setSong(e.target.value)} onBlur={() => song.trim() && lookup.q !== song && verify(song)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); verify(song); } }} />
                  <button type="button" className="btn shrink-0 text-xs" disabled={!song.trim() || lookup.state === "checking"} onClick={() => verify(song)}>
                    {s.lang === "ro" ? "Verifică" : "Check"}
                  </button>
                </div>
                {lookup.q === song && song.trim() !== "" && (
                  <span className={`label mt-1 block text-[11px] ${lookup.state === "found" ? "text-magenta" : lookup.state === "missing" ? "text-alert" : "text-dim"}`}>
                    {lookup.state === "checking" ? (s.lang === "ro" ? "Caut piesa…" : "Looking it up…")
                      : lookup.state === "found" ? `✓ ${lookup.title}`
                      : lookup.state === "missing" ? (s.lang === "ro" ? `Nu am găsit piesa la ${artistById(artistId)?.name}. Verifică titlul.` : `Song not found for ${artistById(artistId)?.name}. Check the title.`)
                      : (s.lang === "ro" ? "Nu putem verifica acum; echipa confirmă titlul." : "Can't check now; the team confirms the title.")}
                  </span>
                )}
              </>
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

/** What a sponsored mission asks for on top of the video: the brand's hashtag and the ad label. */
function SponsorBox({ m }: { m: Mission }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const sp = m.sponsor!;
  return (
    <div className="space-y-2 border border-magenta/60 bg-magenta/5 p-4 text-sm">
      <p className="label text-magenta">{ro ? "Sponsorizat de" : "Sponsored by"} {sp.brand}</p>
      <p>{ro ? "Pune în descrierea clipului:" : "Put in your video's caption:"}{" "}
        <span className="font-mono text-magenta">{sp.hashtag}</span> {ro ? "și" : "and"}{" "}
        <span className="font-mono text-magenta">{AD_LABELS.slice(0, 3).join(" / ")}</span></p>
      <p className="text-dim">{ro
        ? "Conținutul plătit se marchează clar ca reclamă. AI-ul verifică clipul și hashtag-urile, apoi echipa Global Records confirmă înainte să primești FanCoins."
        : "Paid content is clearly labelled as an ad. The AI checks the video and hashtags, then the Global Records team confirms before you get FanCoins."}</p>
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

function MissionList({ missions, open, setOpen, last, onResult }: {
  missions: Mission[];
  open: string | null;
  setOpen: (id: string | null) => void;
  last: { missionId: string; r: ValidationResult } | null;
  onResult: (missionId: string, r: ValidationResult) => void;
}) {
  const s = useStore();
  return (
    <ul className="border-t border-line">
      {missions.map((m, i) => {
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
                {m.sponsor && <span className="label border border-magenta px-2 py-0.5 text-magenta">{s.lang === "ro" ? "Sponsorizat" : "Sponsored"} · FC ×2</span>}
                <span className="label text-dim">+{m.xp * m.multiplier} XP</span>
              </span>
            </button>
            {isOpen && (
              <div className="grid gap-6 pb-8 md:grid-cols-2 md:pl-[3.25rem]">
                <div className="space-y-4">
                  <p className="text-dim">{s.p(m.description)}</p>
                  {m.sponsor && <SponsorBox m={m} />}
                  {access.ok ? <Aim mission={m} onResult={(r) => onResult(m.id, r)} /> : <Locked type={m.type} />}
                </div>
                {last?.missionId === m.id && <Verdict r={last.r} mission={m} />}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Missions() {
  const s = useStore();
  const [open, setOpen] = useState<string | null>(s.missions[0]?.id ?? null);
  // Back from TikTok's login page: reopen the mission the fan was on.
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("m");
    if (m) queueMicrotask(() => setOpen(m));
  }, []);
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
    if (r.status === "approved") give(r.xpAwarded, withPass(r.coinsAwarded, !!s.pass));
    setStamp(null);
  };

  return (
    <div>
      {stamp && (
        <Stamp
          status={stamp.status}
          label={s.t(`status_${stamp.status}`)}
          sub={stamp.status === "approved" ? `+${stamp.xpAwarded} XP · +${withPass(stamp.coinsAwarded, !!s.pass)} FC${s.pass ? " (Pass)" : ""}` : s.p(stamp.reason)}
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
          <span className="text-sm text-dim">{s.lang === "ro" ? "XP dublu la misiunile lui de mai jos, până la finalul lunii." : "Double XP on their missions below, until the month ends."}</span>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 border border-dashed border-line p-4">
          <span className="label text-magenta">★ {s.t("aom")}</span>
          <span className="display text-3xl">???</span>
          <span className="text-sm text-dim">
            {s.season.week === 1
              ? (s.lang === "ro" ? "Secret în săptămâna 1. Din săptămâna 2 apar indiciile pe Discover; în săptămâna 3 îl anunțăm și misiunile lui dau XP dublu."
                : "Secret in week 1. Hints start on Discover in week 2; in week 3 we announce it and its missions give double XP.")
              : (s.lang === "ro" ? "Ghicește-l pe Discover din indiciile zilnice. Se anunță în săptămâna 3, cu misiuni XP dublu."
                : "Guess it on Discover from the daily hints. Announced in week 3, with double-XP missions.")}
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

      {s.aomMissions.length > 0 && (
        <section className="mb-10 border border-magenta p-4 md:p-6">
          <p className="label text-magenta">★ {s.t("aom")} · {s.lang === "ro" ? `săptămâna ${s.season.week} din 4` : `week ${s.season.week} of 4`}</p>
          <h2 className="display neon-soft mt-1 text-5xl md:text-6xl">{artistById(s.monthArtist.artistId)?.name} · 2X</h2>
          <p className="mt-2 text-sm text-dim">{s.lang === "ro"
            ? "Aceleași misiuni, doar pentru artistul lunii, cu XP dublu până la finalul lunii. La final, clasamentul alege câștigătorul lunii."
            : "The same missions, only for the artist of the month, with double XP until the month ends. Then the ranking picks the winner."}</p>
          <MissionList missions={s.aomMissions} open={open} setOpen={setOpen} last={last} onResult={onResult} />
        </section>
      )}

      {s.aomMissions.length > 0 && <h2 className="display mb-2 text-4xl">{s.lang === "ro" ? "Toate misiunile" : "All missions"}</h2>}
      <MissionList missions={s.missions} open={open} setOpen={setOpen} last={last} onResult={onResult} />

      {s.submissions.length > 0 && (
        <section className="mt-12">
          <h2 className="display mb-4 text-4xl">{s.t("history")}</h2>
          <ul className="border-t border-line">
            {s.submissions.map((sub) => {
              const m = [...s.aomMissions, ...s.missions].find((x) => x.id === sub.missionId);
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
