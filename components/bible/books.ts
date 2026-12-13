import { canon, type BookMeta, type Testament } from "@/data/bible/canon";

/* ──────────────────────────────────────────────────────────────────
   The traditional groupings of the 66 books, by canonical order.
   One definition shared by the hub, the book page, the chapter picker
   and the canon panorama, so they can never disagree.
────────────────────────────────────────────────────────────────── */

export type Genre = {
  id: string;
  /** Full label: "Wisdom & Poetry". */
  name: string;
  /** Short label for chips. */
  short: string;
  testament: Testament;
  /** 1-based inclusive canonical order range. */
  range: [number, number];
  /** Data-viz hue for the canon panorama (never used for text). */
  color: string;
};

export const GENRES: Genre[] = [
  { id: "law", name: "The Law", short: "Law", testament: "OT", range: [1, 5], color: "#3b6fd4" },
  { id: "history", name: "History", short: "History", testament: "OT", range: [6, 17], color: "#12998c" },
  { id: "wisdom", name: "Wisdom & Poetry", short: "Wisdom", testament: "OT", range: [18, 22], color: "#8b5cf6" },
  { id: "major-prophets", name: "Major Prophets", short: "Major Prophets", testament: "OT", range: [23, 27], color: "#c2410c" },
  { id: "minor-prophets", name: "Minor Prophets", short: "Minor Prophets", testament: "OT", range: [28, 39], color: "#ea7a2e" },
  { id: "gospels", name: "The Gospels", short: "Gospels", testament: "NT", range: [40, 43], color: "#d99a1c" },
  { id: "acts", name: "Acts", short: "Acts", testament: "NT", range: [44, 44], color: "#e8c53a" },
  { id: "paul", name: "Paul's Letters", short: "Paul", testament: "NT", range: [45, 57], color: "#dc4a3c" },
  { id: "general", name: "General Letters", short: "Letters", testament: "NT", range: [58, 65], color: "#c2337a" },
  { id: "apocalypse", name: "Revelation", short: "Revelation", testament: "NT", range: [66, 66], color: "#9a2f2f" },
];

export function genreOf(book: Pick<BookMeta, "order">): Genre {
  return GENRES.find((g) => book.order >= g.range[0] && book.order <= g.range[1]) ?? GENRES[0];
}

export function booksIn(genre: Genre): BookMeta[] {
  return canon.filter((b) => b.order >= genre.range[0] && b.order <= genre.range[1]);
}

export function testamentName(t: Testament): string {
  return t === "OT" ? "Old Testament" : "New Testament";
}

export const TOTAL_CHAPTERS = canon.reduce((n, b) => n + b.chapters, 0);

/** The book before / after this one in canonical order. */
export function neighbourBooks(bookId: string): { prev: BookMeta | null; next: BookMeta | null } {
  const i = canon.findIndex((b) => b.id === bookId);
  if (i < 0) return { prev: null, next: null };
  return { prev: canon[i - 1] ?? null, next: canon[i + 1] ?? null };
}
