// Activity on official artist accounts, matched with the fans' linked profiles.
//
// SIMULATION for the hackathon demo: every event here is fictional and labelled "simulated" in the UI.
// In production the events come from the platforms' official APIs once Global Records connects its
// accounts and the platforms approve the app:
//   Instagram Graph API   comments and @mentions on the artist's business account (webhooks)
//   Facebook Pages API    comments on the artist's page posts
//   TikTok Login Kit + Display API   the fan's own public videos, with the fan's consent
//   YouTube Data API      comments on the channel's videos, subscriptions with the fan's consent
// Follows on Instagram / TikTok / Facebook are not available through these APIs, so they stay on screenshots.

import type { MissionType, Text } from "./types";
import type { Account, Platform } from "./social";

export type ActivityKind = "comment" | "mention" | "sound_video" | "subscribe";

export type OfficialEvent = {
  id: string;
  platform: Platform;
  kind: ActivityKind;
  artistId: string;
  /** Handle of the fan who did it, without @. */
  author: string;
  text: string;
  at: string; // ISO
};

export type AutoRule = {
  kind: ActivityKind;
  platforms: Platform[];
  /** A person still confirms (e.g. a photo with the artist). */
  teamConfirms: boolean;
  how: Text;
  sampleText: Text;
};

/** Which missions can be verified from the official accounts, and how. */
export const AUTO_RULES: Partial<Record<MissionType, AutoRule>> = {
  repost: {
    kind: "mention", platforms: ["instagram", "facebook", "tiktok"], teamConfirms: false,
    how: {
      ro: "Distribuie postarea oficială și menționează artistul. Contul oficial primește menționarea, iar noi o potrivim cu contul tău.",
      en: "Share the official post and mention the artist. The official account receives the mention and we match it with your account.",
    },
    sampleText: { ro: "«{song}» e pe repeat la mine ☀️ #{tag}", en: "«{song}» is on repeat ☀️ #{tag}" },
  },
  sound: {
    kind: "sound_video", platforms: ["tiktok", "instagram", "youtube"], teamConfirms: false,
    how: {
      ro: "Postează clipul cu sunetul piesei. Îl găsim printre clipurile tale publice, cu acordul tău.",
      en: "Post your video with the track's sound. We find it among your public videos, with your consent.",
    },
    sampleText: { ro: "Clipul meu pe «{song}» 🎧 #{tag}", en: "My video to «{song}» 🎧 #{tag}" },
  },
  photo: {
    kind: "mention", platforms: ["instagram", "facebook", "tiktok"], teamConfirms: true,
    how: {
      ro: "Postează poza și menționează artistul. O găsim automat, iar echipa sau artistul o confirmă (fără recunoaștere facială).",
      en: "Post the photo and mention the artist. We find it automatically, then the team or the artist confirms it (no face recognition).",
    },
    sampleText: { ro: "Cea mai tare seară, mulțumesc {artist}! 📸", en: "Best night ever, thank you {artist}! 📸" },
  },
  follow: {
    kind: "subscribe", platforms: ["youtube"], teamConfirms: false,
    how: {
      ro: "Pe YouTube vedem abonarea la canalul oficial, cu acordul tău. Pe Instagram, TikTok și Facebook platformele nu arată cine dă follow, deci acolo rămâne screenshot.",
      en: "On YouTube we can see your subscription to the official channel, with your consent. Instagram, TikTok and Facebook don't share who follows, so there it stays a screenshot.",
    },
    sampleText: { ro: "", en: "" },
  },
};

/** Fills {artist}, {song} and {tag} in a sample post with what the fan picked. */
export function fillSample(text: string, artist: string, song?: string): string {
  const tag = artist.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  return text
    .replace("{song}", song || artist)
    .replace("{artist}", artist)
    .replace("{tag}", tag);
}

export const KIND_LABEL: Record<ActivityKind, Text> = {
  comment: { ro: "comentariu", en: "comment" },
  mention: { ro: "menționare", en: "mention" },
  sound_video: { ro: "clip cu sunetul", en: "video with the sound" },
  subscribe: { ro: "abonare", en: "subscription" },
};

/** Fictional fans (same names as the demo ranking) and a few people who are not on FAN/STAGE. */
export const SEED_FEED: OfficialEvent[] = [
  { id: "e1", platform: "tiktok", kind: "sound_video", artistId: "carlas-dreams", author: "andreea.bpm", text: "«Sub pielea mea» pe repeat toată ziua 🖤 #carlasdreams", at: "2026-12-12T09:14:00Z" },
  { id: "e2", platform: "instagram", kind: "mention", artistId: "inna", author: "vlad_onrepeat", text: "«Up» e coloana sonoră a săptămânii ☀️ #INNA", at: "2026-12-12T09:40:00Z" },
  { id: "e3", platform: "instagram", kind: "comment", artistId: "irina-rimes", author: "ioana.liveset", text: "Refrenul de la «Acasă» mă urmărește de dimineață", at: "2026-12-12T10:05:00Z" },
  { id: "e4", platform: "youtube", kind: "subscribe", artistId: "stefania", author: "radu.frontrow", text: "", at: "2026-12-12T10:22:00Z" },
  { id: "e5", platform: "tiktok", kind: "mention", artistId: "inna", author: "promo.followback.ro", text: "follow back pentru follow back!! link in bio", at: "2026-12-12T10:31:00Z" },
  { id: "e6", platform: "facebook", kind: "comment", artistId: "the-motans", author: "maria.encore", text: "Abia aștept următorul concert!", at: "2026-12-12T11:02:00Z" },
  { id: "e7", platform: "instagram", kind: "mention", artistId: "the-motans", author: "un.trecator", text: "Seară superbă la concert 📸", at: "2026-12-12T11:18:00Z" },
  { id: "e8", platform: "tiktok", kind: "sound_video", artistId: "carlas-dreams", author: "tudor.808", text: "Am încercat trend-ul pe «Sub pielea mea» 🎧", at: "2026-12-12T11:47:00Z" },
];

/** Demo fans count as registered FAN/STAGE members with the same handle on every platform. */
export const DEMO_MEMBERS = new Set([
  "andreea.bpm", "vlad_onrepeat", "ioana.liveset", "radu.frontrow", "maria.encore",
  "tudor.808", "bianca.hooks", "alex.basement", "sara.afterhours",
]);

/** The fan's PUBLIC linked profiles that this rule can watch. Private profiles are never read. */
export function watchable(rule: AutoRule, account: Account | null | undefined): { platform: Platform; handle: string }[] {
  if (!account) return [];
  return rule.platforms
    .filter((p) => account.socials[p]?.handle && account.socials[p]?.isPublic)
    .map((p) => ({ platform: p, handle: account.socials[p]!.handle }));
}

/** Newest unused event that matches this mission and one of the fan's public profiles. */
export function findMatch(
  feed: OfficialEvent[], used: string[], artistId: string, rule: AutoRule,
  profiles: { platform: Platform; handle: string }[],
): OfficialEvent | undefined {
  const own = (e: OfficialEvent) => profiles.some((p) => p.platform === e.platform && p.handle.toLowerCase() === e.author.toLowerCase());
  return [...feed]
    .sort((a, b) => b.at.localeCompare(a.at))
    .find((e) => !used.includes(e.id) && e.artistId === artistId && e.kind === rule.kind && own(e));
}
