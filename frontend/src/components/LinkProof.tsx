"use client";

import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { checkLink, type LinkInfo } from "@/lib/api";
import { readImage } from "@/lib/image";
import { sponsorGate } from "@/lib/sponsor";
import type { Mission, Submission, ValidationResult } from "@/lib/types";

const PLATFORM: Record<LinkInfo["platform"], string> = {
  tiktok: "TikTok", youtube: "YouTube", instagram: "Instagram", facebook: "Facebook",
};

/** Proof by link: the backend reads it on the platform where it can (YouTube) and checks who posted it. */
export function LinkProof({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const [url, setUrl] = useState("");
  const [image, setImage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState<LinkInfo | null>(null);
  const isComment = mission.type === "comment";
  const youtube = /youtube\.com|youtu\.be/i.test(url);

  // Only PUBLIC linked profiles are sent: private ones can't be checked.
  const handles: Record<string, string> = {};
  for (const [p, a] of Object.entries(s.account?.socials ?? {})) if (a?.handle && a.isPublic) handles[p] = a.handle;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return setError(ro ? "Lipește linkul." : "Paste the link.");
    if (isComment && !youtube) return setError(ro ? "La comentarii verificăm doar linkuri de YouTube." : "For comments we only check YouTube links.");
    if (/tiktok\.com/i.test(url) && mission.type === "repost") return setError(ro ? "TikTok nu le arată aplicațiilor repostările. Folosește fila Screenshot: fă o captură cu repostarea ta." : "TikTok doesn't show reposts to apps. Use the Screenshot tab: capture your repost.");
    if (/tiktok\.com/i.test(url)) return setError(ro ? "Pentru TikTok folosește fila TikTok: te conectezi cu contul tău și găsim clipul singuri." : "For TikTok use the TikTok tab: connect your account and we find the video ourselves.");
    setBusy(true); setError(""); setInfo(null);
    try {
      const { link, ...raw } = await checkLink({ mission, url: url.trim(), handles, imageDataUrl: image });
      setInfo(link ?? null);
      const result = sponsorGate(mission, raw, link?.text);
      const sub: Submission = {
        id: crypto.randomUUID(), userId: ME.id, userName: s.account?.username ?? ME.name, missionId: mission.id,
        text: link?.text || undefined, link: url.trim(), imageDataUrl: image, createdAt: new Date().toISOString(), result,
        artistId: mission.artistId, song: mission.song, multiplier: mission.multiplier,
      };
      s.patch((st) => ({ submissions: [sub, ...st.submissions] }));
      onResult(result);
      setUrl(""); setImage(undefined);
    } catch {
      setError(s.t("backend_error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-dim">
        {isComment
          ? ro ? "Ai comentat la un clip YouTube al artistului? Apasă pe data comentariului tău și copiază linkul (conține „&lc=”)."
            : "Commented on the artist's YouTube video? Tap your comment's date and copy the link (it contains “&lc=”)."
          : ro ? "Lipește linkul clipului sau al postării tale de pe YouTube, Instagram sau Facebook."
            : "Paste the link to your YouTube, Instagram or Facebook video or post."}
      </p>
      <input className="field" value={url} inputMode="url" placeholder={isComment ? "https://www.youtube.com/watch?v=…&lc=…" : "https://www.youtube.com/shorts/…"}
        onChange={(e) => { setUrl(e.target.value); setError(""); }} />
      <ul className="label space-y-1 text-dim">
        <li>▸ YouTube: {ro ? "citim clipul sau comentariul și verificăm că e al tău" : "we read the video or comment and check it's yours"}</li>
        {!isComment && <li>▸ TikTok: {mission.type === "repost"
          ? ro ? "repostările se dovedesc cu screenshot (fila Screenshot)" : "reposts are proved with a screenshot (Screenshot tab)"
          : ro ? "în fila TikTok, cu conectarea contului tău" : "in the TikTok tab, by connecting your account"}</li>}
        {!isComment && <li>▸ Instagram / Facebook: {ro ? "screenshot + AI, apoi echipa" : "screenshot + AI, then the team"}</li>}
      </ul>
      {!isComment && !youtube && (
        <label className="flex cursor-pointer items-center gap-3 border border-dashed border-line p-3 hover:border-magenta">
          {image
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={image} alt="" className="max-h-20" />
            : <span className="label text-dim">+ {ro ? "Screenshot (recomandat)" : "Screenshot (recommended)"}</span>}
          <input type="file" accept="image/*" className="sr-only"
            onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImage(await readImage(f)); }} />
        </label>
      )}
      {error && <p className="text-sm text-alert">{error}</p>}
      <button disabled={busy} className="btn btn-hot w-full sm:w-auto">{busy ? s.t("checking") : s.t("submit")}</button>

      {info && (
        <div className="border border-line p-3 text-sm">
          <p className="label text-magenta">
            {PLATFORM[info.platform]} · {info.fromPlatform ? (ro ? "citit de pe platformă" : "read from the platform") : (ro ? "din link" : "from the link")}
          </p>
          {info.author && <p className="mt-1"><span className="text-dim">{ro ? "Autor" : "Author"}:</span> {info.author.startsWith("@") ? info.author : `@${info.author}`}</p>}
          {info.title && <p><span className="text-dim">{ro ? "Clip" : "Video"}:</span> {info.title}</p>}
          {info.text && <p className="line-clamp-3"><span className="text-dim">{ro ? "Text" : "Text"}:</span> {info.text}</p>}
          {info.published && <p className="text-dim">{new Date(info.published).toLocaleString(ro ? "ro-RO" : "en-GB")}</p>}
        </div>
      )}
    </form>
  );
}
