// Sponsored missions: a brand pays for the campaign, so the AI's verdict is never the last word.
// After the AI checks the video, we check the caption for the brand's hashtag and an ad label
// (paid content must be clearly marked as advertising); what passes goes to the team, never straight to points.

import type { Mission, Text, ValidationResult } from "./types";

/** Labels that mark a post as paid content. */
export const AD_LABELS = ["#ad", "#publicitate", "#reclama", "#reclamă", "#sponsorizat", "#paidpartnership"];

const tags = (text: string) => new Set((text.toLowerCase().match(/#[\p{L}\p{N}_]+/gu) ?? []));

export function sponsorChecks(m: Mission, caption?: string) {
  if (!m.sponsor || caption === undefined) return { brand: undefined, disclosure: undefined };
  const t = tags(caption);
  return { brand: t.has(m.sponsor.hashtag.toLowerCase()), disclosure: AD_LABELS.some((l) => t.has(l)) };
}

/**
 * The AI's result for a sponsored mission, with the hashtag checks added.
 * caption: the post's text when we have it (TikTok, link); undefined for a screenshot (the team reads it).
 */
export function sponsorGate(m: Mission, r: ValidationResult, caption?: string): ValidationResult {
  if (!m.sponsor) return r;
  const { brand, disclosure } = sponsorChecks(m, caption);
  const checks = { ...r.checks, brand, disclosure };
  if (r.status === "rejected") return { ...r, checks };
  const missing = [brand === false && m.sponsor.hashtag, disclosure === false && "#ad / #publicitate"].filter(Boolean).join(" + ");
  if (missing) {
    return {
      ...r, checks, status: "rejected", xpAwarded: 0, coinsAwarded: 0,
      reason: {
        ro: `Clipul e bun, dar în descriere lipsește ${missing}. Adaugă-l pe TikTok și verifică din nou.`,
        en: `The video is fine, but the caption is missing ${missing}. Add it on TikTok and check again.`,
      },
    };
  }
  const reason: Text = caption === undefined
    ? { ro: "AI-ul a verificat dovada. Fiind o misiune sponsorizată, echipa verifică hashtag-ul și marcajul de reclamă înainte să primești FanCoins.",
        en: "The AI checked your proof. As this is a sponsored mission, the team checks the hashtag and ad label before you get FanCoins." }
    : { ro: "AI-ul a aprobat clipul, hashtag-ul brandului și marcajul de reclamă. Fiind o misiune sponsorizată, echipa confirmă înainte să primești FanCoins.",
        en: "The AI approved the video, the brand hashtag and the ad label. As this is a sponsored mission, the team confirms before you get FanCoins." };
  return { ...r, checks, status: "pending", xpAwarded: 0, coinsAwarded: 0, reason };
}

/** FAN/STAGE Pass: +50% FanCoins on missions. XP (the ranking) stays equal for everyone. */
export const PASS = { priceLei: 19, coinBonus: 0.5 };
export const withPass = (coins: number, pass: boolean) => (pass ? Math.round(coins * (1 + PASS.coinBonus)) : coins);
