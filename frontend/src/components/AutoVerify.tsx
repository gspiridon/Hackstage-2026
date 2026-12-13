"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore, ME } from "@/lib/store";
import { artistById } from "@/lib/mock";
import { checkActivity } from "@/lib/api";
import { PLATFORMS, platformNames, type Platform } from "@/lib/social";
import { AUTO_RULES, KIND_LABEL, SEED_FEED, fillSample, findMatch, watchable, type OfficialEvent } from "@/lib/official";
import type { Mission, Submission, ValidationResult } from "@/lib/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Called only from click handlers. */
const newId = (prefix: string) => `${prefix}-${new Date().getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
const label = (p: Platform) => PLATFORMS.find((x) => x.id === p)!.label;

export function SimBadge() {
  const s = useStore();
  return (
    <span className="label border border-paper px-1.5 py-0.5 text-[10px] text-paper" title={s.lang === "ro"
      ? "Simulare pentru demo. În producție datele vin din API-urile oficiale ale platformelor."
      : "Demo simulation. In production the data comes from the platforms' official APIs."}>
      {s.lang === "ro" ? "Simulare" : "Simulated"}
    </span>
  );
}

/** Finds the fan's post on the official artist account instead of asking for a screenshot. */
export function AutoVerify({ mission, onResult }: { mission: Mission; onResult: (r: ValidationResult) => void }) {
  const s = useStore();
  const ro = s.lang === "ro";
  const rule = AUTO_RULES[mission.type]!;
  const artist = artistById(mission.artistId ?? "");
  const artistId = mission.artistId ?? "";
  const profiles = watchable(rule, s.account);
  const [platform, setPlatform] = useState<Platform | undefined>(profiles[0]?.platform);
  const [text, setText] = useState(fillSample(s.p(rule.sampleText), artist?.name ?? "", mission.song));
  const [posted, setPosted] = useState<OfficialEvent | null>(null);
  const [lines, setLines] = useState<string[]>([]);
  const [phase, setPhase] = useState<"idle" | "scan" | "none" | "found">("idle");
  const [found, setFound] = useState<OfficialEvent | null>(null);

  if (profiles.length === 0) {
    return (
      <div className="space-y-3 border border-line p-4">
        <div className="flex items-center gap-2"><SimBadge /><span className="label text-dim">{ro ? "Verificare automată" : "Automatic check"}</span></div>
        <p className="text-sm">{s.p(rule.how)}</p>
        <p className="text-sm text-dim">
          {ro ? `Pentru verificare automată leagă un cont public de ${platformNames(rule.platforms)}. Până atunci, trimite un screenshot.`
            : `For an automatic check, link a public ${platformNames(rule.platforms)} account. Until then, send a screenshot.`}
        </p>
        <Link href="/account" className="btn text-xs">{ro ? "Setările contului" : "Account settings"} →</Link>
      </div>
    );
  }

  const me = profiles.find((p) => p.platform === platform) ?? profiles[0];
  const subscribe = rule.kind === "subscribe";

  const simulatePost = () => {
    const ev: OfficialEvent = {
      id: newId("sim"), platform: me.platform, kind: rule.kind, artistId,
      author: me.handle, text: subscribe ? "" : text.trim(), at: new Date().toISOString(),
    };
    s.patch((st) => ({ simFeed: [...st.simFeed, ev] }));
    setPosted(ev);
    setPhase("idle");
  };

  const scan = async () => {
    setPhase("scan"); setFound(null); setLines([]);
    const steps = [
      ro ? `Conectare la ${platformNames(profiles.map((p) => p.platform))} (simulat)…` : `Connecting to ${platformNames(profiles.map((p) => p.platform))} (simulated)…`,
      ro ? `Citesc activitatea de pe contul oficial ${artist?.name ?? ""}…` : `Reading activity on the official ${artist?.name ?? ""} account…`,
      ro ? `Caut ${profiles.map((p) => "@" + p.handle).join(", ")}…` : `Looking for ${profiles.map((p) => "@" + p.handle).join(", ")}…`,
    ];
    for (const l of steps) { setLines((x) => [...x, l]); await wait(650); }
    const match = findMatch([...SEED_FEED, ...s.simFeed], s.usedEvents, artistId, rule, profiles);
    if (!match) { setPhase("none"); return; }
    setFound(match); setPhase("found");
    const result = await checkActivity({ mission, platform: match.platform, kind: match.kind, text: match.text, teamConfirms: rule.teamConfirms });
    const sub: Submission = {
      id: newId("auto"), userId: ME.id, userName: s.account?.username ?? ME.name, missionId: mission.id,
      text: match.text || undefined, createdAt: new Date().toISOString(), result,
      artistId, song: mission.song, multiplier: mission.multiplier,
      source: { platform: match.platform, kind: match.kind, eventId: match.id },
    };
    s.patch((st) => ({ submissions: [sub, ...st.submissions], usedEvents: [...st.usedEvents, match.id] }));
    onResult(result);
    setPosted(null);
  };

  return (
    <div className="space-y-4 border border-magenta/60 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <SimBadge />
        <span className="label text-magenta">{ro ? "Verificare automată" : "Automatic check"}</span>
        <span className="label text-dim">· {artist?.name} {ro ? "oficial" : "official"} · {platformNames(rule.platforms)}</span>
      </div>
      <p className="text-sm">{s.p(rule.how)}</p>

      <div className="flex flex-wrap gap-2">
        <span className="label text-dim">{ro ? "Urmărim:" : "Watching:"}</span>
        {profiles.map((p) => (
          <button key={p.platform} type="button" onClick={() => setPlatform(p.platform)}
            className={`label border px-2 py-0.5 ${p.platform === me.platform ? "border-magenta text-magenta" : "border-line text-dim"}`}>
            @{p.handle} · {label(p.platform)} ✓
          </button>
        ))}
      </div>

      {/* What the fan would do in the real app, simulated so the demo has something to find. */}
      <div className="space-y-2 border border-dashed border-line p-3">
        <p className="label text-dim">
          {ro ? `Simulare · ce faci tu în ${label(me.platform)}` : `Simulation · what you do in ${label(me.platform)}`}
        </p>
        {!subscribe && (
          <textarea rows={2} className="field resize-none text-sm" value={text} onChange={(e) => setText(e.target.value)}
            aria-label={ro ? "Textul postării simulate" : "Simulated post text"} />
        )}
        <button type="button" onClick={simulatePost} disabled={!subscribe && !text.trim()} className="btn text-xs">
          {subscribe ? (ro ? "Abonează-te (simulat)" : "Subscribe (simulated)") : (ro ? "Publică (simulat)" : "Post (simulated)")}
        </button>
        {/* The real subscription is the fan's own click on YouTube: we only open the channel search, we never act for them. */}
        {subscribe && me.platform === "youtube" && artist && (
          <p className="text-xs text-dim">
            {ro ? "Vrei să te abonezi de-adevăratelea? " : "Want to subscribe for real? "}
            <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(artist.name)}&sp=EgIQAg%3D%3D`}
              target="_blank" rel="noopener noreferrer" className="text-magenta underline">
              {ro ? `Caută canalul oficial ${artist.name} pe YouTube` : `Find the official ${artist.name} channel on YouTube`} ↗
            </a>
            {ro ? " (verificarea de aici rămâne simulată)." : " (the check here stays simulated)."}
          </p>
        )}
        {posted && (
          <p className="label text-magenta">
            ✓ {ro ? `${s.p(KIND_LABEL[posted.kind])} publicat pe ${label(posted.platform)} ca @${posted.author}` : `${s.p(KIND_LABEL[posted.kind])} posted on ${label(posted.platform)} as @${posted.author}`}
          </p>
        )}
      </div>

      <button type="button" onClick={scan} disabled={phase === "scan"} className="btn btn-hot w-full sm:w-auto">
        {phase === "scan" ? (ro ? "Caut…" : "Searching…") : (ro ? "Verifică pe contul oficial" : "Check the official account")} →
      </button>

      {lines.length > 0 && (
        <ul className="space-y-1 font-mono text-xs text-dim" aria-live="polite">
          {lines.map((l) => <li key={l}>› {l}</li>)}
        </ul>
      )}
      {phase === "none" && (
        <p className="text-sm text-paper">
          {ro ? `N-am găsit încă nimic de la ${profiles.map((p) => "@" + p.handle).join(", ")} pentru ${artist?.name}. Pe platformele reale poate dura câteva minute. Poți trimite și un screenshot.`
            : `Nothing from ${profiles.map((p) => "@" + p.handle).join(", ")} for ${artist?.name} yet. On the real platforms it can take a few minutes. You can also send a screenshot.`}
        </p>
      )}
      {found && (
        <div className="border border-line bg-ink-2 p-3 text-sm">
          <p className="label text-magenta">{ro ? "Găsit" : "Found"} · {label(found.platform)} · {s.p(KIND_LABEL[found.kind])}</p>
          <p className="mt-1"><b>@{found.author}</b>{found.text && <> — {found.text}</>}</p>
        </div>
      )}
    </div>
  );
}
