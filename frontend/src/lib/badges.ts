// Profile badges, unlocked from what the fan actually did in the app (missions, games, guesses, shop).
import { DEMO_FANS } from "./mock";
import type { MissionType, Submission, Text } from "./types";

export type BadgeState = {
  xp: number;
  level: number;
  submissions: Submission[];
  gamesPlayed: Record<string, string>;
  purchases: string[];
  guessedRight: boolean;
  linkedPublic: number;
  missionType: (missionId: string) => MissionType | undefined;
};

export type Badge = { id: string; icon: string; name: Text; how: Text; have: number; need: number };

export function badges(st: BadgeState): Badge[] {
  const ok = st.submissions.filter((x) => x.result.status === "approved");
  const of = (t: MissionType) => ok.filter((x) => st.missionType(x.missionId) === t).length;
  const artists = new Set(ok.map((x) => x.artistId).filter(Boolean)).size;
  const rank = [...DEMO_FANS.map((f) => f.xp), st.xp].sort((a, b) => b - a).indexOf(st.xp) + 1;
  const b = (id: string, icon: string, name: Text, how: Text, have: number, need: number): Badge =>
    ({ id, icon, name, how, have: Math.min(have, need), need });
  return [
    b("first", "✦", { ro: "Prima misiune", en: "First mission" }, { ro: "O misiune aprobată.", en: "One approved mission." }, ok.length, 1),
    b("voice", "✎", { ro: "Vocea fanilor", en: "Fan voice" }, { ro: "3 comentarii aprobate despre piese.", en: "3 approved comments about songs." }, of("comment"), 3),
    b("creator", "▶", { ro: "Creator", en: "Creator" }, { ro: "Un clip aprobat cu sunetul unei piese.", en: "One approved video using a song." }, of("sound"), 1),
    b("echo", "↻", { ro: "Ecou", en: "Echo" }, { ro: "3 repostări aprobate.", en: "3 approved reposts." }, of("repost"), 3),
    b("live", "◉", { ro: "În primul rând", en: "Front row" }, { ro: "Un bilet de concert validat.", en: "One validated concert ticket." }, of("ticket"), 1),
    b("double", "2X", { ro: "Fan 2X", en: "2X fan" }, { ro: "O misiune cu XP dublu pentru artistul lunii.", en: "One double-XP mission for the artist of the month." }, ok.filter((x) => x.multiplier === 2).length, 1),
    b("explorer", "◎", { ro: "Explorator", en: "Explorer" }, { ro: "Misiuni aprobate pentru 3 artiști diferiți.", en: "Approved missions for 3 different artists." }, artists, 3),
    b("detective", "?", { ro: "Detectiv", en: "Detective" }, { ro: "Ai ghicit artistul misterios.", en: "You guessed the mystery artist." }, st.guessedRight ? 1 : 0, 1),
    b("player", "♪", { ro: "Jucător zilnic", en: "Daily player" }, { ro: "5 jocuri zilnice jucate.", en: "5 daily games played." }, Object.keys(st.gamesPlayed).length, 5),
    b("collector", "◆", { ro: "Colecționar", en: "Collector" }, { ro: "3 produse din Shop.", en: "3 items from the Shop." }, st.purchases.length, 3),
    b("verified", "✓", { ro: "Profil conectat", en: "Connected" }, { ro: "2 rețele sociale publice legate.", en: "2 public social accounts linked." }, st.linkedPublic, 2),
    b("level5", "5", { ro: "Nivel 5", en: "Level 5" }, { ro: "Ajungi la nivelul 5.", en: "Reach level 5." }, st.level, 5),
    b("top3", "★", { ro: "Podium", en: "Podium" }, { ro: "Intri în top 3 în clasament.", en: "Make the top 3 in the ranking." }, rank <= 3 ? 1 : 0, 1),
  ];
}
