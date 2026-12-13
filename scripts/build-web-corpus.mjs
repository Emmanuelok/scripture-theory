#!/usr/bin/env node
// Build data/bible/web-corpus.json — the complete World English Bible as a
// compact, verse-addressable corpus.
//
// Why: the reader used to depend on a live upstream call for every chapter,
// and there was no way to search the whole Bible. With the corpus on disk the
// default translation renders instantly (and offline-first on the server),
// and /api/bible/search can scan all ~31,000 verses in a few milliseconds.
//
// Source text: the World English Bible (WEB), a public-domain modern English
// translation published by eBible.org. We never machine-translate or
// paraphrase Scripture — this script only re-shapes the published wording.
// The verse text is read from the `world-english-bible` JSON conversion of the
// eBible.org edition:
//
//   npm pack world-english-bible && tar xzf world-english-bible-*.tgz
//   node scripts/build-web-corpus.mjs ./package/json
//
// Output shape (kept tiny on purpose):
//   { "<bookId>": [ ["<verse 1>", "<verse 2>", ...],   // chapter 1
//                   [...],                             // chapter 2
//                 ], ... }
// A verse the edition omits from the main text is stored as "" so verse
// numbers stay aligned with array positions.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..");
const OUT_PATH = resolve(REPO_ROOT, "data/bible/web-corpus.json");

const srcDir = process.argv[2];
if (!srcDir) {
  console.error("usage: node scripts/build-web-corpus.mjs <path-to-world-english-bible/json>");
  process.exit(1);
}

// [our book id, chapter count, source file stem (when it differs)]
const CANON = [
  ["genesis", 50], ["exodus", 40], ["leviticus", 27], ["numbers", 36], ["deuteronomy", 34],
  ["joshua", 24], ["judges", 21], ["ruth", 4], ["1samuel", 31], ["2samuel", 24],
  ["1kings", 22], ["2kings", 25], ["1chronicles", 29], ["2chronicles", 36],
  ["ezra", 10], ["nehemiah", 13], ["esther", 10], ["job", 42], ["psalms", 150],
  ["proverbs", 31], ["ecclesiastes", 12], ["songofsongs", 8, "songofsolomon"], ["isaiah", 66],
  ["jeremiah", 52], ["lamentations", 5], ["ezekiel", 48], ["daniel", 12],
  ["hosea", 14], ["joel", 3], ["amos", 9], ["obadiah", 1], ["jonah", 4],
  ["micah", 7], ["nahum", 3], ["habakkuk", 3], ["zephaniah", 3], ["haggai", 2],
  ["zechariah", 14], ["malachi", 4],
  ["matthew", 28], ["mark", 16], ["luke", 24], ["john", 21], ["acts", 28],
  ["romans", 16], ["1corinthians", 16], ["2corinthians", 13], ["galatians", 6],
  ["ephesians", 6], ["philippians", 4], ["colossians", 4], ["1thessalonians", 5],
  ["2thessalonians", 3], ["1timothy", 6], ["2timothy", 4], ["titus", 3],
  ["philemon", 1], ["hebrews", 13], ["james", 5], ["1peter", 5], ["2peter", 3],
  ["1john", 5], ["2john", 1], ["3john", 1], ["jude", 1], ["revelation", 22],
];

const corpus = {};
let verses = 0;
let gaps = 0;

for (const [id, chapterCount, stem] of CANON) {
  const raw = JSON.parse(readFileSync(resolve(srcDir, `${stem ?? id}.json`), "utf8"));
  /** @type {Map<number, Map<number, string>>} */
  const chapters = new Map();
  for (const item of raw) {
    if (item.type !== "paragraph text" && item.type !== "line text") continue;
    const c = item.chapterNumber;
    const v = item.verseNumber;
    if (!c || !v || typeof item.value !== "string") continue;
    if (!chapters.has(c)) chapters.set(c, new Map());
    const ch = chapters.get(c);
    ch.set(v, (ch.get(v) ?? "") + item.value);
  }
  if (chapters.size !== chapterCount) {
    throw new Error(`${id}: expected ${chapterCount} chapters, found ${chapters.size}`);
  }
  const out = [];
  for (let c = 1; c <= chapterCount; c++) {
    const ch = chapters.get(c);
    if (!ch) throw new Error(`${id} ${c}: missing chapter`);
    const last = Math.max(...ch.keys());
    const row = [];
    for (let v = 1; v <= last; v++) {
      const text = (ch.get(v) ?? "").replace(/\s+/g, " ").trim();
      if (text) verses++;
      else gaps++;
      row.push(text);
    }
    out.push(row);
  }
  corpus[id] = out;
}

writeFileSync(OUT_PATH, JSON.stringify(corpus));
console.log(
  `Wrote ${OUT_PATH}\n  ${CANON.length} books · ${verses.toLocaleString()} verses · ${gaps} omitted-verse placeholders`,
);
