import refs from "./daily-verses-refs.json";
import texts from "./daily-verses-text.json";
import { memoryVerses, type MemoryVerse, type Theme } from "./memory";
import { getBook } from "./bible/canon";
import { parseReference } from "@/lib/reference";
import { easterSunday } from "@/lib/calendar";

/* ──────────────────────────────────────────────────────────────────
   The verse of the day — a new verse to hide in your heart every day.

   The rotation is the 34 curated memory verses (with their notes) plus
   the hand-picked references in daily-verses-refs.json, whose wording is
   copied from the bundled World English Bible by
   scripts/build-daily-verses.mjs. Nothing here is written or paraphrased:
   tests/daily-verses.test.ts checks every passage against the corpus.

   The days run through the list in a fixed order that moves between
   themes, so no verse repeats for more than a year. Six days are pinned
   to the Church's year: New Year's Day, Good Friday, Easter Day,
   Pentecost, Christmas Eve and Christmas Day.

   Days are UTC days, like the rest of the daily rotation (today's
   verse, today's nation), so everyone on the platform shares one verse.
────────────────────────────────────────────────────────────────── */

export type DailyVerse = MemoryVerse & {
  bookId: string;
  chapter: number;
  verse: number;
  /** Last verse of a short passage, when it runs past one verse. */
  verseEnd?: number;
};

type PinId = "jan-1" | "good-friday" | "easter" | "pentecost" | "dec-24" | "dec-25";

const PIN_THEME: Record<PinId, Theme> = {
  "jan-1": "father",
  "good-friday": "gospel",
  easter: "gospel",
  pentecost: "spirit",
  "dec-24": "jesus",
  "dec-25": "jesus",
};

/** Theme order for the rotation: each day moves to the next theme. */
const THEME_ORDER: Theme[] = [
  "jesus",
  "comfort",
  "gospel",
  "wisdom",
  "father",
  "prayer",
  "love",
  "discipleship",
  "spirit",
  "mission",
];

const DAY = 86_400_000;
/** Day 0 of the rotation. Any fixed date works; this one keeps the arithmetic positive. */
const ANCHOR = Date.UTC(2026, 0, 1);

function displayRef(bookId: string, chapter: number, from: number, to?: number): string {
  const name = bookId === "psalms" ? "Psalm" : (getBook(bookId)?.name ?? bookId);
  return `${name} ${chapter}:${from}${to && to !== from ? `–${to}` : ""}`;
}

export function slugForRef(ref: string): string {
  return ref
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function fromKey(key: string, theme: Theme): DailyVerse {
  const m = /^([0-9a-z]+) (\d+):(\d+)(?:-(\d+))?$/.exec(key);
  const text = (texts as Record<string, string>)[key];
  if (!m || !text) throw new Error(`daily-verses: no text for "${key}" — run node scripts/build-daily-verses.mjs`);
  const bookId = m[1];
  const chapter = Number(m[2]);
  const verse = Number(m[3]);
  const verseEnd = m[4] ? Number(m[4]) : undefined;
  const ref = displayRef(bookId, chapter, verse, verseEnd);
  return {
    id: slugForRef(ref),
    ref,
    text,
    translation: "WEB",
    theme,
    why: "",
    bookId,
    chapter,
    verse,
    ...(verseEnd ? { verseEnd } : {}),
  };
}

function fromCurated(v: MemoryVerse): DailyVerse {
  const parsed = parseReference(v.ref);
  const end = /[–-](\d+)\s*$/.exec(v.ref);
  return {
    ...v,
    bookId: parsed?.bookId ?? "",
    chapter: parsed?.chapter ?? 1,
    verse: parsed?.verse ?? 1,
    ...(end ? { verseEnd: Number(end[1]) } : {}),
  };
}

/** Spread `few` evenly through `many`, keeping both orders. */
function spread<T>(few: T[], many: T[]): T[] {
  if (few.length === 0) return many;
  const out: T[] = [];
  const step = (many.length + few.length) / few.length;
  let next = step / 2;
  let f = 0;
  let m = 0;
  for (let i = 0; i < many.length + few.length; i++) {
    if (f < few.length && i >= next - 0.5) {
      out.push(few[f++]);
      next += step;
    } else if (m < many.length) {
      out.push(many[m++]);
    } else {
      out.push(few[f++]);
    }
  }
  return out;
}

function buildRotation(): DailyVerse[] {
  const themes = refs.themes as Record<Theme, string[]>;
  const lanes = THEME_ORDER.map((theme) =>
    spread(
      memoryVerses.filter((v) => v.theme === theme).map(fromCurated),
      (themes[theme] ?? []).map((k) => fromKey(k, theme)),
    ),
  );
  const out: DailyVerse[] = [];
  for (let round = 0; lanes.some((l) => round < l.length); round++) {
    for (const lane of lanes) if (round < lane.length) out.push(lane[round]);
  }
  return out;
}

/** Every rotating verse, in day order. */
export const DAILY_VERSES: DailyVerse[] = buildRotation();

export const PINNED_VERSES: Record<PinId, DailyVerse> = Object.fromEntries(
  (Object.entries(refs.pinned) as [PinId, string][]).map(([pin, key]) => [pin, fromKey(key, PIN_THEME[pin])]),
) as Record<PinId, DailyVerse>;

const BY_ID = new Map<string, DailyVerse>(
  [...DAILY_VERSES, ...Object.values(PINNED_VERSES)].map((v) => [v.id, v] as const),
);

/** Any verse that can be the verse of the day, by id. */
export function findDailyVerse(id: string): DailyVerse | undefined {
  return BY_ID.get(id);
}

export function allDailyVerses(): DailyVerse[] {
  return [...BY_ID.values()];
}

function utcDay(d: Date): number {
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function pinFor(day: number): PinId | null {
  const d = new Date(day);
  const m = d.getUTCMonth() + 1;
  const date = d.getUTCDate();
  if (m === 1 && date === 1) return "jan-1";
  if (m === 12 && date === 24) return "dec-24";
  if (m === 12 && date === 25) return "dec-25";
  const easter = easterSunday(d.getUTCFullYear()).getTime();
  if (day === easter) return "easter";
  if (day === easter - 2 * DAY) return "good-friday";
  if (day === easter + 49 * DAY) return "pentecost";
  return null;
}

/** The verse of the day for the UTC day containing `d`. */
export function verseOfTheDay(d: Date = new Date()): DailyVerse {
  const day = utcDay(d);
  const pin = pinFor(day);
  if (pin) return PINNED_VERSES[pin];
  const n = DAILY_VERSES.length;
  const i = (((day - ANCHOR) / DAY) % n + n) % n;
  return DAILY_VERSES[i];
}

/** "YYYY-MM-DD" for the UTC day containing `d`. */
export function dayKey(d: Date): string {
  return new Date(utcDay(d)).toISOString().slice(0, 10);
}

/** Today's verse and the days before it, newest first. */
export function recentDailyVerses(d: Date = new Date(), days = 7): { date: string; verse: DailyVerse }[] {
  const today = utcDay(d);
  return Array.from({ length: days }, (_, i) => {
    const at = new Date(today - i * DAY);
    return { date: dayKey(at), verse: verseOfTheDay(at) };
  });
}
