import { describe, expect, it } from "vitest";
import { canon } from "@/data/bible/canon";
import { readingPlans } from "@/data/readings";
import {
  addDays,
  chaptersOf,
  dateForDay,
  daysBetween,
  paceOf,
  scheduledDay,
  startForDayToday,
} from "@/lib/plan-schedule";

describe("plan calendar arithmetic", () => {
  it("counts whole days, across month, year and daylight-saving changes", () => {
    expect(daysBetween("2026-12-13", "2026-12-13")).toBe(0);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2); // US clocks change on the 8th
    expect(daysBetween("2026-10-24", "2026-10-26")).toBe(2); // EU clocks change on the 25th
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("finds the calendar day of a plan and the date of any day", () => {
    expect(scheduledDay("2026-12-01", "2026-12-13", 30)).toBe(13);
    expect(scheduledDay("2026-12-20", "2026-12-13", 30)).toBe(1); // not begun
    expect(scheduledDay("2026-01-01", "2026-12-13", 30)).toBe(30); // past the end
    expect(dateForDay("2026-12-01", 13)).toBe("2026-12-13");
    expect(startForDayToday(9, "2026-12-13")).toBe("2026-12-05");
    expect(scheduledDay(startForDayToday(9, "2026-12-13"), "2026-12-13", 30)).toBe(9);
  });

  it("reads pace gently: behind, ahead, on pace, not begun, past the end", () => {
    expect(paceOf("2026-12-01", "2026-12-13", 30, 9, 8)).toEqual({ kind: "behind", days: 4 });
    expect(paceOf("2026-12-01", "2026-12-13", 30, 15, 14)).toEqual({ kind: "ahead", days: 2 });
    expect(paceOf("2026-12-01", "2026-12-13", 30, 13, 12)).toEqual({ kind: "on-track" });
    expect(paceOf("2026-12-20", "2026-12-13", 30, 1, 0)).toEqual({ kind: "not-started", startsIn: 7 });
    expect(paceOf("2026-01-01", "2026-12-13", 30, 20, 19)).toEqual({ kind: "finished-schedule" });
    expect(paceOf("2026-01-01", "2026-12-13", 30, 30, 30)).toEqual({ kind: "on-track" });
  });
});

describe("chapters in a plan day", () => {
  const ch = (r: string) => chaptersOf(r).map((c) => `${c.bookId} ${c.chapter}`);

  it("handles chapters, chapter ranges, verse ranges and several parts", () => {
    expect(ch("John 3")).toEqual(["john 3"]);
    expect(ch("Matthew 1–2")).toEqual(["matthew 1", "matthew 2"]);
    expect(ch("John 1:19–51")).toEqual(["john 1"]);
    expect(ch("Genesis 1:1–2:3")).toEqual(["genesis 1", "genesis 2"]);
    expect(ch("Ruth 1–4; 1 Samuel 1")).toEqual(["ruth 1", "ruth 2", "ruth 3", "ruth 4", "1samuel 1"]);
    expect(ch("1 Samuel 1–3")).toEqual(["1samuel 1", "1samuel 2", "1samuel 3"]);
    expect(ch("Psalm 119")).toEqual(["psalms 119"]);
    expect(ch("Galatians")).toHaveLength(6);
    expect(ch("1–2 Thessalonians")).toEqual(["1thessalonians 1", "1thessalonians 2", "1thessalonians 3", "1thessalonians 4", "1thessalonians 5", "2thessalonians 1", "2thessalonians 2", "2thessalonians 3"]);
    expect(ch("Philemon + Hebrews 1–4")).toEqual(["philemon 1", "hebrews 1", "hebrews 2", "hebrews 3", "hebrews 4"]);
    expect(ch("2–3 John + Revelation 1–3")).toEqual(["2john 1", "3john 1", "revelation 1", "revelation 2", "revelation 3"]);
  });

  it("every day of every plan resolves to a chapter, bar the free-choice day", () => {
    const unresolved = readingPlans.flatMap((plan) =>
      plan.days.filter((d) => chaptersOf(d.reference).length === 0).map((d) => `${plan.id} ${d.day}: ${d.reference}`),
    );
    expect(unresolved).toEqual(["john 29: Pick your favorite chapter"]);
  });
});

describe("the Bible in a Year", () => {
  const plan = readingPlans.find((p) => p.id === "bible-year")!;

  it("has 365 numbered days with a time and a section title", () => {
    expect(plan.totalDays).toBe(365);
    expect(plan.days.map((d) => d.day)).toEqual(Array.from({ length: 365 }, (_, i) => i + 1));
    for (const d of plan.days) {
      expect(d.minutes).toBeGreaterThan(0);
      expect(d.minutes).toBeLessThanOrEqual(20);
      expect(d.title).not.toBe("");
      expect(d.meditation).toBeUndefined();
    }
  });

  it("reads every chapter of the canon exactly once, in order", () => {
    const expected = canon
      .slice()
      .sort((a, b) => a.order - b.order)
      .flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.id} ${i + 1}`));
    const actual = plan.days.flatMap((d) => chaptersOf(d.reference).map((c) => `${c.bookId} ${c.chapter}`));
    expect(expected.length).toBe(1189);
    expect(actual).toEqual(expected);
  });
});
