import { getBook } from "@/data/bible/canon";
import { formatReference, parseReference } from "@/lib/reference";

/* ──────────────────────────────────────────────────────────────────
   Short passages for reading in company: at a table, by a bed, in a room
   full of languages. Each is named by its place and carries a window.
────────────────────────────────────────────────────────────────── */

export type Passage = { book: string; chapter: number; from: number; to: number };
/** `prayer`: the first verse introduces words to be prayed ("After this manner therefore pray ye:"), and praying them begins after that. */
export type TablePassage = Passage & { title: string; glass: string; prayer?: true };

const at = (title: string, glass: string, book: string, chapter: number, from: number, to: number): TablePassage => ({ title, glass, book, chapter, from, to });

export const TABLE_PASSAGES: TablePassage[] = [
  at("The Lord is my shepherd", "shepherd", "psalms", 23, 1, 6),
  at("God so loved the world", "serpent-pole", "john", 3, 14, 18),
  at("A father runs", "home-road", "luke", 15, 11, 24),
  at("Our Father", "open-hands", "matthew", 6, 9, 13),
  at("In the beginning", "creation", "genesis", 1, 1, 5),
  at("Every tongue hears", "pentecost", "acts", 2, 1, 12),
  at("A child is born", "manger", "luke", 2, 1, 14),
  at("He is not here", "stone-away", "luke", 24, 1, 9),
  at("I lift up my eyes", "sun-wings", "psalms", 121, 1, 8),
  at("Love is patient", "flame-heart", "1corinthians", 13, 4, 8),
  at("Blessed are the poor in spirit", "beatitudes", "matthew", 5, 3, 12),
  at("No more tears", "new-city", "revelation", 21, 1, 5),
];

export const sameReading = (a: Passage, b: Passage) => a.book === b.book && a.chapter === b.chapter && a.from === b.from && a.to === b.to;

const bookName = (id: string) => getBook(id)?.name ?? id;
export const passageName = (p: Passage) =>
  p.from === 1 && p.to >= 200
    ? formatReference(bookName(p.book), { chapter: p.chapter, verse: 1 }, { chapter: p.chapter, verse: 1 }, true)
    : formatReference(bookName(p.book), { chapter: p.chapter, verse: p.from }, { chapter: p.chapter, verse: p.to });
export const verseName = (p: Pick<Passage, "book" | "chapter">, verse: number) => formatReference(bookName(p.book), { chapter: p.chapter, verse });

/** What somebody typed ("ps 23", "John 3:16-18") as a passage inside one chapter. 200 stands for "to the end". */
export function passageFrom(typed: string): Passage | null {
  const r = parseReference(typed);
  if (!r) return null;
  const from = r.verse ?? 1;
  const end = Number(/[-–—]\s*(\d+)\s*$/.exec(typed)?.[1] ?? 0);
  return { book: r.bookId, chapter: r.chapter, from, to: end >= from ? Math.min(end, 200) : r.verse ? from : 200 };
}
/** The same, kept in an address: "psalms.23.1-6". */
export const passageCode = (p: Passage) => `${p.book}.${p.chapter}.${p.from}-${p.to}`;
export function passageFromCode(code: string | null | undefined): Passage | null {
  const m = /^([1-3]?[a-z]+)\.(\d+)\.(\d+)-(\d+)$/.exec(code ?? "");
  const b = m && getBook(m[1]);
  if (!m || !b) return null;
  const [chapter, from, to] = [Number(m[2]), Number(m[3]), Number(m[4])];
  return chapter >= 1 && chapter <= b.chapters && from >= 1 && to >= from && to <= 200 ? { book: b.id, chapter, from, to } : null;
}
