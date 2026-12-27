import { AFTER, BEFORE, ERAS, MOMENTS, SPANS, type Lane, type Moment, type Span } from "@/data/timeline";

/* The strip of years, worked out: where a year stands, who is alive in it, how the panes are laid in rows, and the
   sentence that says who rules. Years before Christ are negative, and there is no year nought. No React here. */

export const LO = -2200, HI = 100;
/** A place on the strip: a year, or one of the panes that stand before and after the counted years. */
export type At = { y: number } | { before: number } | { after: number };
/** How many years after the first year of the strip. */
export const along = (y: number) => (y < 0 ? y : y - 1) - LO;
export const yearAt = (n: number) => { const y = Math.round(n) + LO; return y < 0 ? y : y + 1; };
export const sayYear = (y: number) => (y < 0 ? `${-y} BC` : `AD ${y}`);
export function sayYears(from: number, to: number, about = false): string {
  const a = about ? "About " : "";
  if (from === to) return `${a}${sayYear(from)}`;
  return a + (from < 0 && to < 0 ? `${-from} to ${-to} BC` : from < 0 ? `${sayYear(from)} to ${sayYear(to)}` : `AD ${from} to ${to}`);
}
export const whenOf = (m: Moment) => m.when ?? sayYears(m.y, m.y, Boolean(m.c));

export const living = (y: number, lanes?: Lane[]) => SPANS.filter((s) => s.from <= y && y <= s.to && (!lanes || lanes.includes(s.lane)));
export const eraAt = (y: number) => ERAS.find((e) => e.from <= y && y <= e.to)!;

/** Lays spans in as few rows as will hold them, none over another; `gap` keeps some years between neighbours. */
export function rows(list: Span[], gap = 0): { s: Span; row: number }[] {
  const ends: number[] = [];
  return [...list].sort((a, b) => a.from - b.from || b.to - a.to).map((s) => {
    let row = ends.findIndex((e) => along(s.from) >= e + gap); if (row < 0) row = ends.push(0) - 1;
    ends[row] = Math.max(along(s.to), along(s.from) + 1); return { s, row };
  });
}

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
const plain = (s: Span) => s.name.replace(/^Queen /, "");
/** Who is king and who is prophet, in plain sentences. */
export function sentence(y: number): string[] {
  const now = living(y), of = (l: Lane) => now.filter((s) => s.lane === l), out: string[] = [];
  /* in a year when one king follows another, name the one who comes */
  const last = (l: Span[]) => { const stay = l.filter((s) => s.to > y || s.from === y); return stay.length ? stay : l; };
  const both = last(of("both")), judah = last(of("judah")), israel = last(of("israel"));
  if (now.some((s) => s.id === "jesus")) out.push(y < 13 ? "JESUS is a child." : y < 27 ? "JESUS lives and works in Nazareth." : y < 30 ? "JESUS is teaching in Galilee and Judea." : "JESUS dies on the cross and rises again.");
  if (both.length) out.push(`${plain(both.at(-1)!)} is king of all Israel.`);
  if (judah.length) out.push(judah.length > 1 ? `${list(judah.map(plain))} rule Judah together.` : `${plain(judah[0])} is ${judah[0].id === "athaliah" ? "queen" : "king"} of Judah.`);
  if (israel.length) out.push(israel.length > 1 ? `${list(israel.map(plain))} are kings in Israel.` : `${plain(israel[0])} is king of Israel.`);
  const judge = of("judge"); if (judge.length) out.push(judge.length > 1 ? `${list(judge.map(plain))} are judges.` : `${plain(judge[0])} is a judge.`);
  const prophets = of("prophet"); if (prophets.length) out.push(prophets.length > 1 ? `${list(prophets.map(plain))} are prophets.` : `${plain(prophets[0])} is a prophet.`);
  if (y < -1050) { const p = of("person").flatMap((s) => plain(s).split(/, | and /)); if (p.length) out.push(`${list(p)} ${p.length > 1 ? "are" : "is"} alive.`); }
  const power = of("power").filter((s) => !["maccabees", "israel-strong"].includes(s.id)).at(-1);
  if (power) out.push(`${power.name} is the strongest country.`);
  if (y > 30) out.unshift("JESUS is alive.");
  return out;
}

/** The event nearest to a year, not later than it when there is one. */
export function lastEvent(y: number): number { const now = MOMENTS.findIndex((m) => m.y === y); return now >= 0 ? now : Math.max(0, MOMENTS.findLastIndex((m) => m.y < y)); }

export type Found = { kind: "span"; i: number; name: string; when: string } | { kind: "moment"; i: number; name: string; when: string };
const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");
/** People, books, rulers and events by their words; or a year, written “701 BC” or “AD 70”. */
export function find(words: string, most = 8): Found[] {
  const w = fold(words.trim()); if (w.length < 2) return [];
  const spans = SPANS.map((s, i) => ({ kind: "span" as const, i, name: s.lane === "book" && !/ and |^The /.test(s.name) ? `The book of ${s.name}` : s.name, when: sayYears(s.from, s.to, Boolean(s.c)), at: fold(s.name).split(/[ ,]+/).some((x) => x.startsWith(w)) || fold(s.name).startsWith(w) ? 0 : fold(s.name).includes(w) ? 1 : 9 }));
  const moments = MOMENTS.map((m, i) => ({ kind: "moment" as const, i, name: m.what, when: whenOf(m), at: fold(m.what).includes(w) ? 2 : 9 }));
  return [...spans, ...moments].filter((x) => x.at < 9).sort((a, b) => a.at - b.at).slice(0, most).map(({ at: _at, ...x }) => x);
}
export function readYear(words: string): number | null {
  const m = /^(?:(ad|ce) *)?(\d{1,4}) *(bce?|ad|ce)?$/i.exec(words.trim()); if (!m) return null;
  const n = Number(m[2]), y = /^bc/i.test(m[3] ?? "") ? -n : m[1] || m[3] ? n : n > 100 ? -n : n;
  return y === 0 || y < LO || y > HI ? null : y;
}
export { AFTER, BEFORE, ERAS, MOMENTS, SPANS };
export type { Lane, Moment, Span };
