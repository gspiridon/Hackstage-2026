// Mystery artist of the season (= artist of the month): a different Global Records artist every season.
// Hints run Monday-Saturday of week 2; announced in week 3.
// Hints use only facts from the official catalogue data (LATEST): release month, solo or duet,
// name length, first letter, and the title of the latest song. Nothing invented about the artists.
import { LATEST } from "./latest";
import { artistById } from "./mock";
import type { MysteryWeek } from "./types";

const MONTHS = {
  ro: ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

// Artists we have a latest song for, in a fixed order.
const POOL = Object.keys(LATEST).filter((id) => artistById(id)).sort();

/** Same season, same artist; consecutive seasons get different artists. */
export function mysteryFor(season: number): MysteryWeek {
  const n = POOL.length;
  // A fixed shuffle of the pool by a multiplier coprime with n, so the whole roster comes round before repeats.
  let k = 7;
  while (gcd(k, n) !== 1) k++;
  const id = POOL[(((season * k + 3) % n) + n) % n];
  const a = artistById(id)!;
  const t = LATEST[id];
  const [y, m] = t.date.split("-").map(Number);
  const duet = /&|,|\bfeat\b|\bx\b/i.test(t.artist);
  const letters = a.name.replace(/[^\p{L}\p{N}]/gu, "").length;
  return {
    id: `S${season}`,
    answerArtistId: id,
    hints: [
      { ro: `Cea mai nouă piesă a mea a apărut în ${MONTHS.ro[m - 1]} ${y}.`, en: `My latest song came out in ${MONTHS.en[m - 1]} ${y}.` },
      duet
        ? { ro: "Cea mai nouă piesă a mea e o colaborare.", en: "My latest song is a collaboration." }
        : { ro: "Cea mai nouă piesă a mea e solo.", en: "My latest song is a solo." },
      { ro: `Numele meu are ${letters} litere (fără spații și semne).`, en: `My name has ${letters} letters (no spaces or symbols).` },
      { ro: `Titlul celei mai noi piese începe cu „${t.title.split(/\s+/)[0]}”.`, en: `My latest song's title starts with “${t.title.split(/\s+/)[0]}”.` },
      { ro: `Numele meu începe cu „${a.name[0].toUpperCase()}”.`, en: `My name starts with “${a.name[0].toUpperCase()}”.` },
      { ro: `Cea mai nouă piesă a mea: «${t.title}».`, en: `My latest song: “${t.title}”.` },
    ],
  };
}

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}
