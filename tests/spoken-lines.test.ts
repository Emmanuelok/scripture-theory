import { describe, expect, it } from "vitest";
import { chapterBlocks, chapterRows } from "@/lib/bible-text";
import { begin, breaths, spokenLines, withoutLeadIn } from "@/lib/spoken-lines";
import { spokenParts } from "@/lib/spoken-parts";
import { readBook } from "../scripts/bible/read.mjs";
import { AFTER, DYING, LEARNED, MEMORY } from "@/data/bedside";

const plain = (s: string) => s.replace(/\s+/g, "");

describe("a passage said one line at a time", () => {
  it("is the passage, word for word, in every Bible the page offers", () => {
    for (const id of LEARNED) for (const p of [...DYING, ...AFTER, ...MEMORY]) {
      const file = readBook(id, p.book);
      const lines = spokenLines(chapterBlocks(file, p.chapter), p.from, p.to);
      const want = chapterRows(file, p.chapter).filter((r) => r.v >= p.from && r.v <= p.to).map((r) => r.t).join("");
      expect(plain(lines.map((l) => l.t).join("")), `${id} ${p.book} ${p.chapter}`).toBe(plain(want));
      expect(lines.length).toBeGreaterThan(1);
    }
  });
  it("breaks where the words pause, never inside a word", () => {
    expect(breaths("The LORD is my shepherd; I shall not want.")).toEqual(["The LORD is my shepherd; I shall not want."]);
    expect(breaths("He maketh me to lie down in green pastures: he leadeth me beside the still waters.")).toEqual(["He maketh me to lie down in green pastures:", "he leadeth me beside the still waters."]);
    for (const l of breaths("耶和华是我的牧者，我必不至缺乏。他使我躺卧在青草地上，领我在可安歇的水边。", 20)) expect(l.length).toBeLessThan(24);
  });
  it("begins the Lord's Prayer where the praying begins", () => {
    const first = (id: string) => withoutLeadIn(spokenLines(chapterBlocks(readBook(id, "matthew"), 6), 9, 13))[0].t;
    expect(first("KJV")).toMatch(/^Our Father which art in heaven/);
    expect(first("BSB")).toMatch(/^‘Our Father in heaven/);
    expect(first("RVR1909")).toMatch(/^Padre nuestro/);
    expect(first("LUT1912")).toMatch(/^Unser Vater/);
    expect(first("LSG")).toMatch(/Notre Père/);
    for (const id of LEARNED) expect(first(id).length, id).toBeGreaterThan(5);
  });
  it("can be begun by one and finished by another", () => {
    expect(begin("The LORD is my shepherd; I shall not want.")).toEqual(["The LORD is my shepherd;", "I shall not want."]);
    expect(begin("Our Father").join(" ").trim()).toBe("Our Father");
    const [a, b] = begin("he leadeth me beside the still waters.");
    expect(`${a} ${b}`).toBe("he leadeth me beside the still waters.");
  });
});

describe("what is said, told apart from the telling", () => {
  it("follows a speech across verses and loses no letter", () => {
    const file = readBook("BSB", "john");
    const rows = chapterRows(file, 3);
    const parts = spokenParts(rows);
    for (const r of rows) expect(parts.get(r.v)!.map((p) => p.t).join("")).toBe(r.t);
    expect(parts.get(3)!.find((p) => p.said)!.t).toMatch(/^“Truly, truly/);
    expect(parts.get(3)![0]).toMatchObject({ said: false });
    expect(parts.get(14)!.every((p) => p.said)).toBe(true);
  });
});
