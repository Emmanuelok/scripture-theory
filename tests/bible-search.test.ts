import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { canon } from "@/data/bible/canon";
import {
  buildIndex,
  highlightRuns,
  normalizeText,
  parseQuery,
  searchBible,
  MAX_QUERY_LENGTH,
  type Corpus,
} from "@/lib/bible-search";

// A hand-sized corpus: book id → chapters → verses.
const tiny: Corpus = {
  genesis: [["In the beginning, God created the heavens and the earth.", "The earth was formless and empty."]],
  psalms: [
    ["Blessed is the man who doesn’t walk in the counsel of the wicked."],
    ["Yahweh is my shepherd; I shall lack nothing.", "He leads me beside still waters."],
  ],
  john: [
    [
      "In the beginning was the Word, and the Word was with God, and the Word was God.",
      "",
      "Whoever believes in him has living water. The water is given freely.",
      "A river of water, clear and living, flowed out.",
    ],
  ],
};
const index = buildIndex(tiny);

describe("normalizeText", () => {
  it("lower-cases, drops apostrophes and turns punctuation into spaces", () => {
    expect(normalizeText("God’s Word — it's LIVING!")).toBe("gods word its living");
  });
});

describe("parseQuery", () => {
  it("separates quoted phrases from loose words", () => {
    expect(parseQuery('"living water" river')).toEqual({ terms: ["river"], phrases: ["living water"] });
  });
  it("accepts typographic quotes", () => {
    expect(parseQuery("“still waters”").phrases).toEqual(["still waters"]);
  });
  it("de-duplicates words and ignores a stray single letter", () => {
    expect(parseQuery("Word word a WORD").terms).toEqual(["word"]);
  });
  it("caps how much of a runaway query it will consider", () => {
    const long = Array.from({ length: 40 }, (_, i) => `term${i}`).join(" ");
    expect(parseQuery(long).terms.length).toBeLessThanOrEqual(8);
    expect(searchBible(index, "x".repeat(500)).query.length).toBe(MAX_QUERY_LENGTH);
  });
});

describe("searchBible", () => {
  it("returns nothing for an empty query", () => {
    const r = searchBible(index, "   ");
    expect(r.total).toBe(0);
    expect(r.hits).toEqual([]);
  });

  it("requires every word, in any order", () => {
    const r = searchBible(index, "water living");
    expect(r.hits.map((h) => `${h.book} ${h.chapter}:${h.verse}`)).toEqual(["john 1:3", "john 1:4"]);
    expect(searchBible(index, "water shepherd").total).toBe(0);
  });

  it("ranks the words-in-a-row match above a scattered one", () => {
    const r = searchBible(index, "living water");
    expect(r.hits[0].verse).toBe(3);
    expect(r.hits[0].score).toBeGreaterThan(r.hits[1].score);
  });

  it("matches word prefixes, never the middle of a word", () => {
    expect(searchBible(index, "believ").total).toBe(1);
    expect(searchBible(index, "eginning").total).toBe(0);
  });

  it("treats a quoted phrase as exact", () => {
    expect(searchBible(index, '"living water"').total).toBe(1);
    expect(searchBible(index, '"water living"').total).toBe(0);
  });

  it("keeps the real verse number when a verse slot is empty", () => {
    // John 1:2 is blank in the fixture; the next verse must still be 1:3.
    const r = searchBible(index, "believes");
    expect(r.hits[0]).toMatchObject({ book: "john", bookName: "John", chapter: 1, verse: 3 });
  });

  it("ignores apostrophes on both sides", () => {
    expect(searchBible(index, "doesnt walk").total).toBe(1);
    expect(searchBible(index, "doesn't walk").total).toBe(1);
  });

  it("filters by testament and by book, but still counts every book", () => {
    const all = searchBible(index, "beginning");
    expect(all.total).toBe(2);
    expect(all.byTestament).toEqual({ OT: 1, NT: 1 });

    const nt = searchBible(index, "beginning", { testament: "NT" });
    expect(nt.hits.map((h) => h.book)).toEqual(["john"]);
    expect(nt.totalAll).toBe(2);
    expect(nt.byBook.map((b) => b.book)).toEqual(["genesis", "john"]);

    expect(searchBible(index, "beginning", { book: "genesis" }).total).toBe(1);
    expect(searchBible(index, "beginning", { book: "not-a-book" }).total).toBe(0);
  });

  it("pages through results", () => {
    const first = searchBible(index, "the", { limit: 2 });
    const second = searchBible(index, "the", { limit: 2, offset: 2 });
    expect(first.hits).toHaveLength(2);
    expect(first.total).toBeGreaterThan(2);
    expect(second.hits[0]).not.toEqual(first.hits[0]);
  });

  it("lists books in canonical order whatever order the corpus is in", () => {
    expect(index.books.map((b) => b.id)).toEqual(["genesis", "psalms", "john"]);
  });
});

describe("highlightRuns", () => {
  it("marks matched words and loses none of the verse", () => {
    const text = "Whoever believes in him has living water.";
    const runs = highlightRuns(text, ["believ", "water"]);
    expect(runs.map((r) => r.text).join("")).toBe(text);
    expect(runs.filter((r) => r.hit).map((r) => r.text)).toEqual(["believes", "water"]);
  });
  it("returns the verse untouched when there is nothing to mark", () => {
    expect(highlightRuns("Jesus wept.", [])).toEqual([{ text: "Jesus wept.", hit: false }]);
  });
});

describe("the bundled World English Bible", () => {
  const corpus = JSON.parse(
    readFileSync(path.resolve(__dirname, "../data/bible/web-corpus.json"), "utf8"),
  ) as Corpus;
  const web = buildIndex(corpus);

  it("holds every chapter of every book in the canon", () => {
    expect(Object.keys(corpus)).toHaveLength(66);
    for (const b of canon) {
      expect(corpus[b.id], b.id).toBeDefined();
      expect(corpus[b.id].length, b.id).toBe(b.chapters);
    }
    expect(Object.values(corpus).reduce((n, chapters) => n + chapters.length, 0)).toBe(1189);
  });

  it("finds John 3:16 by its words", () => {
    const r = searchBible(web, "God so loved the world");
    expect(r.hits[0]).toMatchObject({ book: "john", chapter: 3, verse: 16 });
    expect(r.hits[0].text).toMatch(/^For God so loved the world/);
  });

  it("finds words across both testaments, and a quoted phrase exactly", () => {
    // Loose words match by prefix, so Jeremiah's "living waters" counts…
    const loose = searchBible(web, "living water");
    expect(loose.byTestament.OT).toBeGreaterThan(0);
    expect(loose.byTestament.NT).toBeGreaterThan(0);
    expect(loose.hits.some((h) => h.book === "jeremiah" && h.chapter === 2 && h.verse === 13)).toBe(true);

    // …while the quoted phrase is whole-word exact.
    const exact = searchBible(web, '"living water"');
    expect(exact.total).toBeLessThan(loose.total);
    expect(exact.hits.some((h) => h.book === "john" && h.chapter === 4)).toBe(true);
    for (const h of exact.hits) expect(h.text.toLowerCase()).toMatch(/living water\b/);
  });
});
