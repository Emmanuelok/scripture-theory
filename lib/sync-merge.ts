import type { CourseProgress, Profile } from "@/lib/profile";
import { SYNC_KEYS, type SyncKey } from "@/lib/sync-keys";

/**
 * How two devices agree on one set of records.
 *
 * Merging used to keep every record either side had, so anything deleted on
 * one device came back from the other. Now each device notes when it changed
 * or deleted a record (a "mark"), and for each record the later note wins.
 *
 *   marks.fasts["abc"] = "+2026-12-27T10:00:00.000Z"   changed, or put back
 *   marks.fasts["abc"] = "-2026-12-27T10:05:00.000Z"   deleted
 *
 * Kinds that are a single value or object use the id "*". A record that was
 * added once and never touched needs no mark. Marks hold ids and times only,
 * and a deletion's mark is dropped after 400 days.
 *
 * Everything here is pure, so it can be tested without a browser.
 */

export type Marks = Partial<Record<SyncKey, Record<string, string>>>;
export type Copy = { data: Partial<Profile>; marks: Marks };

type Rec = Record<string, unknown>;
const field = (k: string) => (r: Rec) => (typeof r[k] === "string" && r[k] ? (r[k] as string) : undefined);

/** What makes a record in each list the same record on two devices. */
const IDENTITY: Partial<Record<SyncKey, (r: Rec) => string | undefined>> = {
  prayingFor: field("id"),
  memory: field("verseId"),
  disciples: field("id"),
  fasts: field("id"),
  examens: field("id"),
  forgiveness: field("id"),
  listening: field("id"),
  sermons: field("id"),
  fruit: field("id"),
  healing: field("id"),
  calling: field("id"),
  saved: field("id"),
  // The same nation can be prayed for on many days.
  nationsPrayed: (r) => (r.iso && r.date ? `${r.iso}::${r.date}` : undefined),
  familyAltar: (r) => (r.date && r.dayId ? `${r.date}::${r.dayId}` : undefined),
};

const WHOLE = "*";
const KEEP_DELETIONS_MS = 400 * 86_400_000;
const MARK = /^[+-]\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const timeOf = (m: string | undefined) => (m ? m.slice(1) : "");
const isDeletion = (m: string | undefined) => m?.[0] === "-";
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const listOf = (v: unknown): Rec[] => (Array.isArray(v) ? v.filter((r) => r && typeof r === "object") : []);

/** The later of two marks. On a tie a deletion wins, so both devices settle on the same answer. */
function later(a: string | undefined, b: string | undefined): string | undefined {
  if (!a) return b;
  if (!b) return a;
  if (timeOf(a) !== timeOf(b)) return timeOf(a) > timeOf(b) ? a : b;
  return isDeletion(a) ? a : b;
}

/** A time later than `after`, even when this device's clock is behind. */
function stamp(sign: "+" | "-", now: number, after: string | undefined): string {
  const last = after ? Date.parse(timeOf(after)) : NaN;
  return `${sign}${new Date(Number.isFinite(last) ? Math.max(now, last + 1) : now).toISOString()}`;
}

function byId(key: SyncKey, v: unknown): Map<string, Rec> {
  const identity = IDENTITY[key]!;
  const out = new Map<string, Rec>();
  for (const r of listOf(v)) {
    const id = identity(r);
    if (id !== undefined) out.set(id, r);
  }
  return out;
}

/**
 * The marks after `prev` became `next` on this device. Called on every save,
 * whether or not sync is on, so a deletion made today still counts if sync
 * is turned on next month.
 */
export function noteChanges(prev: Profile, next: Profile, marks: Marks = {}, now = Date.now()): Marks {
  const out: Marks = {};
  for (const key of SYNC_KEYS) {
    const had = marks[key] ?? {};
    const m: Record<string, string> = {};
    for (const [id, v] of Object.entries(had)) {
      if (isDeletion(v) && now - Date.parse(timeOf(v)) > KEEP_DELETIONS_MS) continue;
      m[id] = v;
    }
    const a = prev[key];
    const b = next[key];
    if (!same(a, b)) {
      if (IDENTITY[key]) {
        const before = byId(key, a);
        const after = byId(key, b);
        for (const [id, r] of after) {
          const old = before.get(id);
          if (old ? !same(old, r) : isDeletion(m[id])) m[id] = stamp("+", now, m[id]);
        }
        for (const id of before.keys()) if (!after.has(id)) m[id] = stamp("-", now, m[id]);
      } else if (key === "locale" && a === undefined) {
        // Loading a profile fills in the device's language. Nobody chose it here.
      } else {
        m[WHOLE] = stamp(b === undefined || b === null ? "-" : "+", now, m[WHOLE]);
      }
    }
    if (Object.keys(m).length) out[key] = m;
  }
  return out;
}

/** Joining one course's progress never loses a week finished on either device. */
export function joinCourse(a: CourseProgress | undefined, b: CourseProgress | undefined): CourseProgress | undefined {
  if (!a || !b) return a ?? b;
  const out: CourseProgress = { ...b, ...a };
  const nums = (x?: number[], y?: number[]) => [...new Set([...(x ?? []), ...(y ?? [])])].sort((p, q) => p - q);
  const weeks = (x: object | undefined, y: object | undefined) => [...new Set([...Object.keys(x ?? {}), ...Object.keys(y ?? {})])].map(Number);
  if (a.weeksComplete || b.weeksComplete) out.weeksComplete = nums(a.weeksComplete, b.weeksComplete);
  if (a.quizScores || b.quizScores) {
    out.quizScores = Object.fromEntries(
      weeks(a.quizScores, b.quizScores).map((w) => [w, Math.max(a.quizScores?.[w] ?? 0, b.quizScores?.[w] ?? 0)])
    );
  }
  if (a.weekCompletedAt || b.weekCompletedAt) {
    out.weekCompletedAt = Object.fromEntries(
      weeks(a.weekCompletedAt, b.weekCompletedAt).map((w) => [w, [a.weekCompletedAt?.[w], b.weekCompletedAt?.[w]].filter(Boolean).sort()[0]])
    );
  }
  if (a.daysComplete || b.daysComplete) {
    out.daysComplete = Object.fromEntries(
      weeks(a.daysComplete, b.daysComplete).map((w) => [w, nums(a.daysComplete?.[w], b.daysComplete?.[w])])
    );
  }
  if (a.examScore !== undefined || b.examScore !== undefined) out.examScore = Math.max(a.examScore ?? 0, b.examScore ?? 0);
  if (a.passed || b.passed) out.passed = true;
  const first = [a, b].filter((c) => c.certifiedAt).sort((x, y) => (x.certifiedAt! < y.certifiedAt! ? -1 : 1))[0];
  if (first) Object.assign(out, { certifiedAt: first.certifiedAt, certifiedName: first.certifiedName ?? out.certifiedName });
  return out;
}

function joinWhole(key: SyncKey, mine: unknown, theirs: unknown): unknown {
  if (key === "course") return joinCourse(mine as CourseProgress, theirs as CourseProgress);
  if (key === "courses") {
    const a = (mine ?? {}) as Record<string, CourseProgress>;
    const b = (theirs ?? {}) as Record<string, CourseProgress>;
    return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((id) => [id, joinCourse(a[id], b[id])]));
  }
  return undefined;
}

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Some records hold a log of their own. When both sides have one, keep every line of both. */
function joinRecord(key: SyncKey, winner: Rec, other: Rec | undefined): Rec {
  if (!other) return winner;
  if (key === "prayingFor") {
    const prayedAt = [...new Set([...strings(winner.prayedAt), ...strings(other.prayedAt)])].sort();
    return prayedAt.length === strings(winner.prayedAt).length ? winner : { ...winner, prayedAt };
  }
  if (key === "disciples") {
    const have = new Set(listOf(winner.events).map((e) => e.id));
    const more = listOf(other.events).filter((e) => !have.has(e.id));
    return more.length ? { ...winner, events: [...listOf(winner.events), ...more].sort((a, b) => (String(a.date) < String(b.date) ? -1 : 1)) } : winner;
  }
  return winner;
}

/**
 * Bring two copies together. `mine` is this device. Only `keys` are looked
 * at; everything else in `mine` is returned as it was.
 */
export function mergeCopies(mine: Copy, theirs: Copy, keys: readonly SyncKey[] = SYNC_KEYS): Copy {
  const data: Record<string, unknown> = { ...mine.data };
  const marks: Marks = { ...mine.marks };
  for (const key of keys) {
    const mm = mine.marks[key] ?? {};
    const tm = theirs.marks[key] ?? {};
    const joined: Record<string, string> = {};
    for (const id of new Set([...Object.keys(mm), ...Object.keys(tm)])) joined[id] = later(mm[id], tm[id])!;

    const a = mine.data[key];
    const b = theirs.data[key];
    if (IDENTITY[key]) {
      const am = byId(key, a);
      const bm = byId(key, b);
      const out: Rec[] = [];
      for (const id of new Set([...am.keys(), ...bm.keys()])) {
        const mark = joined[id];
        if (isDeletion(mark)) continue;
        const ours = am.get(id);
        const other = bm.get(id);
        // A device that changed the record knows better than one that didn't.
        const takeTheirs = mark !== undefined && mark === tm[id] && mark !== mm[id];
        const winner = (takeTheirs ? (other ?? ours) : (ours ?? other))!;
        out.push(joinRecord(key, winner, winner === ours ? other : ours));
      }
      // Records with no id can't be matched. Keep this device's, and any
      // of theirs that aren't an exact copy.
      const identity = IDENTITY[key]!;
      const loose = listOf(a).filter((r) => identity(r) === undefined);
      for (const r of listOf(b)) if (identity(r) === undefined && !loose.some((x) => same(x, r))) loose.push(r);
      if (out.length || loose.length || a !== undefined || b !== undefined) data[key] = [...out, ...loose];
    } else {
      const mark = joined[WHOLE];
      if (isDeletion(mark)) delete data[key];
      else {
        const takeTheirs = mark !== undefined && mark === tm[WHOLE] && mark !== mm[WHOLE];
        const winner = takeTheirs ? (b ?? a) : (a ?? b);
        const both = a !== undefined && a !== null && b !== undefined && b !== null ? joinWhole(key, a, b) : undefined;
        const value = both ?? winner;
        if (value === undefined) delete data[key];
        else data[key] = value;
      }
    }
    if (Object.keys(joined).length) marks[key] = joined;
    else delete marks[key];
  }
  return { data: data as Partial<Profile>, marks };
}

/** Marks from outside: only kinds in `keys`, sensible ids and well-formed times. */
export function cleanMarks(v: unknown, keys: readonly string[]): Marks {
  const out: Marks = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return out;
  for (const key of SYNC_KEYS) {
    if (!keys.includes(key)) continue;
    const m = (v as Record<string, unknown>)[key];
    if (!m || typeof m !== "object" || Array.isArray(m)) continue;
    const clean: Record<string, string> = {};
    for (const [id, t] of Object.entries(m).slice(0, 20_000)) {
      if (id.length <= 300 && id !== "__proto__" && typeof t === "string" && MARK.test(t)) clean[id] = t;
    }
    if (Object.keys(clean).length) out[key] = clean;
  }
  return out;
}

export function pickMarks(marks: Marks, keys: readonly string[]): Marks {
  return Object.fromEntries(Object.entries(marks).filter(([k]) => keys.includes(k))) as Marks;
}
