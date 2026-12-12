// Daily games: one game per weekday, the same game every week, with new songs/artists each week.
//
// Catalog: real Global Records artists, song and album titles with years, as listed on Wikipedia
// (en/ro artist and discography pages, read Dec 2026). Only titles and facts, never lyrics:
// lyric lines need the label's rights, so Global Records adds them (see `lyricLines` below).
// Childhood photos are not public: in production the label uploads them with the artists' consent;
// the demo uses the official photo, blurred.

import { GR_ARTISTS, artistById } from "./mock";
import type { Text } from "./types";

export type GameKind = "title" | "emoji" | "puzzle" | "album" | "childhood" | "clues" | "discog";

/** Monday..Sunday. */
export const SCHEDULE: GameKind[] = ["title", "emoji", "puzzle", "album", "childhood", "clues", "discog"];

export const GAME_INFO: Record<GameKind, { name: Text; how: Text; xp: number }> = {
  title: {
    name: { ro: "Continuă titlul", en: "Finish the title" },
    how: { ro: "Alege cuvântul care lipsește din titlul piesei.", en: "Pick the missing word of the song title." },
    xp: 30,
  },
  emoji: {
    name: { ro: "Ghicește piesa după emoji", en: "Guess the song from emoji" },
    how: { ro: "Emoji-urile descriu titlul. Care piesă e?", en: "The emoji describe the title. Which song is it?" },
    xp: 30,
  },
  puzzle: {
    name: { ro: "Puzzle cu artistul", en: "Artist puzzle" },
    how: { ro: "Refă poza, apoi spune cine e.", en: "Rebuild the photo, then say who it is." },
    xp: 40,
  },
  album: {
    name: { ro: "Din ce album e piesa?", en: "Which album is it on?" },
    how: { ro: "Alege albumul pe care a apărut piesa.", en: "Pick the album the song came out on." },
    xp: 30,
  },
  childhood: {
    name: { ro: "Cine era de mic?", en: "Who was this as a kid?" },
    how: { ro: "Ghicește artistul din poza din copilărie.", en: "Guess the artist from the childhood photo." },
    xp: 40,
  },
  clues: {
    name: { ro: "Ghicește piesa după indicii", en: "Guess the song from clues" },
    how: { ro: "Artistul, anul și alte indicii. Alege piesa.", en: "Artist, year and more clues. Pick the song." },
    xp: 30,
  },
  discog: {
    name: { ro: "Ghicește artistul după albume", en: "Guess the artist from albums" },
    how: { ro: "Albumele sunt ale unui singur artist. Al cui?", en: "The albums belong to one artist. Whose?" },
    xp: 30,
  },
};

export const WEEKDAYS: Text[] = [
  { ro: "Luni", en: "Monday" }, { ro: "Marți", en: "Tuesday" }, { ro: "Miercuri", en: "Wednesday" },
  { ro: "Joi", en: "Thursday" }, { ro: "Vineri", en: "Friday" }, { ro: "Sâmbătă", en: "Saturday" },
  { ro: "Duminică", en: "Sunday" },
];

type Album = { title: string; artistId: string; year: number };
type Song = { title: string; artistId: string; year?: number; album?: string; with?: string; emoji?: string; note?: Text };

export const ALBUMS: Album[] = [
  { artistId: "inna", title: "Hot", year: 2009 },
  { artistId: "inna", title: "I Am the Club Rocker", year: 2011 },
  { artistId: "inna", title: "Party Never Ends", year: 2013 },
  { artistId: "inna", title: "Nirvana", year: 2017 },
  { artistId: "inna", title: "Yo", year: 2019 },
  { artistId: "inna", title: "Heartbreaker", year: 2020 },
  { artistId: "inna", title: "Champagne Problems", year: 2022 },
  { artistId: "inna", title: "Just Dance", year: 2023 },
  { artistId: "inna", title: "Everything or Nothing", year: 2024 },
  { artistId: "irina-rimes", title: "Despre el", year: 2017 },
  { artistId: "irina-rimes", title: "Cosmos", year: 2018 },
  { artistId: "irina-rimes", title: "Pastila", year: 2020 },
  { artistId: "irina-rimes", title: "Acasă", year: 2022 },
  { artistId: "irina-rimes", title: "Origini", year: 2024 },
  { artistId: "carlas-dreams", title: "Ngoc", year: 2016 },
  { artistId: "carlas-dreams", title: "Antiexemplu", year: 2017 },
  { artistId: "carlas-dreams", title: "Nocturn", year: 2019 },
  { artistId: "the-motans", title: "My Gorgeous Drama Queens", year: 2018 },
  { artistId: "the-motans", title: "My Rhythm & Soul", year: 2020 },
  { artistId: "alina-eremia", title: "360", year: 2017 },
  { artistId: "alina-eremia", title: "Déjà Vu", year: 2021 },
];

export const SONGS: Song[] = [
  // INNA
  { artistId: "inna", title: "Hot", year: 2008, album: "Hot", emoji: "🔥🌡️🥵" },
  { artistId: "inna", title: "Amazing", year: 2009, album: "Hot", emoji: "🤩✨😮" },
  { artistId: "inna", title: "Heaven", year: 2016, emoji: "😇☁️🕊️" },
  { artistId: "inna", title: "Gimme Gimme", year: 2017, album: "Nirvana", emoji: "🤲🤲🎁" },
  { artistId: "inna", title: "Ruleta", album: "Nirvana", emoji: "🎰🔴⚫" },
  { artistId: "inna", title: "Nirvana", album: "Nirvana", emoji: "🧘☮️✨" },
  { artistId: "inna", title: "Flashbacks", album: "Heartbreaker", emoji: "📸⚡🔙" },
  { artistId: "inna", title: "Cool Me Down", album: "Heartbreaker", with: "Gromee", emoji: "🥵🧊🌬️" },
  { artistId: "inna", title: "Papa", album: "Heartbreaker", with: "Sickotoy, Elvana Gjata", emoji: "👨‍👧❤️🎶" },
  { artistId: "inna", title: "Up", year: 2021, with: "Sean Paul", emoji: "⬆️🚀☝️" },
  { artistId: "inna", title: "Iguana", album: "Yo", emoji: "🦎🌴☀️" },
  // Irina Rimes
  { artistId: "irina-rimes", title: "Visele", year: 2016, album: "Despre el", emoji: "💭🌙😴",
    note: { ro: "Primul ei single, nr. 1 în Airplay 100", en: "Her debut single, no. 1 on Airplay 100" } },
  { artistId: "irina-rimes", title: "Bolnavi amândoi", album: "Despre el", emoji: "🤒🤒💔" },
  { artistId: "irina-rimes", title: "Iubirea noastră mută", year: 2016, album: "Despre el", emoji: "❤️🤐🤫" },
  { artistId: "irina-rimes", title: "Beau", year: 2018, album: "Cosmos", emoji: "🍷🥂🌃" },
  { artistId: "irina-rimes", title: "Dans", year: 2019, album: "Cosmos", emoji: "💃🕺🎶" },
  { artistId: "irina-rimes", title: "Acasă", year: 2022, album: "Acasă", emoji: "🏠❤️🔑" },
  { artistId: "irina-rimes", title: "Cel mai bun DJ", year: 2018, with: "The Motans", emoji: "🥇🎧🎚️" },
  { artistId: "irina-rimes", title: "Your Love", year: 2020, with: "Cris Cab", emoji: "🫵❤️🎵" },
  // The Motans
  { artistId: "the-motans", title: "August", album: "My Gorgeous Drama Queens", emoji: "☀️📅🏖️" },
  { artistId: "the-motans", title: "Nota de plată", year: 2017, album: "My Gorgeous Drama Queens", with: "INNA", emoji: "🧾💸🍽️" },
  { artistId: "the-motans", title: "Versus", album: "My Gorgeous Drama Queens", emoji: "🆚🥊⚔️" },
  { artistId: "the-motans", title: "Drama Queen", album: "My Gorgeous Drama Queens", emoji: "🎭👑😭" },
  { artistId: "the-motans", title: "Friend Zone", album: "My Gorgeous Drama Queens", emoji: "🤝🚫💘" },
  { artistId: "the-motans", title: "Weekend", year: 2017, album: "My Gorgeous Drama Queens", with: "Delia", emoji: "🎉📅🛋️" },
  { artistId: "the-motans", title: "Poem", year: 2019, album: "My Rhythm & Soul", with: "Irina Rimes", emoji: "📜✍️❤️" },
  { artistId: "the-motans", title: "Saint Loneliness", album: "My Rhythm & Soul", emoji: "😇🧍🌧️" },
  { artistId: "the-motans", title: "Pentru că", year: 2018, with: "INNA", emoji: "❓➡️❤️" },
  { artistId: "the-motans", title: "Insula", year: 2020, with: "EMAA", emoji: "🏝️🌊🥥" },
  { artistId: "the-motans", title: "Tare", year: 2022, with: "INNA", emoji: "💪🔊🔥" },
  // Carla's Dreams
  { artistId: "carlas-dreams", title: "P.O.H.U.I.", year: 2013, with: "INNA", emoji: "🤷‍♂️😎🎤" },
  { artistId: "carlas-dreams", title: "Cum ne noi", year: 2015, album: "Ngoc", with: "Delia", emoji: "🤔👫❓",
    note: { ro: "Nr. 1 în Airplay 100", en: "No. 1 on Airplay 100" } },
  { artistId: "carlas-dreams", title: "Te rog", album: "Ngoc", emoji: "🙏🥺💌" },
  { artistId: "carlas-dreams", title: "Sub pielea mea", year: 2016, album: "Ngoc", emoji: "🫀🖤🔒" },
  { artistId: "carlas-dreams", title: "Acele", album: "Antiexemplu", emoji: "🪡🪡💉" },
  { artistId: "carlas-dreams", title: "Imperfect", album: "Antiexemplu", emoji: "❌💯🙃" },
  { artistId: "carlas-dreams", title: "Până la sânge", year: 2017, emoji: "🩸🔪💔" },
  { artistId: "carlas-dreams", title: "Luna", year: 2018, emoji: "🌙🌕✨" },
  { artistId: "carlas-dreams", title: "N-aud", year: 2021, with: "EMAA", emoji: "🙉🔇👂" },
];

/**
 * Official lyric lines for "Finish the line", added by Global Records (it holds the rights).
 * While empty, Monday's game uses song titles instead of lyrics.
 */
export const lyricLines: { artistId: string; song: string; line: string; answer: string; options: string[] }[] = [];

// ---------- weeks and seeded picks ----------

const WEEK_ZERO = Date.UTC(2026, 0, 5); // a Monday

/** Weeks since 5 Jan 2026 (Monday-based). */
export function weekIndex(now = new Date()): number {
  const d = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((d - WEEK_ZERO) / (7 * 86_400_000));
}

/** ISO-like week number of the year, for display. */
export function weekLabel(index: number): number {
  return ((index % 52) + 52) % 52 + 2;
}

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The answer plus up to 3 distinct distractors, shuffled. */
function options(answer: string, pool: string[], rand: () => number) {
  const others = shuffle([...new Set(pool.filter((x) => x !== answer))], rand).slice(0, 3);
  const opts = shuffle([answer, ...others], rand);
  return { options: opts, answer: opts.indexOf(answer) };
}

const name = (id: string) => artistById(id)?.name ?? id;

export type Clue = { label: Text; value: string | Text };
export type Round =
  | { type: "text"; artist?: string; big: string; clues?: Clue[]; options: string[]; answer: number }
  | { type: "photo"; imageUrl: string; blur: boolean; options: string[]; answer: number }
  | { type: "albums"; albums: Album[]; options: string[]; answer: number };

export type DailyGame = { kind: GameKind; rounds: Round[]; puzzleImage?: string };

const ROUNDS = 3;

/** The game for a weekday (1 = Monday) of a given week: same week + day always gives the same rounds. */
export function dailyGame(day: number, week: number): DailyGame {
  const kind = SCHEDULE[day - 1];
  const rand = rng(week * 7919 + day * 104_729);
  const titles = SONGS.map((s) => s.title);
  const grNames = GR_ARTISTS.map((a) => a.name);

  switch (kind) {
    case "title": {
      const multi = SONGS.filter((s) => s.title.trim().includes(" "));
      const lastWords = multi.map((s) => s.title.split(" ").pop()!);
      const rounds = shuffle(multi, rand).slice(0, ROUNDS).map((s): Round => {
        const words = s.title.split(" ");
        const last = words.pop()!;
        return { type: "text", artist: name(s.artistId), big: `${words.join(" ")} ___`, ...options(last, lastWords, rand) };
      });
      return { kind, rounds };
    }
    case "emoji": {
      const rounds = shuffle(SONGS.filter((s) => s.emoji), rand).slice(0, ROUNDS).map((s): Round => (
        { type: "text", big: s.emoji!, ...options(s.title, titles, rand) }
      ));
      return { kind, rounds };
    }
    case "puzzle": {
      const a = shuffle(GR_ARTISTS, rand)[0];
      return {
        kind,
        puzzleImage: a.imageUrl,
        rounds: [{ type: "photo", imageUrl: a.imageUrl!, blur: false, ...options(a.name, grNames, rand) }],
      };
    }
    case "album": {
      // A title track would give the answer away.
      const rounds = shuffle(SONGS.filter((s) => s.album && s.album !== s.title), rand).slice(0, ROUNDS).map((s): Round => {
        const own = ALBUMS.filter((al) => al.artistId === s.artistId).map((al) => al.title);
        const pool = own.length >= 4 ? own : [...own, ...ALBUMS.map((al) => al.title)];
        return { type: "text", artist: name(s.artistId), big: s.title, ...options(s.album!, pool, rand) };
      });
      return { kind, rounds };
    }
    case "childhood": {
      const rounds = shuffle(GR_ARTISTS, rand).slice(0, ROUNDS).map((a): Round => (
        { type: "photo", imageUrl: a.imageUrl!, blur: true, ...options(a.name, grNames, rand) }
      ));
      return { kind, rounds };
    }
    case "clues": {
      const withFacts = SONGS.filter((s) => s.year && (s.with || s.album || s.note));
      const rounds = shuffle(withFacts, rand).slice(0, ROUNDS).map((s): Round => {
        const clues: Clue[] = [
          { label: { ro: "Artist", en: "Artist" }, value: name(s.artistId) },
          { label: { ro: "Lansare", en: "Released" }, value: String(s.year) },
        ];
        if (s.with) clues.push({ label: { ro: "Împreună cu", en: "Featuring" }, value: s.with });
        if (s.album) clues.push({ label: { ro: "Album", en: "Album" }, value: s.album });
        if (s.note) clues.push({ label: { ro: "Știai că", en: "Did you know" }, value: s.note });
        const own = SONGS.filter((x) => x.artistId === s.artistId).map((x) => x.title);
        return { type: "text", big: "?", clues, ...options(s.title, own, rand) };
      });
      return { kind, rounds };
    }
    case "discog": {
      const withAlbums = [...new Set(ALBUMS.map((a) => a.artistId))];
      const rounds = shuffle(withAlbums, rand).slice(0, ROUNDS).map((id): Round => {
        const albums = shuffle(ALBUMS.filter((a) => a.artistId === id), rand).slice(0, 3).sort((x, y) => x.year - y.year);
        const pool = [...withAlbums.map(name), ...grNames];
        return { type: "albums", albums, ...options(name(id), pool, rand) };
      });
      return { kind, rounds };
    }
  }
}

