import { describe, expect, it } from "vitest";
import { canon } from "@/data/bible/canon";
import { AFTER_PENTECOST, collectFor, COLLECTS } from "@/data/collects";
import { hoursCalendar, LEFT_OUT, psalmsFor, readingFor, songFor } from "@/lib/office";
import { chapterWords } from "@/lib/walk";

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 9);
const year = (y: number) => Array.from({ length: 366 }, (_, i) => day(y, 1, 1 + i)).filter((d) => d.getFullYear() === y);
const key = (c: { book: string; chapter: number }) => `${c.book} ${c.chapter}`;

describe("daily prayer", () => {
  it("prays every psalm in thirty days, and every verse of Psalm 119", () => {
    const seen = new Set<number>();
    const verses = new Set<number>();
    for (let d = 1; d <= 30; d++) for (const id of ["morning", "evening"] as const) for (const p of psalmsFor(id, day(2027, 4, d))) {
      seen.add(p.chapter);
      if (p.chapter === 119) for (let v = p.from!; v <= p.to!; v++) verses.add(v);
    }
    expect(seen.size).toBe(150);
    expect(verses.size).toBe(176);
    expect(new Set(year(2027).slice(0, 22).map((d) => psalmsFor("midday", d)[0].from)).size).toBe(22);
  });
  it("reads the Old Testament in two years and the New in one", () => {
    const old = new Set([...year(2027), ...year(2028)].flatMap((d) => readingFor("morning", d).map(key)));
    const all = canon.filter((b) => b.testament === "OT" && b.id !== "psalms").flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.id} ${i + 1}`));
    const left = Object.entries(LEFT_OUT).flatMap(([b, list]) => list.map((c) => `${b} ${c}`));
    expect(all.filter((c) => !old.has(c)).sort()).toEqual(left.sort());
    expect(left).toHaveLength(49);
    const fresh = new Set(year(2027).flatMap((d) => readingFor("evening", d).map(key)));
    const nt = canon.filter((b) => b.testament === "NT").flatMap((b) => Array.from({ length: b.chapters }, (_, i) => `${b.id} ${i + 1}`));
    expect(nt.filter((c) => !fresh.has(c))).toEqual([]);
    for (const d of year(2028)) for (const id of ["morning", "evening"] as const) {
      const r = readingFor(id, d);
      expect(r.length).toBeGreaterThan(0);
      for (const c of r) expect(chapterWords(c.book, c.chapter), key(c)).toBeGreaterThan(0);
    }
  });
  it("tells of the birth of Jesus at Christmas, every year", () => {
    for (const y of [2026, 2027, 2028]) {
      expect(readingFor("evening", day(y, 12, 24)).map(key)).toEqual(["luke 1"]);
      expect(readingFor("evening", day(y, 12, 25)).map(key)).toEqual(["luke 2"]);
      expect(readingFor("evening", day(y, 12, 8)).map(key)).toEqual(["isaiah 40"]);
    }
    expect(songFor("evening", day(2027, 1, 3))?.name).toBe("The song of Mary");
  });
  it("finds the prayer of the week for every day of forty years", () => {
    const used = new Set<string>();
    for (let y = 2020; y < 2060; y++) for (const d of year(y)) used.add(collectFor(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), 12))).text);
    for (const [k, c] of Object.entries(COLLECTS)) expect(used.has(c.text), k).toBe(true);
    for (const t of AFTER_PENTECOST) expect(used.has(t), t.slice(0, 40)).toBe(true);
    for (const t of used) expect(t.endsWith("Amen.")).toBe(true);
  });
  it("knows the great days of 2027", () => {
    const on = (m: number, d: number) => collectFor(new Date(Date.UTC(2027, m - 1, d, 12)));
    expect(on(1, 1)).toBe(COLLECTS.holyName);
    expect(on(1, 9)).toBe(COLLECTS.epiphany);
    expect(on(1, 10)).toBe(COLLECTS.epiphany1);
    expect(on(2, 7)).toBe(COLLECTS.beforeLent);
    expect(on(2, 10)).toBe(COLLECTS.ashWednesday);
    expect(on(3, 21)).toBe(COLLECTS.palmSunday);
    expect(on(3, 26)).toBe(COLLECTS.goodFriday);
    expect(on(3, 28)).toBe(COLLECTS.easterDay);
    expect(on(5, 6)).toBe(COLLECTS.ascension);
    expect(on(5, 16)).toBe(COLLECTS.pentecost);
    expect(on(5, 23)).toBe(COLLECTS.trinity);
    expect(on(11, 21).text).toBe(AFTER_PENTECOST[28]);
    expect(on(11, 28)).toBe(COLLECTS.advent1);
    expect(on(12, 25)).toBe(COLLECTS.christmas);
  });
  it("writes a calendar file other calendars can open", () => {
    const ics = hoursCalendar([{ id: "morning", name: "Morning prayer", time: "06:30" }], day(2027, 1, 5), "https://example.org/hours");
    expect(ics).toContain("DTSTART:20270105T063000");
    expect(ics.split("\r\n").every((l) => l.length <= 75)).toBe(true);
  });
});
