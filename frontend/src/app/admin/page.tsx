"use client";

import { useStore } from "@/lib/store";
import { reviewSubmission } from "@/lib/api";
import { Reveal } from "@/components/motion";
import { artistById } from "@/lib/mock";
import { MISSION_TYPE_LABEL } from "@/lib/i18n";

export default function Review() {
  const s = useStore();
  const queue = s.submissions.filter((x) => x.result.status === "pending");

  const decide = async (id: string, decision: "approved" | "rejected") => {
    await reviewSubmission(id, decision);
    const sub = s.submissions.find((x) => x.id === id);
    const m = sub && s.missions.find((x) => x.id === sub.missionId);
    // The fan's pick decides double XP (artist of the month), not the general mission.
    const xp = decision === "approved" && m ? m.xp * (sub?.multiplier ?? m.multiplier) : 0;
    const coins = decision === "approved" && m ? m.coins : 0;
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
