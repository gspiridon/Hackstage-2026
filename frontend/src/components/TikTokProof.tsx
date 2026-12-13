"use client";

import { useEffect, useState } from "react";
import { useStore, ME } from "@/lib/store";
import { tiktokLoginUrl, tiktokStatus, tiktokVerify, USE_MOCK, type TikTokVideo } from "@/lib/api";
import { forgetTikTok, readTikTok, setReturnTo, type TikTokLink } from "@/lib/tiktok";
import { sponsorGate } from "@/lib/sponsor";
import type { Mission, Submission, ValidationResult } from "@/lib/types";

/** Proof on TikTok: the fan connects their account (TikTok's own login), we read their latest public videos
 * and the AI finds the one made for this mission. No screenshots, no links to paste. */
export function TikTokProof({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const [link, setLink] = useState<TikTokLink | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [video, setVideo] = useState<TikTokVideo | null>(null);

  useEffect(() => {
    queueMicrotask(() => setLink(readTikTok()));
    // The free server may be asleep (first request 30–60 s) and fail once: retry before calling TikTok off.
    let alive = true;
    const ask = (left: number) =>
      tiktokStatus()
        .then((r) => alive && setConfigured(r.configured))
        .catch(() => {
          if (!alive) return;
          if (left > 0) setTimeout(() => ask(left - 1), 5000);
          else setConfigured(false);
        });
    ask(4);
    return () => { alive = false; };
  }, []);

  const connect = async () => {
    setBusy(true); setError("");
    try {
      setReturnTo(`/missions?m=${encodeURIComponent(mission.id)}`);
      const { url } = await tiktokLoginUrl();
      window.location.href = url;
    } catch {
      setError(ro ? "Nu am putut deschide TikTok. Încearcă din nou." : "Couldn't open TikTok. Try again.");
      setBusy(false);
    }
  };

  const disconnect = () => { forgetTikTok(); setLink(null); setVideo(null); };

  const verify = async () => {
    if (!link) return;
    setBusy(true); setError(""); setVideo(null);
    try {
      const { video: v, found, scanned, account, ...raw } = await tiktokVerify(link.session, mission);
      void found; void scanned; void account;
      const result = { ...sponsorGate(mission, raw, v ? v.caption ?? "" : undefined), noProof: !found && !v };
      setVideo(v ?? null);
      const sub: Submission = {
        id: crypto.randomUUID(), userId: ME.id, userName: s.account?.username ?? ME.name, missionId: mission.id,
        text: v?.caption || undefined, link: v?.url || undefined, createdAt: new Date().toISOString(), result,
        artistId: mission.artistId, song: mission.song, multiplier: mission.multiplier,
      };
      s.patch((st) => ({ submissions: [sub, ...st.submissions] }));
      onResult(result);
    } catch (e) {
      if (String(e).includes("401")) {
        disconnect();
        setError(ro ? "Conexiunea cu TikTok a expirat. Conectează-te din nou." : "The TikTok connection expired. Connect again.");
      } else setError(s.t("backend_error"));
    } finally {
      setBusy(false);
    }
  };

  if (USE_MOCK || configured === false) {
    return (
      <div className="space-y-2 border border-line p-4 text-sm">
        <p className="label text-magenta">TikTok</p>
        <p className="text-dim">{ro
          ? "Conectarea cu TikTok nu e pornită încă pe server. Folosește screenshot-ul până atunci."
          : "TikTok login isn't switched on on the server yet. Use a screenshot until then."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!link ? (
        <>
          <p className="text-sm text-dim">{ro
            ? "Postează clipul public pe TikTok, apoi conectează-ți contul. Citim doar clipurile tale publice recente și găsim clipul pentru misiune. Parola nu o vedem niciodată."
            : "Post the video publicly on TikTok, then connect your account. We only read your recent public videos and find the one for this mission. We never see your password."}</p>
          <button type="button" disabled={busy || configured === null} onClick={connect} className="btn btn-hot w-full sm:w-auto">
            {busy ? s.t("checking") : ro ? "Conectează TikTok" : "Connect TikTok"}
          </button>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 border border-line p-3">
            {link.avatar
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={link.avatar} alt="" className="h-9 w-9 rounded-full" />
              : <span className="label flex h-9 w-9 items-center justify-center rounded-full border border-line">TT</span>}
            <div className="min-w-0 flex-1">
              <p className="label text-magenta">{ro ? "TikTok conectat" : "TikTok connected"}</p>
              <p className="truncate text-sm">{link.displayName || "TikTok"}</p>
            </div>
            <button type="button" onClick={disconnect} className="label text-dim hover:text-paper">{ro ? "Deconectează" : "Disconnect"}</button>
          </div>
          <p className="text-sm text-dim">{ro
            ? `Ai postat clipul${mission.song ? ` cu „${mission.song}”` : ""}? Apasă și îl căutăm printre clipurile tale din ultimele 14 zile.`
            : `Posted the video${mission.song ? ` with “${mission.song}”` : ""}? Tap and we look for it among your videos from the last 14 days.`}</p>
          <button type="button" disabled={busy} onClick={verify} className="btn btn-hot w-full sm:w-auto">
            {busy ? s.t("checking") : ro ? "Găsește clipul meu" : "Find my video"}
          </button>
        </>
      )}
      {error && <p className="text-sm text-alert">{error}</p>}

      {video && (
        <a href={video.url || undefined} target="_blank" rel="noreferrer" className="flex gap-3 border border-line p-3 text-sm hover:border-magenta">
          {video.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={video.cover} alt="" className="h-24 w-16 object-cover" />
          )}
          <div className="min-w-0">
            <p className="label text-magenta">TikTok · {ro ? "citit de pe platformă" : "read from the platform"}</p>
            <p className="line-clamp-3">{video.caption || (ro ? "(fără descriere)" : "(no caption)")}</p>
            {video.created > 0 && <p className="text-dim">{new Date(video.created * 1000).toLocaleString(ro ? "ro-RO" : "en-GB")}</p>}
          </div>
        </a>
      )}
    </div>
  );
}
