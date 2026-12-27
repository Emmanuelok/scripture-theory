import "server-only";

import { getBook } from "@/data/bible/canon";
import { spokenParts, type Part } from "@/lib/spoken-parts";
import { booksInOrder, readData } from "./store";
import { readChapter } from "./chapter";

/* ──────────────────────────────────────────────────────────────────
   Every voice in the Bible: who speaks, where, and with whom.

   Who speaks comes from Glyssen (SIL International and Faith Comes By
   Hearing, MIT licence), made for recording the Bible with a cast of
   readers. The words are cut from the Berean Standard Bible. What is spoken
   is told apart from the telling by the Bible's own quotation marks.
────────────────────────────────────────────────────────────────── */

export const VOICES_CREDIT = { text: "Who speaks is from Glyssen, by SIL International and Faith Comes By Hearing, MIT licence.", link: "https://github.com/sillsdev/Glyssen" };

type File = { names: string[]; books: Record<string, Record<string, Record<string, number[]>>>; ends: Record<string, Record<string, number[]>> };
export type Voice = { slug: string; name: string; verses: number; books: { id: string; verses: number }[]; first: { book: string; chapter: number; verse: number } };

/** The file's names are made for a list ("Solomon, king"); these are for a page. */
export function spokenName(n: string): string {
  let m = /^(.+), the$/.exec(n);
  if (m) return `The ${m[1]}`;
  m = /^(.+), (king|queen)$/.exec(n);
  if (m) return `${m[2] === "king" ? "King" : "Queen"} ${m[1]}`;
  return n.replace(/'/g, "’").replace(/^\p{Ll}/u, (c) => c.toUpperCase());
}
export const voiceSlug = (n: string) => spokenName(n).normalize("NFD").replace(/[’'\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

let made: Promise<{ list: Voice[]; bySlug: Map<string, { voice: Voice; ids: Set<number> }>; file: File }> | null = null;
export function voices() {
  made ??= (async () => {
    const file = await readData<File>("study/speakers");
    const bySlug = new Map<string, { voice: Voice; ids: Set<number> }>();
    for (const b of booksInOrder) for (const [c, rows] of Object.entries(file.books[b.id] ?? {})) for (const [v, ids] of Object.entries(rows)) {
      const here = new Set<string>();
      for (const i of ids) {
        const slug = voiceSlug(file.names[i]);
        if (!slug || here.has(slug)) continue;
        here.add(slug);
        let e = bySlug.get(slug);
        if (!e) bySlug.set(slug, (e = { voice: { slug, name: spokenName(file.names[i]), verses: 0, books: [], first: { book: b.id, chapter: +c, verse: +v } }, ids: new Set() }));
        e.ids.add(i);
        e.voice.verses++;
        const last = e.voice.books[e.voice.books.length - 1];
        if (last?.id === b.id) last.verses++;
        else e.voice.books.push({ id: b.id, verses: 1 });
      }
    }
    return { list: [...bySlug.values()].map((e) => e.voice).sort((x, y) => y.verses - x.verses || x.name.localeCompare(y.name)), bySlug, file };
  })().catch((e) => { made = null; throw e; });
  return made;
}

const PAUL = new Set(["romans", "1corinthians", "2corinthians", "galatians", "ephesians", "philippians", "colossians", "1thessalonians", "2thessalonians", "1timothy", "2timothy", "titus", "philemon"]);
/** Whether one voice speaks in a verse, for a search that keeps to what they say. */
export async function speaksIn(slug: string): Promise<((book: string, chapter: number, verse: number) => boolean) | null> {
  const { bySlug, file } = await voices(), e = bySlug.get(slug);
  // the list of voices leaves letters to their writer; for Paul, whose letters are most of what we have from him, they count
  const letters = slug === "paul" ? PAUL : null;
  return e ? (b, c, v) => letters?.has(b) || (file.books[b]?.[c]?.[v]?.some((i) => e.ids.has(i)) ?? false) : null;
}

export type Scene = { book: string; bookName: string; chapter: number; from: number; to: number; verses: { v: number; parts: Part[]; mine: boolean }[]; others: { slug: string; name: string }[] };

/** Everything one voice says in one book, scene by scene: the lines between are the answers they were given. */
export async function scenesOf(slug: string, bookId: string, fromChapter = 1, most = 260): Promise<{ scenes: Scene[]; next: number | null } | null> {
  const { bySlug, file } = await voices();
  const e = bySlug.get(slug), book = getBook(bookId);
  if (!e || !book) return null;
  const rows = file.books[bookId] ?? {};
  const scenes: Scene[] = [];
  let printed = 0;
  for (let c = fromChapter; c <= book.chapters; c++) {
    const said = rows[c];
    if (!said) continue;
    const mine = Object.keys(said).map(Number).filter((v) => said[v].some((i) => e.ids.has(i))).sort((a, b) => a - b);
    if (!mine.length) continue;
    if (printed >= most) return { scenes, next: c };
    const text = await readChapter(bookId, c, "BSB");
    if (!text) continue;
    const parts = spokenParts(text.verses);
    // a scene runs on while no more than three verses stand between two of their lines
    const runs: [number, number][] = [];
    for (const v of mine) {
      const last = runs[runs.length - 1];
      if (last && v - last[1] <= 4) last[1] = v;
      else runs.push([v, v]);
    }
    for (const [from, to] of runs) {
      const others = new Map<string, string>();
      const verses = text.verses.filter((r) => r.v >= from && r.v <= to).map((r) => {
        const ids = said[r.v] ?? [];
        for (const i of ids) if (!e.ids.has(i)) others.set(voiceSlug(file.names[i]), spokenName(file.names[i]));
        return { v: r.v, parts: parts.get(r.v) ?? [], mine: ids.some((i) => e.ids.has(i)) };
      });
      printed += verses.length;
      scenes.push({ book: bookId, bookName: book.name, chapter: c, from, to, verses, others: [...others].filter(([s]) => s !== slug).map(([s, name]) => ({ slug: s, name })) });
    }
  }
  return { scenes, next: null };
}

/** For one verse: who speaks it, and who else is heard close by. */
export async function witnessOf(bookId: string, chapter: number, verse: number): Promise<{ says: Voice[]; near: Voice[]; perhaps: boolean; aloud: boolean }> {
  const { bySlug, file } = await voices();
  const rows = file.books[bookId]?.[chapter] ?? {};
  const of = (ids: number[]) => ids.flatMap((i) => bySlug.get(voiceSlug(file.names[i]))?.voice ?? []);
  const says = of(rows[verse] ?? []);
  const seen = new Set(says.map((v) => v.slug));
  const near: Voice[] = [];
  for (const v of Object.keys(rows).map(Number).filter((v) => Math.abs(v - verse) <= 14).sort((a, b) => Math.abs(a - verse) - Math.abs(b - verse)))
    for (const x of of(rows[v])) if (!seen.has(x.slug)) { seen.add(x.slug); near.push(x); }
  const text = says.length ? undefined : await readChapter(bookId, chapter, "BSB");
  const aloud = says.length > 0 || Boolean(text && spokenParts(text.verses).get(verse)?.some((p) => p.said));
  return { says, near: near.slice(0, 4), perhaps: Boolean(file.ends[bookId]?.[chapter]?.includes(verse)), aloud };
}
