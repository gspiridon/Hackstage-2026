"use client";

import { useStore } from "@/lib/store";
import { Reveal } from "@/components/motion";
import { SimBadge } from "@/components/AutoVerify";
import { artistById } from "@/lib/mock";
import { PLATFORMS } from "@/lib/social";
import { DEMO_MEMBERS, KIND_LABEL, SEED_FEED } from "@/lib/official";

const SOURCES = [
  { p: "Instagram", api: "Instagram Graph API", ro: "comentarii și menționări pe contul business al artistului (webhooks)", en: "comments and mentions on the artist's business account (webhooks)" },
  { p: "Facebook", api: "Facebook Pages API", ro: "comentarii la postările paginii oficiale", en: "comments on the official page's posts" },
  { p: "TikTok", api: "TikTok Login Kit + Display API", ro: "clipurile publice ale fanului, cu acordul lui", en: "the fan's public videos, with their consent" },
  { p: "YouTube", api: "YouTube Data API", ro: "comentarii la clipuri și abonări, cu acordul fanului", en: "video comments and subscriptions, with the fan's consent" },
];

export default function OfficialFeed() {
  const s = useStore();
  const ro = s.lang === "ro";
  const feed = [...SEED_FEED, ...s.simFeed].sort((a, b) => b.at.localeCompare(a.at));
  const me = s.account?.username?.toLowerCase();
  const myHandles = new Set(Object.values(s.account?.socials ?? {}).map((x) => x?.handle.toLowerCase()).filter(Boolean));
  const verified = new Map(s.submissions.filter((x) => x.source).map((x) => [x.source!.eventId, x]));

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● Global Records · admin</p>
        <h1 data-reveal className="display mt-3 text-[clamp(3rem,10vw,7rem)]">{ro ? "Conturi oficiale" : "Official accounts"}</h1>
        <p data-reveal className="mt-3 max-w-2xl text-dim">
          {ro ? "Activitatea fanilor pe conturile oficiale ale artiștilor, potrivită automat cu conturile legate în FAN/STAGE. Nu mai e nevoie de screenshot."
            : "Fan activity on the artists' official accounts, matched automatically with the profiles linked in FAN/STAGE. No screenshot needed."}
        </p>
        <div data-reveal className="mt-4 flex flex-wrap items-center gap-2">
          <SimBadge />
          <span className="label text-dim">{ro ? "Date fictive pentru demo. Sursele reale, după aprobarea platformelor:" : "Fictional demo data. Real sources, after the platforms approve the app:"}</span>
        </div>
      </Reveal>

      <ul className="mb-10 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        {SOURCES.map((x) => (
          <li key={x.p} className="bg-ink p-4">
            <p className="display text-2xl">{x.p}</p>
            <p className="label mt-1 text-magenta">{x.api}</p>
            <p className="mt-2 text-sm text-dim">{ro ? x.ro : x.en}</p>
          </li>
        ))}
      </ul>

      <ul className="border-t border-line">
        {feed.map((e) => {
          const sub = verified.get(e.id);
          const isMe = !!me && myHandles.has(e.author.toLowerCase());
          const member = isMe || DEMO_MEMBERS.has(e.author);
          const status = sub
            ? { cls: sub.result.status === "rejected" ? "text-alert" : "text-magenta", txt: sub.result.status === "approved" ? (ro ? `Misiune verificată · +${sub.result.xpAwarded} XP` : `Mission verified · +${sub.result.xpAwarded} XP`) : s.t(`status_${sub.result.status}`) }
            : member
              ? { cls: "text-paper", txt: ro ? "Fan FAN/STAGE · potrivit" : "FAN/STAGE fan · matched" }
              : { cls: "text-dim", txt: ro ? "Nu e în FAN/STAGE · ignorat" : "Not on FAN/STAGE · ignored" };
          return (
            <li key={e.id} className="grid gap-2 border-b border-line py-4 sm:grid-cols-[9rem_1fr_auto] sm:items-center">
              <span className="label text-dim">
                {PLATFORMS.find((p) => p.id === e.platform)?.label} · {new Date(e.at).toLocaleTimeString(ro ? "ro-RO" : "en-GB", { hour: "2-digit", minute: "2-digit" })}
              </span>
              <span>
                <span className="label block text-dim">{artistById(e.artistId)?.name} {ro ? "oficial" : "official"} · {s.p(KIND_LABEL[e.kind])}</span>
                <span className={isMe ? "text-magenta" : "text-paper"}>@{e.author}</span>
                {e.text && <span className="text-dim"> — {e.text}</span>}
              </span>
              <span className={`label ${status.cls}`}>{status.txt}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
