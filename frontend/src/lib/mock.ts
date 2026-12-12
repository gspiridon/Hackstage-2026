// Demo data. Global Records artist names are used as the hackathon rules allow (art. 9).
// Fans, comments, rising stars marked "demo", song titles and lyric lines are fictional:
// replace them with official material provided by the organiser.

import type {
  Artist, Fan, Mission, MysteryWeek, Release, RewardOption, ShopItem,
} from "./types";

export const ARTISTS: Artist[] = [
  { id: "inna", name: "INNA", genre: "Dance / Pop", emerging: false,
    bio: { ro: "Artistă Global Records.", en: "Global Records artist." } },
  { id: "antonia", name: "Antonia", genre: "Pop", emerging: false,
    bio: { ro: "Artistă Global Records.", en: "Global Records artist." } },
  { id: "carlas-dreams", name: "Carla's Dreams", genre: "Pop", emerging: false,
    bio: { ro: "Proiect Global Records.", en: "Global Records act." } },
  { id: "the-motans", name: "The Motans", genre: "Pop / Indie", emerging: false,
    bio: { ro: "Trupă Global Records.", en: "Global Records band." } },
  { id: "irina-rimes", name: "Irina Rimes", genre: "Pop", emerging: false,
    bio: { ro: "Artistă Global Records.", en: "Global Records artist." } },
  { id: "minelli", name: "Minelli", genre: "Pop / Dance", emerging: false,
    bio: { ro: "Artistă Global Records.", en: "Global Records artist." } },
  { id: "gran-error", name: "Gran Error", genre: "Electronic", emerging: false,
    bio: { ro: "Proiect Global Records.", en: "Global Records act." } },
  { id: "sickotoy", name: "SICKOTOY", genre: "Electronic / Dance", emerging: false,
    bio: { ro: "Artist Global Records.", en: "Global Records artist." } },
  // Rising stars: fictional demo artists, swap for real emerging artists from the label.
  { id: "nova", name: "NOVA", genre: "Alt Pop", emerging: true,
    bio: { ro: "Artist emergent (demo). Pop alternativ cu sintetizatoare.", en: "Emerging artist (demo). Synth-driven alt pop." } },
  { id: "luca-vant", name: "Luca Vânt", genre: "Indie", emerging: true,
    bio: { ro: "Artist emergent (demo). Chitară, voce, povești de oraș.", en: "Emerging artist (demo). Guitar, voice and city stories." } },
  { id: "mira-k", name: "MIRA K", genre: "Urban / R&B", emerging: true,
    bio: { ro: "Artistă emergentă (demo). R&B cu influențe urbane.", en: "Emerging artist (demo). R&B with urban edges." } },
  { id: "sava", name: "SAVA", genre: "Electronic", emerging: true,
    bio: { ro: "Producător emergent (demo). Club și electronic.", en: "Emerging producer (demo). Club and electronic." } },
];

export const artistById = (id: string) => ARTISTS.find((a) => a.id === id);

export const RELEASES: Release[] = [
  { id: "r1", artistId: "nova", title: "Midnight Rain (demo)", date: "2026-12-11" },
  { id: "r2", artistId: "mira-k", title: "Neon Bloc (demo)", date: "2026-12-09" },
  { id: "r3", artistId: "luca-vant", title: "Tramvaiul 41 (demo)", date: "2026-12-05" },
  { id: "r4", artistId: "sava", title: "Low Light (demo)", date: "2026-12-02" },
];

/** XP for a mission of an emerging (less known) artist. */
export const EMERGING_XP = 100;

/**
 * Reward rules: double XP only for the artist of the month; missions of other emerging artists
 * give EMERGING_XP; Global Records established artists keep the XP set on the mission.
 */
export function applyRewardRules(m: Mission, artistOfMonth: string): Mission {
  const artist = artistById(m.artistId);
  const xp = artist?.emerging ? EMERGING_XP : m.xp;
  return { ...m, xp, multiplier: m.artistId === artistOfMonth ? 2 : 1 };
}

export const MISSIONS: Mission[] = [
  { id: "m1", artistId: "nova", type: "comment", multiplier: 2, xp: 100, coins: 10,
    title: { ro: "Spune ce simți despre Midnight Rain", en: "Tell us how Midnight Rain feels" },
    description: { ro: "Ascultă noul single și lasă un feedback concret: refren, voce, instrumental. Și criticile constructive sunt valide.", en: "Listen to the new single and leave specific feedback: chorus, vocals, production. Constructive criticism counts too." } },
  { id: "m2", artistId: "mira-k", type: "repost", multiplier: 1, xp: 100, coins: 15,
    title: { ro: "Repostează lansarea Neon Bloc", en: "Repost the Neon Bloc release" },
    description: { ro: "Distribuie postarea oficială și menționează artistul. O găsim automat pe contul oficial; altfel încarci un screenshot.", en: "Share the official post and mention the artist. We find it on the official account; otherwise upload a screenshot." } },
  { id: "m3", artistId: "luca-vant", type: "sound", multiplier: 1, xp: 100, coins: 40,
    title: { ro: "Folosește Tramvaiul 41 ca sunet", en: "Use Tramvaiul 41 as a sound" },
    description: { ro: "Fă un TikTok sau Reel original pe piesă. Îl găsim automat printre clipurile tale publice, sau trimiți linkul și un screenshot.", en: "Make an original TikTok or Reel with the track. We find it among your public videos, or you send the link and a screenshot." } },
  { id: "m4", artistId: "inna", type: "ticket", multiplier: 1, xp: 200, coins: 60,
    title: { ro: "Fii la concert", en: "Be at the show" },
    description: { ro: "Introdu codul de pe biletul tău. Demo: încearcă GR-2026-DEMO.", en: "Enter the code from your ticket. Demo: try GR-2026-DEMO." } },
  { id: "m5", artistId: "the-motans", type: "photo", multiplier: 1, xp: 150, coins: 50,
    title: { ro: "Poză cu artistul", en: "Photo with the artist" },
    description: { ro: "Postează poza și menționează artistul. O găsim automat, apoi o confirmă echipa sau artistul, fără recunoaștere facială.", en: "Post the photo and mention the artist. We find it automatically, then the team or the artist confirms it, no face recognition." } },
  { id: "m6", artistId: "sava", type: "follow", multiplier: 1, xp: 100, coins: 5,
    title: { ro: "Urmărește-l pe SAVA", en: "Follow SAVA" },
    description: { ro: "Dă follow. Pe YouTube verificăm automat abonarea; pe celelalte rețele, screenshot.", en: "Follow. On YouTube we check the subscription automatically; elsewhere, a screenshot." } },
];

export const MYSTERY: MysteryWeek = {
  id: "2026-W50",
  answerArtistId: "nova",
  hints: [
    { ro: "Am lansat primul single anul ăsta.", en: "I released my first single this year." },
    { ro: "Sintetizatoarele sunt instrumentul meu preferat.", en: "Synths are my favourite instrument." },
    { ro: "Numele meu are patru litere.", en: "My name has four letters." },
    { ro: "Ultima mea piesă vorbește despre ploaie.", en: "My latest track is about rain." },
    { ro: "Numele meu înseamnă o stea care se aprinde brusc.", en: "My name means a star that suddenly flares up." },
    { ro: "Mă găsești la Rising Stars.", en: "You'll find me in Rising Stars." },
  ],
};

/** XP for a correct guess by day of week (Mon..Sat). */
export const GUESS_XP = [300, 250, 200, 150, 100, 50];

export const DEMO_FANS: Fan[] = [
  { id: "f1", name: "andreea.bpm", xp: 3120, isDemo: true },
  { id: "f2", name: "vlad_onrepeat", xp: 2780, isDemo: true },
  { id: "f3", name: "ioana.liveset", xp: 2390, isDemo: true },
  { id: "f4", name: "radu.frontrow", xp: 2100, isDemo: true },
  { id: "f5", name: "maria.encore", xp: 1840, isDemo: true },
  { id: "f6", name: "tudor.808", xp: 1500, isDemo: true },
  { id: "f7", name: "bianca.hooks", xp: 1210, isDemo: true },
  { id: "f8", name: "alex.basement", xp: 980, isDemo: true },
  { id: "f9", name: "sara.afterhours", xp: 720, isDemo: true },
];

export const SHOP: ShopItem[] = [
  { id: "s7", category: "experience", price: 2000, minLevel: 4, stock: 3, featured: true,
    title: { ro: "Apari în videoclipul unui artist", en: "Appear in an artist's music video" },
    description: {
      ro: "Un loc de figurant la filmările următorului videoclip al unui artist Global Records, în București. 3 locuri pe sezon, câte unul de fan. Cere nivelul Superfan; sub 18 ani doar cu acordul părintelui.",
      en: "A spot as an extra on the set of a Global Records artist's next music video, in Bucharest. 3 spots per season, one per fan. Needs the Superfan level; under 18 only with a parent's consent.",
    } },
  { id: "s1", category: "merch", price: 400,
    title: { ro: "Tricou FAN STAGE", en: "FAN STAGE tee" },
    description: { ro: "Ediție limitată de sezon.", en: "Limited season edition." } },
  { id: "s2", category: "merch", price: 650,
    title: { ro: "Hanorac artist la alegere", en: "Artist hoodie of your choice" },
    description: { ro: "Din colecția oficială a artistului.", en: "From the artist's official collection." } },
  { id: "s3", category: "concert", price: 300,
    title: { ro: "Reducere 20% la concert", en: "20% off a concert" },
    description: { ro: "Cod valabil la un concert Global Records.", en: "Code valid for one Global Records show." } },
  { id: "s4", category: "festival", price: 1500,
    title: { ro: "Intrare la festival", en: "Festival entry" },
    description: { ro: "Abonament general pentru o zi.", en: "One-day general access." } },
  { id: "s5", category: "food", price: 200,
    title: { ro: "Bonuri de masă la festival", en: "Festival food vouchers" },
    description: { ro: "Valoare 50 lei, la standurile partenere.", en: "Worth 50 lei at partner stands." } },
  { id: "s6", category: "merch", price: 250,
    title: { ro: "Poster semnat (demo)", en: "Signed poster (demo)" },
    description: { ro: "Poster de lansare, semnat.", en: "Release poster, signed." } },
];

export const REWARDS_WIN1: RewardOption[] = [
  { id: "w1-vip", title: { ro: "Backstage / VIP · 2 bilete", en: "Backstage / VIP · 2 tickets" },
    description: { ro: "La concertul unui artist ales de tine.", en: "At a show by an artist you choose." } },
  { id: "w1-studio", title: { ro: "O zi la studio, surpriză", en: "A surprise studio day" },
    description: { ro: "O zi aleasă la întâmplare în studiourile Global Records. Nu știi ce artiști vei întâlni.", en: "A random day at the Global Records studios. You won't know which artists you'll meet." } },
];

export const REWARDS_WIN2: RewardOption[] = [
  { id: "w2-collab", title: { ro: "Propune o colaborare", en: "Pitch a collab" },
    description: { ro: "Alegi doi artiști Global Records pe care vrei să-i auzi împreună. Decizia finală rămâne la artiști și la label.", en: "Pick two Global Records artists you want to hear together. Artists and the label make the final call." } },
  { id: "w2-session", title: { ro: "În studio cu artistul tău", en: "In the studio with your artist" },
    description: { ro: "Alegi un artist și petreci timp în studio cât înregistrează.", en: "Pick an artist and spend time in the studio while they record." } },
];

// ---------- Mini-games (fictional demo content) ----------

export const LYRIC_ROUNDS = [
  { artistId: "nova", line: { ro: "Ploaia cade peste oraș, iar eu...", en: "The rain falls on the city, and I..." },
    options: ["...dansez fără umbrelă", "...număr stelele", "...aștept tramvaiul", "...sun pe nimeni"], answer: 0 },
  { artistId: "luca-vant", line: { ro: "Pe linia 41, între două stații...", en: "On line 41, between two stops..." },
    options: ["...ți-am scris un refren", "...am pierdut cheile", "...am uitat de mine", "...plouă cu neon"], answer: 0 },
  { artistId: "mira-k", line: { ro: "Luminile din bloc se aprind pe rând...", en: "The block lights turn on one by one..." },
    options: ["...ca un beat în piept", "...ca o vară lungă", "...ca o mare liniștită", "...ca un tren de noapte"], answer: 0 },
];

export const EMOJI_ROUNDS = [
  { emojis: "🌧️🌃🎹", options: ["Midnight Rain", "Neon Bloc", "Low Light", "Tramvaiul 41"], answer: 0 },
  { emojis: "🏢💡💜", options: ["Low Light", "Neon Bloc", "Midnight Rain", "Tramvaiul 41"], answer: 1 },
  { emojis: "🚋🎸🌆", options: ["Neon Bloc", "Low Light", "Tramvaiul 41", "Midnight Rain"], answer: 2 },
];

export const GAME_XP = { lyric: 20, emoji: 20, puzzle: 30 } as const;
