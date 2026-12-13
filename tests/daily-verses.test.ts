import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import refs from "@/data/daily-verses-refs.json";
import texts from "@/data/daily-verses-text.json";
import { memoryVerses } from "@/data/memory";
import {
  DAILY_VERSES,
  PINNED_VERSES,
  allDailyVerses,
  findDailyVerse,
  recentDailyVerses,
  verseOfTheDay,
} from "@/data/daily-verses";

type Corpus = Record<string, string[][]>;
const corpus = JSON.parse(
  readFileSync(path.resolve(__dirname, "../data/bible/web-corpus.json"), "utf8"),
) as Corpus;

const DAY = 86_400_000;
const allKeys = [...Object.values(refs.pinned), ...Object.values(refs.themes).flat()];

function verses(bookId: string, chapter: number, from: number, to = from): string[] {
  return Array.from({ length: to - from + 1 }, (_, i) => `${bookId} ${chapter}:${from + i}`);
}

describe("daily verse wording", () => {
  it("copies every passage word for word from the World English Bible", () => {
    for (const key of allKeys) {
      const m = /^([0-9a-z]+) (\d+):(\d+)(?:-(\d+))?$/.exec(key);
      expect(m, key).not.toBeNull();
      const [, book, ch, a, b] = m!;
      const rows = corpus[book][Number(ch) - 1];
      const expected = rows
        .slice(Number(a) - 1, Number(b ?? a))
        .map((t) => t.trim())
        .join(" ");
      expect(expected.length, key).toBeGreaterThan(0);
      expect((texts as Record<string, string>)[key], key).toBe(expected);
    }
  });

  it("has text for exactly the listed references", () => {
    expect(Object.keys(texts).sort()).toEqual([...new Set(allKeys)].sort());
  });
});

describe("the rotation", () => {
  it("never lists the same verse twice, including the curated memory verses", () => {
    const owner = new Map<string, string>();
    for (const v of allDailyVerses()) {
      for (const one of verses(v.bookId, v.chapter, v.verse, v.verseEnd ?? v.verse)) {
        expect(owner.get(one), `${one} is in both ${owner.get(one)} and ${v.ref}`).toBeUndefined();
        owner.set(one, v.ref);
      }
    }
  });

  it("gives every verse a unique id and keeps the curated notes", () => {
    const ids = allDailyVerses().map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of memoryVerses) {
      const d = findDailyVerse(m.id);
      expect(d, m.id).toBeDefined();
      expect(d!.text).toBe(m.text);
      expect(d!.why).toBe(m.why);
      expect(d!.bookId, m.ref).not.toBe("");
    }
  });

  it("runs longer than a year", () => {
    expect(DAILY_VERSES.length).toBeGreaterThan(366);
  });

  it("brings a new verse every day, with no repeat inside a year", () => {
    const start = Date.UTC(2026, 11, 1);
    const seen = new Map<string, number>();
    let themeChanges = 0;
    for (let i = 0; i < 366; i++) {
      const v = verseOfTheDay(new Date(start + i * DAY));
      expect(seen.has(v.id), `${v.ref} repeats on day ${i} (first on day ${seen.get(v.id)})`).toBe(false);
      seen.set(v.id, i);
      if (i > 0 && verseOfTheDay(new Date(start + (i - 1) * DAY)).theme !== v.theme) themeChanges++;
    }
    // Consecutive days move between themes, apart from the tail of the longest lanes.
    expect(themeChanges).toBeGreaterThan(330);
  });

  it("keeps one verse through a UTC day", () => {
    const morning = verseOfTheDay(new Date("2027-02-10T00:00:01Z"));
    const night = verseOfTheDay(new Date("2027-02-10T23:59:59Z"));
    expect(night.id).toBe(morning.id);
  });

  it("pins the great days of the Christian year", () => {
    expect(verseOfTheDay(new Date("2027-01-01T12:00:00Z")).id).toBe(PINNED_VERSES["jan-1"].id);
    expect(verseOfTheDay(new Date("2026-12-24T12:00:00Z")).ref).toBe("Isaiah 9:6");
    expect(verseOfTheDay(new Date("2026-12-25T12:00:00Z")).ref).toBe("Luke 2:11");
    // Easter 2027 is 28 March: Good Friday the 26th, Pentecost 16 May.
    expect(verseOfTheDay(new Date("2027-03-26T12:00:00Z")).ref).toBe("Isaiah 53:5");
    expect(verseOfTheDay(new Date("2027-03-28T12:00:00Z")).ref).toBe("Matthew 28:6");
    expect(verseOfTheDay(new Date("2027-05-16T12:00:00Z")).ref).toBe("Acts 2:4");
  });

  it("lists recent days newest first", () => {
    const now = new Date("2027-02-10T15:00:00Z");
    const recent = recentDailyVerses(now, 7);
    expect(recent).toHaveLength(7);
    expect(recent[0].date).toBe("2027-02-10");
    expect(recent[6].date).toBe("2027-02-04");
    expect(recent[0].verse.id).toBe(verseOfTheDay(now).id);
  });

  it("names books the way readers write them", () => {
    expect(findDailyVerse("psalm-27-1")?.ref).toBe("Psalm 27:1");
    expect(findDailyVerse("1-john-4-19")?.ref).toBe("1 John 4:19");
    expect(findDailyVerse("isaiah-55-8-9")?.ref).toBe("Isaiah 55:8–9");
  });
});
