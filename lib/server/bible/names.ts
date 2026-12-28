import "server-only";

import { canon } from "@/data/bible/canon";
import { bundledTranslations, type BundledId } from "@/data/bible/translations";
import { ALIASES } from "@/lib/reference";
import { booksInOrder, localNames } from "./store";

/* ──────────────────────────────────────────────────────────────────
   Book names in every language we hold a Bible in, for reading
   references: "Jn", "1 Cor", "Yohana", "约翰福音", "От Иоанна".
────────────────────────────────────────────────────────────────── */

/** The usual short names in English, in the order of the books. */
const SHORT: string[] = (
  "ge gn gen|ex exo exod|le lv lev|nu nm nb num|de dt deu deut|jos josh|jdg jg jgs judg|ru rth rut|1sa 1sm 1sam|2sa 2sm 2sam|" +
  "1ki 1kgs 1kin 1kg|2ki 2kgs 2kin 2kg|1ch 1chr 1chron|2ch 2chr 2chron|ezr|ne neh|est esth es|jb|ps psa psm pss psalm|pr prv pro prov|" +
  "ec ecc eccl eccles qoh|so sos sng song canticles songofsolomon|is isa|je jr jer|la lam|eze ezk ezek|da dn dan|ho hos|jl joe|am amo|" +
  "ob oba obad|jon jnh|mi mic|na nah nam|hab hb|zep zeph zp|hag hg|zec zech zc|mal ml|mt mat matt|mk mr mrk mar|lk lu luk|jn jhn joh|" +
  "ac act|ro rm rom|1co 1cor|2co 2cor|ga gal|eph|php phil pp|col|1th 1thess 1thes|2th 2thess 2thes|1ti 1tim 1tm|2ti 2tim 2tm|tit|" +
  "phm philem phlm|heb|jas jm jam|1pe 1pet 1pt|2pe 2pet 2pt|1jn 1jo 1joh 1jhn|2jn 2jo 2joh 2jhn|3jn 3jo 3joh 3jhn|jud jde|re rv rev apocalypse"
).split("|");

/** One form for a name however it is typed: no marks, no stops, numbers in front. */
export function foldName(s: string): string {
  let n = s
    .normalize("NFKD")
    // The decimal digits in these Indic blocks start at hexadecimal 6.
    .replace(/[०-९০-৯੦-੯୦-୯௦-௯౦-౯]/gu, (d) => String((d.charCodeAt(0) & 15) - 6))
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/(?<=[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}])\p{M}+/gu, "")
    .toLowerCase()
    .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/ɔ/g, "o").replace(/ɛ/g, "e").replace(/đ|ɖ|ɗ/g, "d").replace(/ß/g, "ss").replace(/ё/g, "е")
    .replace(/[’‘ʼ'`´.,]/g, "")
    .replace(/[-–—_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  n = n.replace(/^(\d) ?(?:st|nd|rd|я|е|й|th) /, "$1 ");
  const roman = /^(iii|ii|i) (.+)$/.exec(n);
  if (roman) n = `${roman[1].length} ${roman[2]}`;
  const after = /^(.+) (iv|iii|ii|i|[1-4])$/.exec(n);
  if (after) n = `${{ i: 1, ii: 2, iii: 3, iv: 4 }[after[2]] ?? after[2]} ${after[1]}`;
  const word = /^(first|second|third) (.+)$/.exec(n);
  if (word) n = `${{ first: 1, second: 2, third: 3 }[word[1]]} ${word[2]}`;
  return n.replace(/ /g, "");
}

/** Little words that stand before a name in some languages. */
const BEFORE = /^(?:от|к|ad|san|sao|são|s|santo|santa|mga taga|mga|na|o|ku|kwa|book of|the book of|gospel of|the gospel of|epistle to the|letter to the)\s+/i;

const english = new Map<string, string>();
canon.forEach((b) => {
  for (const n of [b.id, b.name, b.abbrev]) english.set(foldName(n), b.id);
});
booksInOrder.forEach((b, i) => SHORT[i].split(" ").forEach((n) => { if (!english.has(n)) english.set(n, b.id); }));
for (const [n, id] of Object.entries(ALIASES)) if (/^[\x20-\x7e]+$/.test(n) && ["psalm", "ps", "song", "song of solomon"].includes(n)) english.set(foldName(n), id);

const local = new Map<BundledId, Map<string, string>>();
const anywhere = new Map<string, string>();
for (const id of bundledTranslations) {
  const names = localNames[id];
  if (!names) continue;
  const map = new Map<string, string>();
  names.forEach((n, i) => {
    const book = booksInOrder[i].id;
    const num = /^((?:[1-3]|I{1,3})[.\-]?\p{L}{0,2}\s+)(.+)$/u.exec(n);
    const bare = num ? num[1] + num[2].replace(BEFORE, "") : n.replace(BEFORE, "");
    for (const form of [n, bare]) if (foldName(form) && !map.has(foldName(form))) map.set(foldName(form), book);
  });
  local.set(id, map);
  for (const [n, book] of map) if (!anywhere.has(n)) anywhere.set(n, book);
}
for (const [n, id] of Object.entries(ALIASES)) if (!n.includes("_") && !anywhere.has(foldName(n))) anywhere.set(foldName(n), id);
// how people say one psalm, and the short names most used, where the printed list has neither
const SAID: [BundledId[], string, string][] = [
  [["SYNODAL"], "psalms", "псалом|псалмы|пс"], [["SYNODAL"], "john", "ин"], [["SYNODAL"], "matthew", "мф"], [["SYNODAL"], "mark", "мк"],
  [["SYNODAL"], "luke", "лк"], [["SYNODAL"], "romans", "рим"], [["SYNODAL"], "genesis", "быт"], [["SYNODAL"], "acts", "деян"],
  [["VULGATE"], "psalms", "psalmus|psalmum"], [["ALMEIDA", "NBV"], "psalms", "salmo|salmos"], [["LSG"], "psalms", "psaume"],
  [["LUT1912"], "psalms", "psalm"], [["RVR1909", "VBL"], "psalms", "salmo"], [["SVD"], "psalms", "المزمور|مزمور"], [["PCB"], "psalms", "مزمور"],
  [["CUV"], "psalms", "诗"], [["CUVT"], "psalms", "詩"], [["ADB1905"], "psalms", "awit|salmo"], [["MG1865"], "psalms", "salamo"],
  [["HCV"], "psalms", "भजन|भजन संहिता"],
];
for (const [ids, book, words] of SAID) for (const w of words.split("|")) {
  const f = foldName(w);
  for (const id of ids) if (!local.get(id)!.has(f)) local.get(id)!.set(f, book);
  if (!anywhere.has(f)) anywhere.set(f, book);
}

export type NameHit = { book: string; how: "english" | "own" | "other" };

/** The book a name means, looking first in English, then in the Bible being read, then in every other. */
export function findBook(name: string, version?: BundledId, exact = false): NameHit | null {
  const f = foldName(name);
  if (!f) return null;
  const own = version && local.get(version);
  const en = english.get(f);
  if (en) return { book: en, how: "english" };
  const mine = own?.get(f);
  if (mine) return { book: mine, how: "own" };
  const any = anywhere.get(f);
  if (any) return { book: any, how: "other" };
  // "São João", "Santo Marcos"
  const bare = name.trim().replace(BEFORE, "");
  if (bare && bare !== name.trim()) return findBook(bare, version, exact);
  if (exact) return null;
  // the start of one name and no other: "Philipp", "Offenb", "Apoc"
  const least = /[\p{Script=Han}]/u.test(f) ? 2 : 3;
  if ([...f].length < least) return null;
  for (const [map, how] of [[english, "english"], [own, "own"], [anywhere, "other"]] as const) {
    if (!map) continue;
    const books = new Set<string>();
    for (const [n, id] of map) if (n.startsWith(f)) books.add(id);
    if (books.size === 1) return { book: [...books][0], how };
  }
  return null;
}

/** The Bibles whose own list of books has this name. */
export function biblesNaming(name: string): BundledId[] {
  const f = foldName(name);
  return [...local].filter(([, map]) => map.has(f)).map(([id]) => id);
}

/** For the tests: a name that two Bibles use for different books. */
export function clashes(): string[] {
  const seen = new Map<string, Map<string, string>>();
  for (const [id, map] of local) for (const [n, b] of map) { const m = seen.get(n) ?? new Map(); m.set(b, `${m.get(b) ?? ""} ${id}`); seen.set(n, m); }
  return [...seen].filter(([, m]) => m.size > 1).map(([n, m]) => `${n}: ${[...m].map(([b, i]) => `${b} (${i.trim()})`).join(", ")}`);
}
