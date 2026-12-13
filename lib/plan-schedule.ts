/* ──────────────────────────────────────────────────────────────────
   Reading plans on a calendar.

   A plan can carry a start date. From it we know which day the calendar
   says it is, the date each day falls on, and whether the reader is
   ahead of it or behind it. Being behind is never a failure: the reader
   can shift the schedule so today is simply the next unread day.

   Dates are the reader's LOCAL calendar days ("YYYY-MM-DD"); the
   arithmetic runs on UTC midnights so daylight-saving never skews it.

   Storage (per slot, like plan progress):
     scripture-theory-plan-starts → { [planId]: "YYYY-MM-DD" }
   Session only:
     st-plan-reading → the plan day being read in the Bible reader
────────────────────────────────────────────────────────────────── */

import { canon } from "@/data/bible/canon";
import type { ReadingDay } from "@/data/readings";
import { parseReference } from "@/lib/reference";
import { slotKey } from "@/lib/slots";

export const PLAN_STARTS_BASE = "scripture-theory-plan-starts";
export const PLAN_PROGRESS_BASE = "scripture-theory-progress";
/** Fired on window when plan progress or a start date changes on this page. */
export const PLAN_CHANGE_EVENT = "st:plan-change";
const READING_SESSION_KEY = "st-plan-reading";

const DAY_MS = 86_400_000;

function toUtc(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** Whole days from `a` to `b` (both "YYYY-MM-DD"). */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtc(b) - toUtc(a)) / DAY_MS);
}

export function addDays(key: string, n: number): string {
  return fromUtc(toUtc(key) + n * DAY_MS);
}

/** The plan day the calendar points to, 1..total. Before the start date it is day 1. */
export function scheduledDay(start: string, today: string, total: number): number {
  return Math.min(total, Math.max(1, daysBetween(start, today) + 1));
}

/** The calendar date a plan day falls on. */
export function dateForDay(start: string, day: number): string {
  return addDays(start, day - 1);
}

/** The start date that makes `day` fall on `today` — "shift my schedule". */
export function startForDayToday(day: number, today: string): string {
  return addDays(today, -(day - 1));
}

export type Pace =
  | { kind: "not-started"; startsIn: number }
  | { kind: "on-track" }
  | { kind: "behind"; days: number }
  | { kind: "ahead"; days: number }
  | { kind: "finished-schedule" };

/**
 * Where the reader stands against the calendar. `nextUnread` is the first
 * day not yet marked read; `done` is how many days are read.
 */
export function paceOf(start: string, today: string, total: number, nextUnread: number, done: number): Pace {
  const offset = daysBetween(start, today);
  if (offset < 0) return { kind: "not-started", startsIn: -offset };
  if (done >= total) return { kind: "on-track" };
  if (offset + 1 > total) return { kind: "finished-schedule" };
  const scheduled = offset + 1;
  if (nextUnread < scheduled) return { kind: "behind", days: scheduled - nextUnread };
  if (nextUnread > scheduled) return { kind: "ahead", days: nextUnread - scheduled };
  return { kind: "on-track" };
}

/* ─── Chapters in a reference ─────────────────────────────────────── */

export type ChapterRef = { bookId: string; chapter: number };

/** A book named on its own ("Galatians", "1 Timothy") — read whole. */
function bookNamed(name: string) {
  const key = name.trim().toLowerCase();
  return canon.find((b) => b.name.toLowerCase() === key);
}

function wholeBook(name: string): ChapterRef[] {
  const book = bookNamed(name);
  return book ? Array.from({ length: book.chapters }, (_, i) => ({ bookId: book.id, chapter: i + 1 })) : [];
}

/**
 * Every chapter a plan day's reference touches. Handles "John 3",
 * "Matthew 1–2", "John 1:19–51", "Genesis 1:1–2:3", whole books
 * ("Galatians", "1–2 Thessalonians") and several parts joined by ";" or
 * "+", e.g. "Ruth 1–4; 1 Samuel 1" or "Philemon + Hebrews 1–4".
 */
export function chaptersOf(reference: string): ChapterRef[] {
  const out: ChapterRef[] = [];
  for (const raw of reference.split(/[;+]/)) {
    const part = raw.trim();
    // "1–2 Thessalonians", "2–3 John": a run of numbered books, each whole.
    const run = part.match(/^([1-3])\s*[–—-]\s*([1-3])\s+(\p{L}[\p{L} ]*)$/u);
    if (run) {
      for (let n = Number(run[1]); n <= Number(run[2]); n++) out.push(...wholeBook(`${n} ${run[3]}`));
      continue;
    }
    const parsed = parseReference(part);
    if (!parsed) {
      out.push(...wholeBook(part));
      continue;
    }
    const tail = part.match(/(\d+)(?::\d+)?\s*[–—-]\s*(\d+)(:\d+)?\s*$/);
    let last = parsed.chapter;
    if (tail && Number(tail[1]) === parsed.chapter) {
      const startHasVerse = /\d+:\d+\s*[–—-]/.test(part);
      if (tail[3]) last = Number(tail[2]); // 1:1–2:3 → through chapter 2
      else if (!startHasVerse) last = Number(tail[2]); // 1–2 → chapters 1 and 2
    }
    for (let c = parsed.chapter; c <= Math.max(parsed.chapter, last); c++) {
      out.push({ bookId: parsed.bookId, chapter: c });
    }
  }
  return out;
}

/* ─── Storage (browser only) ──────────────────────────────────────── */

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new Event(PLAN_CHANGE_EVENT));
}

export function loadPlanStarts(): Record<string, string> {
  return readJson<Record<string, string>>(slotKey(PLAN_STARTS_BASE), {});
}

export function setPlanStart(planId: string, start: string | null): Record<string, string> {
  const next = { ...loadPlanStarts() };
  if (start) next[planId] = start;
  else delete next[planId];
  writeJson(slotKey(PLAN_STARTS_BASE), next);
  return next;
}

export function loadPlanProgress(): Record<string, number[]> {
  return readJson<Record<string, number[]>>(slotKey(PLAN_PROGRESS_BASE), {});
}

export function savePlanProgress(progress: Record<string, number[]>) {
  writeJson(slotKey(PLAN_PROGRESS_BASE), progress);
}

/** Mark one plan day read (or unread). Returns the new progress. */
export function setDayRead(planId: string, day: number, read: boolean): Record<string, number[]> {
  const progress = loadPlanProgress();
  const days = new Set(progress[planId] ?? []);
  if (read) days.add(day);
  else days.delete(day);
  const next = { ...progress, [planId]: Array.from(days).sort((a, b) => a - b) };
  savePlanProgress(next);
  return next;
}

/* ─── The plan day open in the reader (this tab only) ─────────────── */

export type PlanReading = {
  planId: string;
  planName: string;
  day: number;
  reference: string;
  chapters: ChapterRef[];
};

export function rememberPlanReading(reading: PlanReading) {
  try {
    window.sessionStorage.setItem(READING_SESSION_KEY, JSON.stringify(reading));
  } catch {}
}

export function currentPlanReading(): PlanReading | null {
  try {
    const raw = window.sessionStorage.getItem(READING_SESSION_KEY);
    return raw ? (JSON.parse(raw) as PlanReading) : null;
  } catch {
    return null;
  }
}

/**
 * Where a plan day opens: the chapter reader at its first chapter (with the
 * first verse in view when the day starts mid-chapter), not a lone verse page.
 */
export function planDayHref(reference: string): string | null {
  const first = chaptersOf(reference)[0];
  if (!first) return null;
  const parsed = parseReference(reference.split(/[;+]/)[0].trim());
  const verse = parsed && parsed.bookId === first.bookId && parsed.chapter === first.chapter ? parsed.verse : undefined;
  return `/bible/${first.bookId}/${first.chapter}${verse && verse > 1 ? `#v${verse}` : ""}`;
}

/** Hand the day to the reader, which then offers "Mark day read". Call on the link's click. */
export function openPlanDay(planId: string, planName: string, day: ReadingDay) {
  rememberPlanReading({
    planId,
    planName,
    day: day.day,
    reference: day.reference,
    chapters: chaptersOf(day.reference),
  });
}
