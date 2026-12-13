"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MISSIONS, MYSTERY, GUESS_XP, artistById, GR_ARTISTS } from "./mock";
import { mysteryFor } from "./mystery";
import { weekIndex } from "./games";
import { seasonInfo } from "./season";
import { translate, pick, type DictKey } from "./i18n";
import { setSoundEnabled } from "./sfx";
import { hashPassword, type Account, type Socials } from "./social";
import type { OfficialEvent } from "./official";
import type { Artist, Guess, Lang, Mission, MysteryWeek, Submission, Text } from "./types";

export type Role = "fan" | "admin";

type State = {
  lang: Lang;
  role: Role;
  soundOn: boolean;
  xp: number;
  coins: number;
  demoDay: number | null; // 1..7 override for the demo, null = real weekday
  /** 1..4 week of the season, for the demo; null = the real week. */
  demoWeek: number | null;
  guess: Guess | null;
  gamesPlayed: Record<string, string>; // "<game>-<week>" -> date played
  submissions: Submission[];
  purchases: string[];
  wins: number; // wins this year, 0..2
  reward1?: string;
  reward2?: string;
  collab?: [string, string];
  sessionArtist?: string;
  /** Win-2 reward: the fan's own song sent to the label's A&R team for feedback. */
  demoTrack?: { title: string; link: string; note: string; sentAt: string };
  extraMissions: Mission[];
  /** Mystery artist set by the team for one season (id "S<season>"); other seasons use mysteryFor(season). */
  mystery: MysteryWeek;
  /**
   * Artist of the month: the only artist whose missions give double XP, and only once announced.
   * Before that the fans see a teaser with the announcement date.
   */
  monthArtist: { artistId: string; announced: boolean; announceOn: string };
  /** Logged-in fan (demo: kept in this browser only). */
  account: Account | null;
  /** Accounts registered on this device, so the demo can log out and back in. */
  accounts: Account[];
  /** Simulated posts the demo fan "made" on the platforms (see official.ts). */
  simFeed: OfficialEvent[];
  /** Official-account events already used as proof, so one post counts once. */
  usedEvents: string[];
  /** TikTok connected through Login Kit: the token stays on the server, this is only its session id. */
  tiktok: { session: string; name: string; avatar: string } | null;
  /** FAN/STAGE Pass (simulated subscription, no real payment in the demo): date it was turned on. */
  pass: { since: string } | null;
};

const INITIAL: State = {
  lang: "ro",
  role: "fan",
  soundOn: false,
  xp: 2250,
  coins: 900,
  demoDay: null,
  demoWeek: null,
  guess: null,
  gamesPlayed: {},
  submissions: [],
  purchases: [],
  wins: 0,
  extraMissions: [],
  mystery: MYSTERY,
  monthArtist: { artistId: "the-motans", announced: false, announceOn: "2026-12-15" },
  account: null,
  accounts: [],
  simFeed: [],
  usedEvents: [],
  tiktok: null,
  pass: null,
};

export const ME = { id: "me", name: "tu.fanstage" };
const KEY = "fanstage-state-v1";

const today = () => new Date().toISOString().slice(0, 10);
/** 1 = Monday ... 7 = Sunday */
const realWeekday = () => ((new Date().getDay() + 6) % 7) + 1;

export type Award = { xp: number; coins: number; id: number };

function useStoreValue() {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const [award, setAward] = useState<Award | null>(null);
  // Discover shows the Global Records roster (globalrecords.com/our-artists), not the database rows.
  const artists: Artist[] = GR_ARTISTS;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Hydrate from localStorage after mount, so server and client render the same first frame.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
    } catch {
      /* corrupted storage: start fresh */
    }
    setReady(true);
    // Keep several open tabs (fan + admin side by side in the demo) in sync.
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) setState({ ...INITIAL, ...JSON.parse(e.newValue) });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(state));
    document.documentElement.lang = state.lang;
    setSoundEnabled(state.soundOn);
  }, [state, ready]);

  const patch = useCallback((p: Partial<State> | ((s: State) => Partial<State>)) => {
    setState((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));
  }, []);

  const give = useCallback((xp: number, coins: number) => {
    if (!xp && !coins) return;
    setState((s) => ({ ...s, xp: s.xp + xp, coins: s.coins + coins }));
    setAward({ xp, coins, id: Date.now() });
  }, []);

  const lang = state.lang;
  const t = useCallback((k: DictKey) => translate(lang, k), [lang]);
  const p = useCallback((x: Text) => pick(lang, x), [lang]);

  const day = state.demoDay ?? realWeekday();
  // The season lasts 4 weeks: 1 the artist of the month is secret, 2 daily hints (guess it on Discover),
  // 3-4 announced: a parallel set of missions for that artist gives double XP. Then the monthly winner.
  const season = seasonInfo();
  const seasonWeek = state.demoWeek && state.demoWeek >= 1 && state.demoWeek <= 4 ? state.demoWeek : season.week;
  const week = weekIndex() - (season.week - 1) + (seasonWeek - 1); // calendar week, for the Play games
  const mystery = useMemo(
    () => (state.mystery.id === `S${season.number}` ? state.mystery : mysteryFor(season.number)),
    [state.mystery, season.number],
  );
  const aom = useMemo(() => {
    const start = new Date();
    start.setDate(start.getDate() - (season.week - 1) * 7 - ((start.getDay() + 6) % 7) + 14);
    return { artistId: mystery.answerArtistId, announced: seasonWeek >= 3, announceOn: start.toISOString().slice(0, 10) };
  }, [mystery.answerArtistId, seasonWeek, season.week]);
  const missions = useMemo(
    () => [...state.extraMissions, ...MISSIONS].map((m) => ({
      ...m,
      multiplier: (aom.announced && !!m.artistId && m.artistId === aom.artistId ? 2 : 1) as 1 | 2,
    })),
    [state.extraMissions, aom.announced, aom.artistId],
  );
  const level = Math.floor(state.xp / 1000) + 1;

  /** The general missions again, aimed at the announced artist of the month, with double XP (weeks 3-4). */
  const aomMissions = useMemo(
    () => (aom.announced ? MISSIONS.map((m) => ({ ...m, id: `aom-${m.id}`, artistId: aom.artistId, multiplier: 2 as const })) : []),
    [aom.announced, aom.artistId],
  );

  /** The mission aimed at the artist and song the fan picked. Double XP only in the artist of the month's own missions. */
  const aimMission = (m: Mission, artistId: string, song?: string): Mission => ({
    ...m, artistId, song: song?.trim() || undefined,
    multiplier: aom.announced && m.artistId === aom.artistId && artistId === aom.artistId ? 2 : 1,
  });

  /** g = "<game kind>-<week index>", so the demo week switcher can replay a weekday. */
  const playedToday = (g: string) => state.gamesPlayed[g] === today();
  const markPlayed = (g: string, xp: number) => {
    patch((s) => ({ gamesPlayed: { ...s.gamesPlayed, [g]: today() } }));
    give(xp, Math.round(xp / 4));
  };

  const submitGuess = (value: string) => {
    const answer = artistById(mystery.answerArtistId);
    const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
    const correct = !!answer && norm(answer.name) === norm(value);
    const d = Math.min(day, 6);
    const xp = correct ? GUESS_XP[d - 1] : 0;
    const guess: Guess = { weekId: mystery.id, value, day: d, correct, xp };
    patch({ guess });
    if (correct) give(xp, 50);
    return guess;
  };

  const resetDemo = () => {
    localStorage.removeItem(KEY);
    // Keep the accounts: "reset" restarts the season demo, not the sign-up.
    setState({ ...INITIAL, lang: state.lang, account: state.account, accounts: state.accounts });
  };

  /** Returns an error message key, or null on success. */
  const register = async (username: string, email: string, pass: string, socials: Socials) => {
    const e = email.trim().toLowerCase();
    if (state.accounts.some((a) => a.email === e)) return "email_taken" as const;
    if (state.accounts.some((a) => a.username.toLowerCase() === username.toLowerCase())) return "user_taken" as const;
    const acc: Account = { username, email: e, passHash: await hashPassword(pass), socials, createdAt: new Date().toISOString() };
    patch((st) => ({ account: acc, accounts: [...st.accounts, acc] }));
    return null;
  };

  const login = async (email: string, pass: string) => {
    const e = email.trim().toLowerCase();
    const h = await hashPassword(pass);
    const acc = state.accounts.find((a) => a.email === e && a.passHash === h);
    if (!acc) return "bad_login" as const;
    patch({ account: acc });
    return null;
  };

  const logout = () => patch({ account: null });

  const saveSocials = (socials: Socials) => {
    patch((st) => {
      if (!st.account) return {};
      const acc = { ...st.account, socials };
      return { account: acc, accounts: st.accounts.map((a) => (a.email === acc.email ? acc : a)) };
    });
  };

  return {
    ...state, mystery, monthArtist: aom, aomMissions, season: { ...season, week: seasonWeek, daysLeft: state.demoWeek ? 28 - (seasonWeek - 1) * 7 - (day - 1) : season.daysLeft }, week, ready, t, p, day, missions, level, award, give, patch, aimMission,
    playedToday, markPlayed, submitGuess, resetDemo, artists,
    register, login, logout, saveSocials,
  };
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreValue();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
