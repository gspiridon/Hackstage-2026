"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useStore, ME } from "@/lib/store";
import { DEMO_FANS, artistById } from "@/lib/mock";
import { DemoWeek } from "@/components/DemoWeek";
import { Reveal, reducedMotion } from "@/components/motion";
import { burstFrom } from "@/components/burst";
import { sfx } from "@/lib/sfx";
import { fetchLeaderboard } from "@/lib/api";
import type { Fan } from "@/lib/types";

gsap.registerPlugin(Flip);

const SEEN_KEY = "fanstage-ranking-seen-xp";

export default function Ranking() {
  const s = useStore();
  const season = s.season;
  const ro = s.lang === "ro";
  const list = useRef<HTMLOListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  // Start from the XP you had on your last visit, then animate the climb to now.
  const [shownXp, setShownXp] = useState<number | null>(null);
  // Fans from the database; the same fans bundled in the app while the server wakes up or is offline.
  const [fans, setFans] = useState<{ list: Fan[]; live: boolean }>({ list: DEMO_FANS, live: false });

  useEffect(() => {
    let alive = true;
    // The free server may be asleep: retry a few times before staying on the bundled fans.
    const load = (left: number) =>
      fetchLeaderboard()
        .then((r) => { if (alive && r.fans.length) setFans({ list: r.fans.map((f) => ({ id: f.id, name: f.name, xp: f.xp })), live: true }); })
        .catch(() => { if (alive && left > 0) setTimeout(() => load(left - 1), 5000); });
    load(3);
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!s.ready) return;
    const seen = Number(sessionStorage.getItem(SEEN_KEY) ?? s.xp);
    sessionStorage.setItem(SEEN_KEY, String(s.xp));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShownXp(seen);
    if (seen === s.xp) return;
    const id = setTimeout(() => {
      if (list.current) flipState.current = Flip.getState(list.current.children);
      setShownXp(s.xp);
    }, 1100);
    return () => clearTimeout(id);
  }, [s.ready, s.xp]);

  useLayoutEffect(() => {
    if (!flipState.current) return;
    const state = flipState.current;
    flipState.current = null;
    if (reducedMotion()) return;
    Flip.from(state, { duration: 0.9, ease: "power3.inOut", stagger: 0.02 });
    const me = list.current?.querySelector("[data-me]");
    if (me) {
      gsap.fromTo(me, { scale: 1.04 }, { scale: 1, duration: 0.8, delay: 0.9, ease: "elastic.out(1, 0.4)" });
      setTimeout(() => { sfx.success(); burstFrom(me, 36); }, 900);
    }
  }, [shownXp]);

  const myXp = shownXp ?? s.xp;
  const rows = [...fans.list, { id: ME.id, name: s.account?.username ?? ME.name, xp: myXp }].sort((a, b) => b.xp - a.xp);
  const myRank = rows.findIndex((r) => r.id === ME.id) + 1;
  // Week 4 = the final: the ranking picks the fan of the month.
  const final = season.week === 4;
  const winner = rows[0];

  return (
    <div>
      <Reveal deps={[s.lang]} className="mb-8 border-b border-line pb-6">
        <p data-reveal className="label text-magenta">
          ● {s.t("season")} {String(season.number).padStart(2, "0")} · {s.t("week")} {season.week}/4 · {season.daysLeft} {s.t("days_left")}
        </p>
        <h1 data-reveal className="display mt-3 text-[clamp(3.5rem,11vw,8rem)]">{s.t("ranking_title")}</h1>
        <p data-reveal className="mt-3 max-w-xl text-dim">{s.t("ranking_sub")}</p>
      </Reveal>

      {final ? (
        <div className="mb-8 border border-magenta bg-magenta/10 p-5">
          <p className="label text-magenta">★ {ro ? `Câștigătorul lunii · sezonul ${String(season.number).padStart(2, "0")}` : `Fan of the month · season ${String(season.number).padStart(2, "0")}`}</p>
          <p className="display neon mt-2 text-6xl md:text-8xl">{winner.name}</p>
          <p className="mt-2 text-dim">{winner.xp.toLocaleString("en-US")} XP · {ro
            ? `Primește recompensa lunii de la Global Records și o experiență cu ${artistById(s.monthArtist.artistId)?.name ?? "artistul lunii"}.`
            : `Wins the month's Global Records reward and an experience with ${artistById(s.monthArtist.artistId)?.name ?? "the artist of the month"}.`}</p>
        </div>
      ) : (
        <p className="label mb-6 text-dim">{ro
          ? `Câștigătorul lunii se alege din clasament la finalul săptămânii 4.`
          : `The fan of the month is picked from the ranking at the end of week 4.`}</p>
      )}
      <div className="mb-8"><DemoWeek /></div>

      <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="label text-dim">{s.lang === "ro" ? "Locul tău" : "Your rank"}</p>
          <p className="display text-[clamp(6rem,22vw,14rem)] leading-none neon">#{myRank}</p>
        </div>
        <div className="pb-4 text-right">
          <p className="display text-5xl">{s.xp.toLocaleString("en-US")}</p>
          <p className="label text-dim">XP</p>
        </div>
      </div>

      <ol ref={list}>
        {rows.map((f, i) => {
          const me = f.id === ME.id;
          return (
            <li key={f.id} data-flip-id={f.id} data-me={me || undefined}
              className={`grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-3 border-b border-line py-4 ${me ? "relative z-10 bg-magenta px-3 text-ink" : ""}`}>
              <span className={`display ${i === 0 ? "text-6xl" : "text-4xl"} ${i === 0 && !me ? "text-magenta" : ""}`}>{i + 1}</span>
              <span className={i === 0 ? "display text-4xl" : "text-lg"}>
                {f.name}{me && <span className="label ml-2">· {s.t("you")}</span>}
              </span>
              <span className="label">{f.xp.toLocaleString("en-US")} XP</span>
            </li>
          );
        })}
      </ol>
      <p className="label mt-4 text-dim">{fans.live
        ? (ro ? "● Din baza de date (Supabase) · fani fictivi" : "● From the database (Supabase) · fictional fans")
        : s.t("demo_data")}</p>
    </div>
  );
}
