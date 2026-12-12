// Fan accounts and linked social profiles.
// Demo: accounts live only in this browser (localStorage) and must use fictional data (rules art. 9.5).
// In production this moves to Supabase Auth + the profiles table.

import type { MissionType, Text } from "./types";

export type Platform = "tiktok" | "instagram" | "facebook" | "youtube";

export const PLATFORMS: { id: Platform; label: string; prefix: string }[] = [
  { id: "tiktok", label: "TikTok", prefix: "tiktok.com/@" },
  { id: "instagram", label: "Instagram", prefix: "instagram.com/" },
  { id: "facebook", label: "Facebook", prefix: "facebook.com/" },
  { id: "youtube", label: "YouTube", prefix: "youtube.com/@" },
];

export type SocialAccount = { handle: string; isPublic: boolean };
export type Socials = Partial<Record<Platform, SocialAccount>>;

export type Account = {
  username: string;
  email: string;
  passHash: string;
  socials: Socials;
  createdAt: string;
};

/**
 * Where a mission's proof can be checked. A mission needs at least one PUBLIC account on one of
 * these platforms: posts on private profiles can't be seen, so they can't be verified.
 * Empty list = no social account needed (the ticket code is typed here).
 * Comment: the proof is a link to the fan's YouTube comment, read through the YouTube API.
 */
export const MISSION_PLATFORMS: Record<MissionType, Platform[]> = {
  comment: ["youtube"],
  ticket: [],
  repost: ["instagram", "tiktok", "facebook"],
  sound: ["tiktok", "instagram", "youtube"],
  follow: ["instagram", "tiktok", "facebook", "youtube"],
  photo: ["instagram", "facebook", "tiktok"],
};

export type Access =
  | { ok: true }
  | { ok: false; why: "login" | "missing" | "private"; platforms: Platform[] };

export function missionAccess(type: MissionType, account: Account | null | undefined): Access {
  const platforms = MISSION_PLATFORMS[type];
  if (platforms.length === 0) return { ok: true };
  if (!account) return { ok: false, why: "login", platforms };
  const linked = platforms.filter((p) => account.socials[p]?.handle);
  if (linked.length === 0) return { ok: false, why: "missing", platforms };
  // Name only the profiles the fan actually linked (all private here).
  if (!linked.some((p) => account.socials[p]?.isPublic)) return { ok: false, why: "private", platforms: linked };
  return { ok: true };
}

export const platformNames = (ps: Platform[]) =>
  ps.map((p) => PLATFORMS.find((x) => x.id === p)!.label).join(" / ");

export function accessMessage(a: Exclude<Access, { ok: true }>): Text {
  const names = platformNames(a.platforms);
  if (a.why === "login") {
    return {
      ro: `Intră în cont și leagă un profil public de ${names} ca să faci misiunea.`,
      en: `Log in and link a public ${names} profile to do this mission.`,
    };
  }
  if (a.why === "missing") {
    return {
      ro: `Adaugă în cont un profil public de ${names}. Altfel nu putem verifica dovada.`,
      en: `Add a public ${names} profile to your account. Otherwise we can't verify the proof.`,
    };
  }
  return {
    ro: a.platforms.length > 1
      ? `Profilurile tale de ${names} sunt private, așa că nu putem vedea postarea. Fă unul public sau adaugă alt cont.`
      : `Profilul tău de ${names} e privat, așa că nu putem vedea postarea. Fă-l public sau adaugă alt cont.`,
    en: a.platforms.length > 1
      ? `Your ${names} profiles are private, so we can't see the post. Make one public or add another account.`
      : `Your ${names} profile is private, so we can't see the post. Make it public or add another account.`,
  };
}

/** Accepts "@name", "name" or a full profile URL and returns the bare handle. */
export function cleanHandle(raw: string): string {
  let h = raw.trim();
  h = h.replace(/^https?:\/\/(www\.)?[^/]+\//i, "").replace(/^@/, "").replace(/[/?#].*$/, "");
  return h.replace(/^@/, "");
}

export const validHandle = (h: string) => /^[A-Za-z0-9._-]{2,30}$/.test(h);
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());

/** SHA-256 where available (HTTPS / localhost); simple fallback on plain-HTTP LAN demos. Demo only. */
export async function hashPassword(pass: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fanstage:${pass}`));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 0x811c9dc5;
  for (const ch of `fanstage:${pass}`) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `fnv-${h.toString(16)}`;
}
