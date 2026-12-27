import "server-only";

import { getBook } from "@/data/bible/canon";
import type { Role } from "@/lib/figure-glass";
import { formatReference } from "@/lib/reference";
import { atPlace, bookName, readData } from "./store";

/* ──────────────────────────────────────────────────────────────────
   Everyone in the Bible: who they were born to, married and raised,
   what happened to them, and every verse that names them. Laid out by
   scripts/bible/world.mjs; credits in data/bibles/study/NOTICE.txt.
────────────────────────────────────────────────────────────────── */

export const PEOPLE_CREDIT = {
  text: "People, families and events from Theographic Bible Metadata by Robert Rouse, CC BY-SA 4.0. Names are spelled as in the Berean Standard Bible.",
  link: "https://github.com/robertrouse/theographic-bible-metadata",
};

export type Person = {
  /** address */ s: string; /** name */ n: string; /** "son of Jesse" */ l: string; g: "m" | "f"; r?: Role;
  /** verses, by place in the grid */ v: number[];
  f?: number; m?: number; w: number[]; c: number[];
  also?: string[]; /** Easton, 1897 */ d?: string; /** events */ e?: number[]; /** most often beside them */ o?: number[]; /** headings that name them */ h?: number[];
};
export type BibleEvent = { t: string; y?: number; v: number[]; p: number[]; a: number[] };
const unstep = <T extends { v: number[] }>(l: T[]) => l.map((x) => { let at = 0; return { ...x, v: x.v.map((n) => (at += n)) }; });

let kept: Promise<{ people: Person[]; at: Map<string, number>; events: BibleEvent[]; /** the Berean Bible’s headings: where each stands, and its words */ headings: [number, string][] }> | null = null;
export function world() {
  return (kept ??= (async () => {
    const [p, e, headings] = await Promise.all([readData<Person[]>("study/people"), readData<BibleEvent[]>("study/events"), readData<[number, string][]>("study/headings")]);
    const people = unstep(p);
    return { people, at: new Map(people.map((x, i) => [x.s, i])), events: unstep(e), headings };
  })().catch((err) => { kept = null; throw err; }));
}
export async function person(slug: string): Promise<Person | null> {
  const { people, at } = await world();
  const i = at.get(slug);
  return i === undefined ? null : people[i];
}
/** The line of fathers from one person back as far as the Bible names them. */
export async function lineOf(slug: string): Promise<Person[]> {
  const { people, at } = await world();
  const out: Person[] = [], seen = new Set<number>();
  for (let i = at.get(slug); i !== undefined && !seen.has(i); i = people[i].f) { seen.add(i); out.push(people[i]); }
  return out;
}

export type Mention = { book: string; name: string; verses: { n: number; chapter: number; verse: number }[] };
/** Verses gathered under the books they stand in. */
export function byBook(v: number[]): Mention[] {
  const out: Mention[] = [];
  for (const n of v) {
    const at = atPlace(n);
    if (out[out.length - 1]?.book !== at.book) out.push({ book: at.book, name: getBook(at.book)?.name ?? at.book, verses: [] });
    out[out.length - 1].verses.push({ n, chapter: at.chapter, verse: at.verse });
  }
  return out;
}
/** "1 Samuel 16:1–13", from the first run of verses. */
export function firstPassage(v: number[]): { href: string; name: string } {
  let end = 0;
  while (end + 1 < v.length && v[end + 1] - v[end] <= 2) end++;
  const a = atPlace(v[0]);
  let b = atPlace(v[end]);
  if (b.book !== a.book) b = a;
  return { href: `/bible/${a.book}/${a.chapter}#v${a.verse}`, name: formatReference(bookName("BSB", a.book), a, b) };
}

/** Fathers of a tribe or a nation: most verses with their name mean the people or the land. */
export const PEOPLES = new Set("jacob judah ephraim benjamin manasseh reuben levi gad dan naphtali zebulun asher issachar simeon moab canaan midian amalek esau heth ham sheba cush shem aram asshur elam gilead machir merari kohath gershon".split(" "));
/** Their life as the Berean Bible's headings tell it, or as the list of events does. */
export async function storyOf(p: Person): Promise<{ title: string; name: string; href: string }[]> {
  const { events, headings } = await world();
  const heads = (p.h ?? []).map((i) => ({ title: headings[i][1], at: headings[i][0] }));
  if (heads.length > 1) return heads.map(({ title, at }) => { const a = atPlace(at); return { title, name: formatReference(bookName("BSB", a.book), a), href: `/bible/${a.book}/${a.chapter}#v${a.verse}` }; });
  return (p.e ?? []).map((i) => ({ title: events[i].t, ...firstPassage(events[i].v) }));
}

/** What a book holds: its headings by chapter, the words it loves, who and where is in it. */
export async function insideBook(bookId: string) {
  const { people, headings } = await world();
  const [books, places] = await Promise.all([readData<Record<string, { w: [string, number][]; p: number[]; pn: number; a: number[]; an: number }>>("study/books"), readData<{ s: string; n: string }[]>("study/places-of")]);
  const b = books[bookId], outline: { chapter: number; scenes: { title: string; verse: number }[] }[] = [];
  for (const [n, title] of headings) {
    const at = atPlace(n);
    if (at.book !== bookId) continue;
    if (outline[outline.length - 1]?.chapter !== at.chapter) outline.push({ chapter: at.chapter, scenes: [] });
    outline[outline.length - 1].scenes.push({ title, verse: at.verse });
  }
  return { outline, words: b.w, people: b.p.map((i) => people[i]), peopleCount: b.pn, places: b.a.map((i) => places[i]), placesCount: b.an };
}
