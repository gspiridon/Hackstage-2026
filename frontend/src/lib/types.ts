// Shared data shapes. API_CONTRACT.md describes the same shapes for the Python backend.

export type Lang = "ro" | "en";
export type Text = { ro: string; en: string };

export type Artist = {
  id: string;
  name: string;
  genre: string;
  emerging: boolean;
  /** Official photo URL, if the organiser provided one. Empty = typographic placeholder. */
  imageUrl?: string;
  bio: Text;
};

export type Release = {
  id: string;
  artistId: string;
  title: string;
  date: string; // ISO
};

export type MissionType = "comment" | "repost" | "sound" | "ticket" | "photo" | "follow";

/** A brand that pays for a mission (fictional in the demo). */
export type Sponsor = {
  brand: string;
  /** The brand's campaign hashtag the fan must put in the caption, e.g. "#VoltaVibes". */
  hashtag: string;
  /** What the brand pays for the campaign, in lei (demo figure). */
  budget: number;
  /** How many approved videos the campaign pays for. */
  goal: number;
};

export type Mission = {
  id: string;
  /** Empty for a general mission: the fan picks the artist (and song) when sending proof. */
  artistId?: string;
  /** The song the fan promoted, set on the mission copy built when proof is sent. */
  song?: string;
  type: MissionType;
  title: Text;
  description: Text;
  xp: number;
  coins: number;
  multiplier: 1 | 2;
  /** Set on a sponsored mission: the AI checks the brand's hashtag and the ad label, then the team confirms. */
  sponsor?: Sponsor;
};

export type Status = "approved" | "pending" | "rejected";

export type ValidationResult = {
  status: Status;
  reason: Text;
  xpAwarded: number;
  coinsAwarded: number;
  /** Nothing to judge (e.g. no new TikTok video found): the reason says it all, no check list. */
  noProof?: boolean;
  checks: {
    relevant: boolean;
    specific: boolean;
    spam: boolean;
    offensive: boolean;
    duplicate: boolean;
    /** Sponsored missions only: the brand's hashtag is in the caption (undefined = the team checks it). */
    brand?: boolean;
    /** Sponsored missions only: the post is labelled as an ad (#ad / #publicitate / #reclama). */
    disclosure?: boolean;
  };
};

export type Submission = {
  id: string;
  userId: string;
  userName: string;
  missionId: string;
  text?: string;
  imageDataUrl?: string;
  link?: string;
  code?: string;
  createdAt: string;
  result: ValidationResult;
  /** Artist and song the fan picked for a general mission. */
  artistId?: string;
  song?: string;
  /** 2 when the picked artist is the announced artist of the month. */
  multiplier?: 1 | 2;
  /** Set when the proof was found on an official artist account (simulated in the demo). */
  source?: { platform: string; kind: string; eventId: string };
};

export type MysteryWeek = {
  id: string;
  /** Six hints, Monday to Saturday. Reveal on Sunday. */
  hints: Text[];
  /** Kept on the server in production; the mock checks it locally. */
  answerArtistId: string;
};

export type Guess = {
  weekId: string;
  value: string;
  day: number; // 1 = Monday ... 6 = Saturday
  correct: boolean;
  xp: number;
};

export type Fan = {
  id: string;
  name: string;
  xp: number;
  isDemo?: boolean;
};

export type ShopItem = {
  id: string;
  title: Text;
  description: Text;
  price: number;
  category: "merch" | "concert" | "festival" | "food" | "music" | "experience";
  /** Illustration key (components/ShopArt). */
  art: import("@/components/ShopArt").Art;
};

export type RewardOption = {
  id: string;
  title: Text;
  description: Text;
};
