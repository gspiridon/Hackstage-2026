"use client";

import { useStore } from "@/lib/store";
import { reviewSubmission } from "@/lib/api";
import { Reveal } from "@/components/motion";
import { artistById } from "@/lib/mock";
import { MISSION_TYPE_LABEL } from "@/lib/i18n";
import { withPass } from "@/lib/sponsor";
import type { Mission, Submission } from "@/lib/types";

/** What the brand gets for its money: only videos the team approved count. */
function CampaignReport({ m, subs }: { m: Mission; subs: Submission[] }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const sp = m.sponsor!;
  const mine = subs.filter((x) => x.missionId === m.id);
  const n = (st: string) => mine.filter((x) => x.result.status === st).length;
  const approved = n("approved");
  const fans = new Set(mine.filter((x) => x.result.status === "approved").map((x) => x.userName)).size;
  const coins = mine.reduce((t, x) => t + (x.result.status === "approved" ? x.result.coinsAwarded : 0), 0);
  const stats: [string, string][] = [
    [ro ? "Clipuri aprobate" : "Approved videos", `${approved} / ${sp.goal}`],
    [ro ? "În verificare" : "In review", String(n("pending"))],
    [ro ? "Respinse (AI sau echipă)" : "Rejected (AI or team)", String(n("rejected"))],
    [ro ? "Fani participanți" : "Fans taking part", String(fans)],
    [ro ? "FanCoins acordate" : "FanCoins awarded", String(coins)],
    [ro ? "Cost per clip aprobat" : "Cost per approved video", `${Math.round(sp.budget / sp.goal)} lei`],
  ];
  return (
    <article className="border border-magenta/60 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="label text-magenta">{sp.brand} · {sp.hashtag}</p>
        <p className="label text-dim">{ro ? "Buget campanie" : "Campaign budget"}: {sp.budget.toLocaleString("ro-RO")} lei</p>
      </div>
      <h3 className="display mt-2 text-4xl">{s.p(m.title)}</h3>
      <div className="mt-3 h-2 w-full bg-line"><div className="h-full bg-magenta" style={{ width: `${Math.min(100, (approved / sp.goal) * 100)}%` }} /></div>
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {stats.map(([k, v]) => (
          <div key={k}><dt className="label text-dim">{k}</dt><dd className="display text-3xl">{v}</dd></div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-dim">{ro
        ? "Raportul pentru brand numără doar clipurile confirmate de echipă. Brand fictiv, cifre demo."
        : "The brand report counts only videos the team confirmed. Fictional brand, demo figures."}</p>
    </article>
  );
}

export default function Review() {
  const s = useStore();
  const queue = s.submissions.filter((x) => x.result.status === "pending");

  const decide = async (id: string, decision: "approved" | "rejected") => {
    await reviewSubmission(id, decision);
    const sub = s.submissions.find((x) => x.id === id);
    const m = sub && s.missions.find((x) => x.id === sub.missionId);
    // The fan's pick decides double XP (artist of the month), not the general mission.
    const xp = decision === "approved" && m ? m.xp * (sub?.multiplier ?? m.multiplier) : 0;
    const coins = decision === "approved" && m ? withPass(m.coins, !!s.pass) : 0;
    s.patch((st) => ({
      submissions: st.submissions.map((x) =>
        x.id === id
          ? {
              ...x,
              result: {
                ...x.result,
                status: decision,
                xpAwarded: xp,
                coinsAwarded: coins,
                reason: decision === "approved"
                  ? { ro: "Confirmat de echipa Global Records.", en: "Confirmed by the Global Records team." }
                  : { ro: "Respins de echipa Global Records: dovada nu e suficientă.", en: "Rejected by the Global Records team: not enough proof." },
              },
            }
          : x,
      ),
    }));
    // The demo has a single fan, so the award lands on the same local profile.
    if (xp) s.give(xp, coins);
  };

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">● Global Records · admin</p>
        <h1 data-reveal className="display mt-3 text-[clamp(3.5rem,11vw,8rem)]">{s.t("review_title")}</h1>
        <p data-reveal className="mt-3 text-dim">{s.t("review_sub")}</p>
      </Reveal>

      {s.missions.some((m) => m.sponsor) && (
        <section className="mb-10 space-y-4">
          <h2 className="display text-4xl">{s.lang === "ro" ? "Campanii sponsorizate" : "Sponsored campaigns"}</h2>
          {s.missions.filter((m) => m.sponsor).map((m) => <CampaignReport key={m.id} m={m} subs={s.submissions} />)}
        </section>
      )}

      <h2 className="display mb-4 text-4xl">{s.lang === "ro" ? "Coada de verificare" : "Review queue"}</h2>
      {queue.length === 0 ? (
        <p className="border border-dashed border-line p-8 text-center text-dim">{s.t("queue_empty")}</p>
      ) : (
        <ul className="grid gap-px bg-line md:grid-cols-2">
          {queue.map((sub) => {
            const m = s.missions.find((x) => x.id === sub.missionId);
            return (
              <li key={sub.id} className="flex flex-col gap-4 bg-ink p-5">
                <div className="flex justify-between gap-3">
                  <span className="label text-dim">@{sub.userName} · {new Date(sub.createdAt).toLocaleString(s.lang === "ro" ? "ro-RO" : "en-GB")}</span>
                  <span className="label text-paper">{s.t("status_pending")}</span>
                </div>
                <p className="display text-3xl">{m ? s.p(m.title) : sub.missionId}</p>
                <p className="label text-dim">
                  {artistById(sub.artistId ?? m?.artistId ?? "")?.name ?? "—"}{sub.song && ` · «${sub.song}»`} · {m && s.p(MISSION_TYPE_LABEL[m.type])}
                  {sub.multiplier === 2 && <span className="ml-2 text-magenta">★ 2X</span>}
                </p>
                {m?.sponsor && (
                  <div className="space-y-1 border border-magenta/60 p-3 text-sm">
                    <p className="label text-magenta">{s.lang === "ro" ? "Sponsorizat" : "Sponsored"} · {m.sponsor.brand}</p>
                    <p className="label text-paper">
                      {[["brand", m.sponsor.hashtag], ["disclosure", "#ad / #publicitate"]].map(([k, l]) => {
                        const v = sub.result.checks[k as "brand" | "disclosure"];
                        return <span key={k} className="mr-4">{v === undefined ? "…" : v ? "✓" : "✕"} {l}</span>;
                      })}
                    </p>
                    <p className="text-xs text-dim">{s.lang === "ro"
                      ? "Verifică și tu: clipul e potrivit pentru brand, hashtag-ul și marcajul de reclamă sunt vizibile."
                      : "Check yourself: the video suits the brand, the hashtag and ad label are visible."}</p>
                  </div>
                )}
                {sub.text && !sub.source && m?.sponsor && <p className="text-sm">&ldquo;{sub.text}&rdquo;</p>}
                {sub.imageDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sub.imageDataUrl} alt="" className="max-h-64 w-full border border-line object-contain" />
                )}
                {sub.source && (
                  <p className="label text-magenta">
                    ● {s.lang === "ro" ? "Găsit automat pe contul oficial" : "Found automatically on the official account"} · {sub.source.platform} · {s.lang === "ro" ? "simulat" : "simulated"}
                  </p>
                )}
                {sub.text && sub.source && <p className="text-sm">&ldquo;{sub.text}&rdquo;</p>}
                {sub.link && <a href={sub.link} target="_blank" rel="noreferrer" className="truncate text-magenta underline">{sub.link}</a>}
                <p className="text-sm text-dim">AI: {s.p(sub.result.reason)}</p>
                <div className="mt-auto flex gap-2">
                  <button onClick={() => decide(sub.id, "approved")} className="btn btn-hot flex-1">{s.t("approve")}</button>
                  <button onClick={() => decide(sub.id, "rejected")} className="btn flex-1">{s.t("reject")}</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
