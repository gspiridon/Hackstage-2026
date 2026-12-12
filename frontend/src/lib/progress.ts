// Levels, personal stats and badges, all computed from the fan's local state.

import { ARTISTS, DEMO_FANS, SHOP, artistById } from "./mock";
import type { Mission, Submission, Text } from "./types";
import type { Account } from "./social";

export const LEVELS: { min: number; name: Text }[] = [
  { min: 0, name: { ro: "Ascultător", en: "Listener" } },
  { min: 500, name: { ro: "Fan", en: "Fan" } },
  { min: 1200, name: { ro: "Fan fidel", en: "Loyal fan" } },
  { min: 2000, name: { ro: "Superfan", en: "Superfan" } },
  { min: 3000, name: { ro: "Insider", en: "Insider" } },
  { min: 4500, name: { ro: "Ambasador", en: "Ambassador" } },
  { min: 6500, name: { ro: "Backstage", en: "Backstage" } },
  { min: 9000, name: { ro: "Headliner", en: "Headliner" } },
  { min: 12500, name: { ro: "Legendă", en: "Legend" } },
  { min: 17000, name: { ro: "Hall of Fame", en: "Hall of Fame" } },
];

export function levelInfo(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].min) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    n: i + 1,
    name: cur.name,
    min: cur.min,
    next: next?.min ?? null,
    nextName: next?.name ?? null,
    progress: next ? (xp - cur.min) / (next.min - cur.min) : 1,
  };
}

type StatsInput = {
  xp: number;
  submissions: Submission[];
  missions: Mission[];
  purchases: string[];
  gamesPlayed: Partial<Record<string, string>>;
  guessCorrect: boolean;
  account: Account | null;
  artistOfMonth: string;
};

export function personalStats(st: StatsInput) {
  const missionOf = (sub: Submission) => st.missions.find((m) => m.id === sub.missionId);
  const approved = st.submissions.filter((x) => x.result.status === "approved");
  const pending = st.submissions.filter((x) => x.result.status === "pending");
  const byType = (t: Mission["type"]) => approved.filter((x) => missionOf(x)?.type === t).length;
  const spent = st.purchases.reduce((sum, id) => sum + (SHOP.find((x) => x.id === id)?.price ?? 0), 0);
  const missionXp = approved.reduce((sum, x) => sum + x.result.xpAwarded, 0);

  const perArtist = new Map<string, number>();
  for (const x of approved) {
    const a = missionOf(x)?.artistId;
    if (a) perArtist.set(a, (perArtist.get(a) ?? 0) + 1);
  }
  const favId = [...perArtist.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  const board = [...DEMO_FANS.map((f) => f.xp), st.xp].sort((a, b) => b - a);
  const rank = board.indexOf(st.xp) + 1;

  const linkedPublic = Object.values(st.account?.socials ?? {}).filter((x) => x?.handle && x.isPublic).length;
  const emergingApproved = approved.filter((x) => artistById(missionOf(x)?.artistId ?? "")?.emerging).length;
  const aomApproved = approved.filter((x) => missionOf(x)?.artistId === st.artistOfMonth).length;

  return {
    sent: st.submissions.length,
    approved: approved.length,
    pending: pending.length,
    approvalRate: st.submissions.length ? Math.round((approved.length / st.submissions.length) * 100) : 0,
    comments: byType("comment"),
    promos: byType("repost") + byType("sound"),
    tickets: byType("ticket"),
    autoVerified: approved.filter((x) => x.source).length,
    gamesTried: Object.keys(st.gamesPlayed).length,
    spent,
    missionXp,
    favorite: favId ? artistById(favId)?.name : undefined,
    rank,
    fans: board.length,
    linkedPublic,
    emergingApproved,
    aomApproved,
    guessCorrect: st.guessCorrect,
    purchases: st.purchases.length,
    artistsSupported: perArtist.size,
    totalArtists: ARTISTS.length,
  };
}

export type Stats = ReturnType<typeof personalStats>;

export type Badge = { id: string; icon: string; name: Text; how: Text; value: number; goal: number };

export function badges(x: Stats, xp: number): Badge[] {
  return [
    { id: "first", icon: "▶", name: { ro: "Primul pas", en: "First step" }, how: { ro: "Trimite prima misiune.", en: "Send your first mission." }, value: x.sent, goal: 1 },
    { id: "early", icon: "✦", name: { ro: "Early supporter", en: "Early supporter" }, how: { ro: "Completează o misiune pentru un artist emergent.", en: "Complete a mission for an emerging artist." }, value: x.emergingApproved, goal: 1 },
    { id: "aom", icon: "★", name: { ro: "Fanul lunii", en: "Fan of the month" }, how: { ro: "Completează 2 misiuni pentru artistul lunii.", en: "Complete 2 missions for the artist of the month." }, value: x.aomApproved, goal: 2 },
    { id: "critic", icon: "✎", name: { ro: "Critic", en: "Critic" }, how: { ro: "3 comentarii aprobate.", en: "3 approved comments." }, value: x.comments, goal: 3 },
    { id: "promoter", icon: "↗", name: { ro: "Promoter", en: "Promoter" }, how: { ro: "3 repostări sau clipuri cu sunetul aprobate.", en: "3 approved reposts or sound videos." }, value: x.promos, goal: 3 },
    { id: "auto", icon: "◎", name: { ro: "Verificat automat", en: "Auto-verified" }, how: { ro: "O misiune găsită direct pe contul oficial.", en: "A mission found straight on the official account." }, value: x.autoVerified, goal: 1 },
    { id: "connected", icon: "⌁", name: { ro: "Conectat", en: "Connected" }, how: { ro: "Leagă 2 conturi sociale publice.", en: "Link 2 public social accounts." }, value: x.linkedPublic, goal: 2 },
    { id: "frontrow", icon: "♫", name: { ro: "În primul rând", en: "Front row" }, how: { ro: "Validează un bilet la concert.", en: "Validate a concert ticket." }, value: x.tickets, goal: 1 },
    { id: "detective", icon: "?", name: { ro: "Detectiv", en: "Detective" }, how: { ro: "Ghicește artistul misterios.", en: "Guess the mystery artist." }, value: x.guessCorrect ? 1 : 0, goal: 1 },
    { id: "gamer", icon: "◆", name: { ro: "Gamer", en: "Gamer" }, how: { ro: "Joacă toate cele 3 jocuri.", en: "Play all 3 games." }, value: x.gamesTried, goal: 3 },
    { id: "explorer", icon: "✺", name: { ro: "Explorator", en: "Explorer" }, how: { ro: "Susține 4 artiști diferiți.", en: "Support 4 different artists." }, value: x.artistsSupported, goal: 4 },
    { id: "collector", icon: "▣", name: { ro: "Colecționar", en: "Collector" }, how: { ro: "Cumpără 3 recompense din magazin.", en: "Buy 3 rewards from the shop." }, value: x.purchases, goal: 3 },
    { id: "superfan", icon: "♛", name: { ro: "Superfan", en: "Superfan" }, how: { ro: "Ajungi la nivelul Superfan (2.000 XP).", en: "Reach the Superfan level (2,000 XP)." }, value: Math.min(xp, 2000), goal: 2000 },
    { id: "podium", icon: "▲", name: { ro: "Podium", en: "Podium" }, how: { ro: "Intră în top 3 în clasament.", en: "Get into the ranking's top 3." }, value: x.rank <= 3 ? 1 : 0, goal: 1 },
  ];
}
