import { describe, expect, it } from "vitest";
import { recall, review, wait, type Rating, type Strength } from "@/lib/memory/fsrs";
import { daysUntil, dueVerses, light, practised, said, sayWhen, waits } from "@/lib/memorySchedule";
import type { MemoryRecord } from "@/lib/profile";

describe("the timing of reviews", () => {
  it("gives the makers' own test figures", () => {
    // py-fsrs, tests/test_basic.py, test_memo_state: Again, then Good five times, after 0, 0, 1, 3, 8 and 21 days
    let m: Strength | null = null;
    ([[1, 0], [3, 0], [3, 1], [3, 3], [3, 8], [3, 21]] as [Rating, number][]).forEach(([g, days]) => { m = review(m, days, g); });
    expect(m!.s).toBeCloseTo(53.62691, 3); expect(m!.d).toBeCloseTo(6.3574867, 3);
  });
  it("waits longer each time a passage is remembered", () => {
    // the makers' first review comes ten minutes after the first look
    let m: Strength = review(review(null, 0, 3), 0, 3); const days = [wait(m.s)];
    for (let i = 0; i < 4; i++) { m = review(m, days[days.length - 1], 3); days.push(wait(m.s, 9999)); }
    // py-fsrs, test_review_card: 2, 11, 46, 163, 498 days
    expect(days).toEqual([2, 11, 46, 163, 498]);
    expect(recall(10, 10)).toBeCloseTo(0.9, 6);
  });
});

const now = new Date(2026, 11, 27, 20, 0), at = (days: number) => new Date(now.getTime() + days * 86_400_000);
const begun: MemoryRecord = { verseId: "john-3-16", startedAt: now.toISOString(), attempts: 0, level: "reading" };
describe("what one more time changes", () => {
  it("brings a forgotten passage back today, and an easy one much later", () => {
    const [again, hard, good, easy] = waits(begun, now);
    expect(again).toBe(0); expect(hard).toBeGreaterThanOrEqual(1); expect(good).toBeGreaterThanOrEqual(hard); expect(easy).toBeGreaterThan(good);
  });
  it("is due on its day, from midnight", () => {
    const r = said(begun, 3, now), days = daysUntil(r, now);
    expect(dueVerses([r], at(days - 1))).toHaveLength(0);
    const day = at(days); day.setHours(0, 1); expect(dueVerses([r], day)).toHaveLength(1);
  });
  it("carries an older record on: thirty days known is not begun again", () => {
    const old: MemoryRecord = { ...begun, level: "mastered", attempts: 9, lastPracticedAt: at(-31).toISOString() };
    const r = said(old, 3, now);
    expect(r.s!).toBeGreaterThan(30); expect(r.level).toBe("mastered"); expect(daysUntil(r, now)).toBeGreaterThan(30);
  });
  it("lets the light fall as the days pass and come back when it is said", () => {
    const r = said(begun, 3, now);
    expect(light(r, now)).toBe(1); expect(light(r, at(40))).toBeLessThan(light(r, at(10)));
    expect(light(said(r, 3, at(40)), at(40))).toBe(1); expect(light(undefined, now)).toBe(0);
  });
  it("does not let practice move a day that saying it has set", () => {
    const r = said(begun, 4, now); expect(practised(r, "blanks", at(1)).due).toBe(r.due);
    expect(daysUntil(practised(begun, "first-letters", now), now)).toBe(1);
  });
  it("names the day in plain words", () => {
    expect([0, 1, 3, 8, 21, 90, 365].map((n) => sayWhen(n, now))).toEqual(["today", "tomorrow", "on Wednesday", "in a week", "in 3 weeks", "in 3 months", "in a year"]);
  });
});
