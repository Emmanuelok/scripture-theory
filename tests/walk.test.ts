import { describe, expect, it } from "vitest";
import { readingPlans } from "@/data/readings";
import { getBook } from "@/data/bible/canon";
import { chapterBlocks, chapterRows } from "@/lib/bible-text";
import { chaptersOf } from "@/lib/plan-schedule";
import { bookFileSync } from "@/lib/server/bible/store";
import { chapterWords, fit, gospelsFrom, lay, LENGTHS, nameOf, piecesOf, psalmFor, wordsIn } from "@/lib/walk";

const pieces = (book: string, chapter: number, from?: number, to?: number) => piecesOf(book, chapter, chapterBlocks(bookFileSync("BSB", book), chapter), from, to);
const plain = (s: string) => s.replace(/\s+/g, " ").trim();
const people = [{ id: "1", name: "Ama" }, { id: "2", name: "Kofi" }];

describe("a time with God laid out to fit", () => {
  it("cuts a chapter without losing or moving a word", () => {
    for (const [book, chapter] of [["mark", 4], ["psalms", 23], ["psalms", 119], ["genesis", 1], ["romans", 8], ["isaiah", 40], ["1chronicles", 1], ["john", 7]] as const) {
      const text = pieces(book, chapter).flatMap((p) => p.lines).map((l) => l.t).join(" ");
      const all = chapterRows(bookFileSync("BSB", book), chapter).map((r) => r.t).join(" ");
      expect(plain(text), `${book} ${chapter}`).toBe(plain(all));
    }
  });
  it("keeps headings, and pieces short enough to take in", () => {
    const mark = pieces("mark", 4);
    expect(mark[0].heading).toBe("The Parable of the Sower");
    expect(mark.every((p) => p.words <= 260)).toBe(true);
    expect(pieces("john", 1, 19, 51)[0].from).toBe(19);
  });
  it("comes out close to the minutes asked for, whatever the plan and the day", () => {
    const wide: string[] = [];
    for (const plan of readingPlans) for (const d of plan.days.filter((_, i) => i % 9 === 0)) {
      const word = chaptersOf(d.reference).slice(0, 6).flatMap((c) => pieces(c.bookId, c.chapter));
      if (!word.length) continue;
      for (const minutes of LENGTHS) for (const aloud of [false, true]) {
        const psalm = pieces("psalms", psalmFor((d.day % 30) + 1, d.day % 12));
        const g = gospelsFrom(d.day, 6000, chaptersOf(d.reference).map((c) => ({ book: c.bookId, chapter: c.chapter })));
        const w = lay({ minutes, aloud, psalm, word, gospel: g.flatMap((c) => pieces(c.book, c.chapter)), verse: true, people });
        const got = w.secs / 60;
        if (got > minutes * 1.12 || got < minutes * 0.6) wide.push(`${plan.id} ${d.day} ${minutes} ${aloud}: ${got.toFixed(1)}`);
      }
    }
    expect(wide).toEqual([]);
  });
  it("says where the reading goes on, and goes on from there", () => {
    const word = pieces("genesis", 1).concat(pieces("genesis", 2), pieces("genesis", 3));
    const first = fit(word, 400);
    expect(first.rest).toBeTruthy();
    const second = fit(word.slice(first.pieces.length), 400);
    expect(second.pieces[0]).toBe(first.rest);
    expect(nameOf(first.pieces)).toMatch(/^Genesis 1:1–/);
    expect(nameOf(word)).toBe("Genesis 1–3");
  });
  it("leaves out what a person doesn't have, and never a hole", () => {
    const w = lay({ minutes: 15, aloud: false, psalm: [], word: [], gospel: [], verse: false, people: [] });
    expect(w.steps.map((s) => s.kind)).toEqual(["still", "prayer", "nation", "listen", "sent"]);
  });
  it("reads all 150 psalms in the round, and every chapter of the gospels", () => {
    const seen = new Set<number>();
    for (let m = 0; m < 12; m++) for (let d = 1; d <= 31; d++) { const n = psalmFor(d, m); expect(n).toBeGreaterThan(0); expect(n).toBeLessThanOrEqual(150); seen.add(n); }
    expect(seen.size).toBe(150);
    expect(gospelsFrom(1, 10, [{ book: "matthew", chapter: 1 }])).toEqual([{ book: "matthew", chapter: 2 }]);
    expect(new Set(Array.from({ length: 366 }, (_, i) => JSON.stringify(gospelsFrom(i + 1, 1)))).size).toBe(89);
  });
  it("knows how long every chapter is", () => {
    expect(chapterWords("psalms", 117)).toBeLessThan(45);
    expect(chapterWords("john", getBook("john")!.chapters)).toBeGreaterThan(300);
    expect(wordsIn(pieces("john", 3))).toBe(chapterWords("john", 3));
  });
});
