// The only place the frontend talks to the backend.
// Without NEXT_PUBLIC_API_URL everything runs on local mock logic, so the UI works on its own.
// With it set (e.g. http://localhost:8000) the calls go to the FastAPI backend: see API_CONTRACT.md.

import type { Artist, Mission, ValidationResult } from "./types";
import { artistById } from "./mock";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
export const USE_MOCK = API_URL === "";

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type ValidateInput = {
  userId: string;
  mission: Mission;
  text?: string;
  imageDataUrl?: string;
  link?: string;
  code?: string;
  /** Texts this user sent before, for the duplicate check in mock mode. */
  previousTexts: string[];
};

/** What the AI judges against: the song the fan picked, else the mission itself. */
const releaseOf = (m: Mission) => m.song || m.title.en;
const artistOf = (m: Mission) => (m.artistId ? artistById(m.artistId)?.name ?? "" : "");

const OK_CHECKS = { relevant: true, specific: true, spam: false, offensive: false, duplicate: false };

// While the backend is connected but an endpoint isn't built yet (404, network error),
// the demo falls back to the local rules instead of breaking.
export async function validateSubmission(input: ValidateInput): Promise<ValidationResult> {
  if (!USE_MOCK) {
    const { mission, userId, text, imageDataUrl, link, code } = input;
    try {
      return await post<ValidationResult>("/api/validate", {
        userId, text, imageDataUrl, link, code,
        missionId: mission.id,
        missionType: mission.type,
        // What the mission asks for, so the AI can judge relevance (missions still live in mock.ts).
        mission: {
          title: releaseOf(mission),
          description: mission.description.en,
          artist: artistOf(mission),
          xp: mission.xp,
          coins: mission.coins,
          multiplier: mission.multiplier,
        },
      });
    } catch (e) {
      console.warn("POST /api/validate unavailable, using demo rules:", e);
    }
  }
  await wait(1400);
  return mockValidate(input);
}

export type ActivityInput = {
  mission: Mission;
  platform: string;
  kind: "comment" | "mention" | "sound_video" | "subscribe";
  text: string;
  teamConfirms: boolean;
};

/** Checks a post found on an official account (see official.ts). Falls back to local rules. */
export async function checkActivity(input: ActivityInput): Promise<ValidationResult> {
  const { mission, platform, kind, text, teamConfirms } = input;
  if (!USE_MOCK) {
    try {
      return await post<ValidationResult>("/api/activity/check", {
        missionId: mission.id, missionType: mission.type, platform, kind, text, teamConfirms,
        mission: {
          title: releaseOf(mission), description: mission.description.en,
          artist: artistOf(mission),
          xp: mission.xp, coins: mission.coins, multiplier: mission.multiplier,
        },
      });
    } catch (e) {
      console.warn("POST /api/activity/check unavailable, using demo rules:", e);
    }
  }
  await wait(900);
  const bad = /(follow\s*(me|back)|f4f|link in bio|giveaway|http|www\.)/i.test(text);
  if (bad) {
    return { status: "rejected", xpAwarded: 0, coinsAwarded: 0, checks: { ...OK_CHECKS, spam: true },
      reason: { ro: "Postarea găsită arată ca spam.", en: "The post we found looks like spam." } };
  }
  const status = teamConfirms ? "pending" : "approved";
  return {
    status, checks: OK_CHECKS,
    xpAwarded: status === "approved" ? mission.xp * mission.multiplier : 0,
    coinsAwarded: status === "approved" ? mission.coins : 0,
    reason: teamConfirms
      ? { ro: "Am găsit postarea. Echipa confirmă și primești XP.", en: "We found the post. The team confirms, then you get XP." }
      : { ro: "Am găsit postarea pe contul oficial. Misiune verificată automat.", en: "We found the post on the official account. Mission verified automatically." },
  };
}

export type LinkInfo = {
  platform: "tiktok" | "youtube" | "instagram" | "facebook";
  kind: "video" | "comment" | "post";
  url: string;
  author: string;
  title: string;
  text: string;
  published: string;
  /** Details read from the platform itself (YouTube API), not only from the link. */
  fromPlatform: boolean;
};
export type LinkResult = ValidationResult & { link?: LinkInfo | null };

/** Proof by link: the backend checks the link on the platform where it can (see backend/app/links.py). */
export type SongCheck = { found: boolean; title: string; artist: string; year: string };

/** Is this a real song by this artist? (backend looks it up in the public iTunes catalogue). null = can't check now. */
export async function songCheck(artist: string, title: string): Promise<SongCheck | null> {
  if (USE_MOCK) return null;
  try {
    const q = new URLSearchParams({ artist, title });
    const res = await fetch(`${API_URL}/api/song/check?${q}`);
    return res.ok ? ((await res.json()) as SongCheck) : null;
  } catch {
    return null;
  }
}

export async function checkLink(input: { mission: Mission; url: string; handles: Record<string, string>; imageDataUrl?: string }): Promise<LinkResult> {
  const { mission, url, handles, imageDataUrl } = input;
  if (!USE_MOCK) {
    try {
      return await post<LinkResult>("/api/link/check", {
        missionId: mission.id, missionType: mission.type, url, handles, imageDataUrl, song: mission.song ?? "",
        mission: {
          title: releaseOf(mission), description: mission.description.en, artist: artistOf(mission),
          xp: mission.xp, coins: mission.coins, multiplier: mission.multiplier,
        },
      });
    } catch (e) {
      console.warn("POST /api/link/check unavailable, using demo rules:", e);
    }
  }
  await wait(900);
  const known = /(tiktok\.com|youtube\.com|youtu\.be|instagram\.com|facebook\.com|fb\.watch)/i.test(url);
  return known
    ? { status: "pending", xpAwarded: 0, coinsAwarded: 0, checks: OK_CHECKS,
        reason: { ro: "Am primit linkul. Echipa îl confirmă.", en: "Link received. The team confirms it." } }
    : { status: "rejected", xpAwarded: 0, coinsAwarded: 0, checks: { ...OK_CHECKS, relevant: false },
        reason: { ro: "Linkul nu e de pe TikTok, YouTube, Instagram sau Facebook.", en: "The link isn't from TikTok, YouTube, Instagram or Facebook." } };
}

// ---------- TikTok (backend/app/tiktok.py) ----------

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

export type TikTokVideo = { id: string; caption: string; cover: string; url: string; created: number };
export type TikTokResult = ValidationResult & { found: boolean; video?: TikTokVideo | null; scanned: number; account: string };

/** Fans and their points from the database (Supabase table leaderboard_fans). */
export type LeaderboardFan = { id: string; name: string; xp: number; coins: number };
export const fetchLeaderboard = () =>
  USE_MOCK ? Promise.reject(new Error("mock")) : getJson<{ source: string; fans: LeaderboardFan[] }>("/api/leaderboard");

export const tiktokStatus = () =>
  USE_MOCK ? Promise.resolve({ configured: false, redirectUri: null }) : getJson<{ configured: boolean; redirectUri: string | null }>("/api/tiktok/status");
export const tiktokLoginUrl = () => getJson<{ url: string }>("/api/tiktok/login");
export const tiktokExchange = (code: string, state: string) =>
  post<{ session: string; displayName: string; avatar: string }>("/api/tiktok/exchange", { code, state });

/** Finds the fan's new video for this mission among their latest TikTok videos; the AI checks it. */
export const tiktokVerify = (session: string, mission: Mission) =>
  post<TikTokResult>("/api/tiktok/verify", {
    session, missionId: mission.id, missionType: mission.type, song: mission.song ?? "",
    mission: {
      title: releaseOf(mission), description: mission.description.en, artist: artistOf(mission),
      xp: mission.xp, coins: mission.coins, multiplier: mission.multiplier,
    },
  });

export async function reviewSubmission(submissionId: string, decision: "approved" | "rejected") {
  if (!USE_MOCK) {
    try {
      return await post<{ ok: boolean }>("/api/admin/review", { submissionId, decision });
    } catch (e) {
      console.warn("POST /api/admin/review unavailable, using demo rules:", e);
    }
  }
  await wait(300);
  return { ok: true };
}

// ---------- Mock rules: same decision logic the backend should apply ----------

const SPAM = /(follow\s*(me|back)|f4f|link in bio|http|www\.|giveaway|abonează-te|sub4sub)/i;
const OFFENSIVE = /\b(idiot|idioat|prost|proasta|stupid|jeg|hate)\b/i;
const VALID_TICKETS = ["GR-2026-DEMO", "GR-2026-0001", "GR-2026-0002"];

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function similarity(a: string, b: string) {
  const A = new Set(words(a));
  const B = new Set(words(b));
  if (!A.size || !B.size) return 0;
  let common = 0;
  A.forEach((w) => B.has(w) && common++);
  return common / Math.max(A.size, B.size);
}

function mockValidate(input: ValidateInput): ValidationResult {
  const { mission } = input;
  const xp = mission.xp * mission.multiplier;
  const coins = mission.coins;

  if (mission.type === "comment") {
    const text = (input.text ?? "").trim();
    const spam = SPAM.test(text);
    const offensive = OFFENSIVE.test(text);
    const duplicate = input.previousTexts.some((t) => similarity(t, text) > 0.8);
    const wc = words(text).length;
    // "specific" = positive: the mission is to promote the song, so simple praise counts, dislike doesn't.
    const specific = !/\b(nu[- ]?mi place|nu imi place|urat|urât|plictisitoar|nasol|groaznic|boring|don't like|bad)\b/i.test(text);
    const relevant = wc >= 2;
    const checks = { relevant, specific, spam, offensive, duplicate };

    if (spam || offensive || duplicate) {
      return {
        status: "rejected", xpAwarded: 0, coinsAwarded: 0, checks,
        reason: spam
          ? { ro: "Arată ca spam. Spune ceva despre piesă.", en: "Looks like spam. Say something about the track." }
          : offensive
            ? { ro: "Limbaj ofensator. Critica e ok, jignirile nu.", en: "Offensive language. Criticism is fine, insults aren't." }
            : { ro: "Ai mai trimis un comentariu aproape identic.", en: "You already sent an almost identical comment." },
      };
    }
    if (!relevant || !specific) {
      return {
        status: "rejected", xpAwarded: 0, coinsAwarded: 0, checks,
        reason: relevant
          ? { ro: "Misiunea e să promovezi piesa, așa că punctele se dau doar pe comentarii care o susțin.", en: "The mission is to promote the song, so only supportive comments earn points." }
          : { ro: "Spune ceva despre piesă sau despre artist.", en: "Say something about the song or the artist." },
      };
    }
    return {
      status: "approved", xpAwarded: xp, coinsAwarded: coins, checks,
      reason: { ro: "Feedback concret și relevant despre piesă.", en: "Specific, relevant feedback about the track." },
    };
  }

  if (mission.type === "ticket") {
    const code = (input.code ?? "").trim().toUpperCase();
    const ok = VALID_TICKETS.includes(code);
    return {
      status: ok ? "approved" : "rejected",
      xpAwarded: ok ? xp : 0,
      coinsAwarded: ok ? coins : 0,
      checks: { ...OK_CHECKS, relevant: ok },
      reason: ok
        ? { ro: "Bilet valid. Ne vedem la concert!", en: "Valid ticket. See you at the show!" }
        : { ro: "Codul nu există sau a fost deja folosit.", en: "This code doesn't exist or was already used." },
    };
  }

  // Screenshots and photos: the AI can read them, but can't prove the post is real.
  return {
    status: "pending", xpAwarded: 0, coinsAwarded: 0, checks: OK_CHECKS,
    reason: {
      ro: "AI-ul a recunoscut lansarea în imagine. Publicarea o confirmă echipa Global Records.",
      en: "The AI recognised the release in the image. The Global Records team confirms it was posted.",
    },
  };
}

/** One row of the backend "artists" table (GET /artists, Supabase). */
type ArtistRow = {
  id: string;
  name: string;
  genre: string | null;
  bio: string | null;
  image_url: string | null;
  is_emerging: boolean;
};

/** Artists from the backend, or null in mock mode / when it can't be reached (the UI then keeps the demo list). */
export async function fetchArtists(): Promise<Artist[] | null> {
  if (USE_MOCK) return null;
  try {
    const res = await fetch(`${API_URL}/artists`);
    if (!res.ok) return null;
    const rows = (await res.json()) as ArtistRow[];
    if (!Array.isArray(rows) || rows.length === 0) return null;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      genre: r.genre ?? "",
      emerging: r.is_emerging,
      imageUrl: r.image_url ?? undefined,
      bio: { ro: r.bio ?? "", en: r.bio ?? "" },
    }));
  } catch {
    return null;
  }
}
