import type { TranslationId } from "@/data/bible/translations";
import { memoryVerses, type MemoryVerse } from "@/data/memory";
import { recall, review, wait, type Rating, type Strength } from "@/lib/memory/fsrs";
import type { MemoryLevel, MemoryRecord } from "@/lib/profile";

/* When each passage is due, and what one more time of saying it changes.
   Records from before the new timing carry no `due`: they keep the old
   intervals until they are said once, and then go on with the new ones. */

/** The old intervals, in days since the last practice. */
export const SR_INTERVAL_DAYS: Record<MemoryLevel, number> = { reading: 0, "first-letters": 1, blanks: 2, recited: 5, mastered: 30 };
const DAY = 86_400_000;

/** A day on this device's calendar, as 2026-12-27. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayOf = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
const between = (a: Date, b: Date) => Math.round((dayOf(dayKey(b)).getTime() - dayOf(dayKey(a)).getTime()) / DAY);

export function dueDateFor(record: MemoryRecord): Date {
  if (record.due) return dayOf(record.due);
  return new Date(new Date(record.lastPracticedAt ?? record.startedAt).getTime() + (SR_INTERVAL_DAYS[record.level] ?? 0) * DAY);
}
export const isDue = (record: MemoryRecord, now: Date = new Date()) => dueDateFor(record).getTime() <= now.getTime();
export const daysOverdue = (record: MemoryRecord, now: Date = new Date()) => Math.max(0, Math.floor((now.getTime() - dueDateFor(record).getTime()) / DAY));
/** Days until it is due: 0 is today. */
export const daysUntil = (record: MemoryRecord, now: Date = new Date()) => Math.max(0, between(now, dueDateFor(record)));

/** What an older record tells about how well it is known. */
function strengthOf(r: MemoryRecord): Strength | null {
  if (r.s && r.d) return { s: r.s, d: r.d };
  const days = r.lastPracticedAt ? SR_INTERVAL_DAYS[r.level] ?? 0 : 0;
  return days ? { s: days, d: 5.5 } : null;
}

/** How brightly a passage is remembered today, from 0 to 1. A passage only begun is dim. */
export function light(r: MemoryRecord | undefined, now: Date = new Date()): number {
  if (!r) return 0;
  const was = strengthOf(r);
  if (!was) return 0.3;
  return recall(was.s, r.lastPracticedAt ? between(new Date(r.lastPracticedAt), now) : 0);
}

/** One more time of saying the whole passage from memory. */
export function said(r: MemoryRecord, g: Rating, now: Date = new Date()): MemoryRecord {
  const was = strengthOf(r), days = r.lastPracticedAt ? between(new Date(r.lastPracticedAt), now) : 0;
  const next = review(was, was ? days : 0, g), again = g === 1 ? 0 : wait(next.s);
  return {
    ...r, s: +next.s.toFixed(4), d: +next.d.toFixed(4),
    due: dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + again)),
    said: (r.said ?? 0) + 1, attempts: r.attempts + 1, lastPracticedAt: now.toISOString(),
    level: g === 1 ? "blanks" : next.s >= 21 ? "mastered" : "recited",
  };
}
/** The days each answer would put between now and the next time. */
export const waits = (r: MemoryRecord, now: Date = new Date()) => ([1, 2, 3, 4] as Rating[]).map((g) => daysUntil(said(r, g, now), now));

const STEPS: MemoryLevel[] = ["reading", "first-letters", "blanks", "recited", "mastered"];
/** Practice that is not yet saying it: the step may go up, and it comes back tomorrow unless a later day is set. */
export function practised(r: MemoryRecord, step: MemoryLevel, now: Date = new Date()): MemoryRecord {
  const up = STEPS.indexOf(step) > STEPS.indexOf(r.level) ? step : r.level;
  const tomorrow = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  return { ...r, level: up, attempts: r.attempts + 1, lastPracticedAt: r.s ? r.lastPracticedAt : now.toISOString(), due: r.s ? r.due : r.due && r.due > tomorrow ? r.due : tomorrow };
}

export type DueVerse = { verse: MemoryVerse; record: MemoryRecord; overdue: number };

/** A verse the record carries itself: a verse of the day, a course verse or any passage the reader chose. */
export function keptVerse(r: MemoryRecord): MemoryVerse | null {
  if (!r.ref || !r.text) return null;
  return { id: r.verseId, ref: r.ref, text: r.text, translation: (r.from ?? "") as TranslationId | "", theme: "discipleship", why: "" };
}

/** Passages begun and now due, the longest overdue first. */
export function dueVerses(records: MemoryRecord[], now: Date = new Date()): DueVerse[] {
  const byId = new Map(memoryVerses.map((v) => [v.id, v] as const));
  return records
    .filter((r) => isDue(r, now))
    .flatMap((record) => { const verse = keptVerse(record) ?? byId.get(record.verseId); return verse ? [{ verse, record, overdue: daysOverdue(record, now) }] : []; })
    .sort((a, b) => b.overdue - a.overdue);
}

/** What to say about the next time, in plain words. */
export function sayWhen(days: number, now: Date = new Date()): string {
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 7) return `on ${new Date(now.getFullYear(), now.getMonth(), now.getDate() + days).toLocaleDateString("en-GB", { weekday: "long" })}`;
  if (days < 14) return "in a week";
  if (days < 45) return `in ${Math.round(days / 7)} weeks`;
  return days < 330 ? `in ${Math.round(days / 30)} months` : "in a year";
}
