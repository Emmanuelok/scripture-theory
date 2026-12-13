#!/usr/bin/env node
/* ──────────────────────────────────────────────────────────────────
   Build data/daily-verses-text.json from data/daily-verses-refs.json.

   The verse-of-the-day list is curated by hand as references only. This
   copies each passage's wording, word for word, out of the bundled World
   English Bible (data/bible/web-corpus.json), so nothing is typed or
   paraphrased. tests/daily-verses.test.ts re-checks the output against the
   corpus, so an edit to either file that drifts fails the test suite.

   Run after changing the reference list:
     node scripts/build-daily-verses.mjs
────────────────────────────────────────────────────────────────── */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const corpus = JSON.parse(readFileSync(join(root, "data/bible/web-corpus.json"), "utf8"));
const refs = JSON.parse(readFileSync(join(root, "data/daily-verses-refs.json"), "utf8"));

/** Longest passage we accept: a verse of the day is something to carry, not a chapter. */
export const MAX_CHARS = 360;

function parse(key) {
  const m = /^([0-9a-z]+) (\d+):(\d+)(?:-(\d+))?$/.exec(key);
  if (!m) throw new Error(`Bad reference "${key}" — expected "<book id> <chapter>:<verse>[-<verse>]"`);
  const [, book, ch, a, b] = m;
  return { book, chapter: Number(ch), from: Number(a), to: Number(b ?? a) };
}

function textOf(key) {
  const { book, chapter, from, to } = parse(key);
  const rows = corpus[book]?.[chapter - 1];
  if (!rows) throw new Error(`No such chapter for "${key}"`);
  if (to < from) throw new Error(`Range runs backwards in "${key}"`);
  const parts = [];
  for (let v = from; v <= to; v++) {
    const t = rows[v - 1];
    if (!t) throw new Error(`No WEB text for verse ${v} of "${key}"`);
    parts.push(t.trim());
  }
  return parts.join(" ");
}

const keys = [...Object.values(refs.pinned), ...Object.values(refs.themes).flat()];
const seen = new Set();
const out = {};
const problems = [];
for (const key of keys) {
  if (seen.has(key)) problems.push(`Listed twice: ${key}`);
  seen.add(key);
  try {
    const text = textOf(key);
    if (text.length > MAX_CHARS) problems.push(`Too long (${text.length} chars): ${key}`);
    out[key] = text;
  } catch (e) {
    problems.push(e.message);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

writeFileSync(join(root, "data/daily-verses-text.json"), JSON.stringify(out, null, 0).replace(/","/g, '",\n"') + "\n");
console.log(`Wrote ${Object.keys(out).length} passages to data/daily-verses-text.json`);
