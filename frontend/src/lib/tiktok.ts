// The fan's TikTok connection (Login Kit). The access token stays on the server; the browser keeps only
// the session id the backend gave us, plus the name to show.

export type TikTokLink = { session: string; displayName: string; avatar: string; expires: number };

const KEY = "fanstage-tiktok";
/** Where to come back to after TikTok's consent page (the mission the fan was on). */
const BACK = "fanstage-tiktok-back";

export function readTikTok(): TikTokLink | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as TikTokLink | null;
    return v && v.expires > Date.now() ? v : null;
  } catch {
    return null;
  }
}

export function saveTikTok(v: TikTokLink) {
  localStorage.setItem(KEY, JSON.stringify(v));
}

export function forgetTikTok() {
  localStorage.removeItem(KEY);
}

export function setReturnTo(path: string) {
  sessionStorage.setItem(BACK, path);
}

export function takeReturnTo(): string {
  const p = sessionStorage.getItem(BACK) ?? "/missions";
  sessionStorage.removeItem(BACK);
  return p.startsWith("/") ? p : "/missions";
}
