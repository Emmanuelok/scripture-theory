#!/usr/bin/env node
// Lays out who is speaking in every verse: data/bibles/study/speakers.json.br
//
//   node scripts/bible/voices.mjs --sources=DIR
//
// DIR holds CharacterVerse.txt, from Glyssen (SIL International and Faith Comes
// By Hearing, MIT licence), made for reading the Bible aloud with a cast.
//
//   names: ["God", "Jesus", …]
//   books: { john: { 3: { 16: [1] } } }
//   ends:  { john: { 3: [16, 17] } }   verses where Bibles differ on whether the speech goes on
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { spokenParts } from "../../lib/spoken-parts.ts";
import { BOOKS, byCode } from "./canon.mjs";
import { DATA, rows } from "./read.mjs";

const SRC = resolve(process.argv.find((a) => a.startsWith("--sources="))?.slice(10) ?? "");
const grid = JSON.parse(readFileSync(join(DATA, "grid.json"), "utf8"));
const inGrid = (book, c, v) => v >= 1 && v <= (grid[book]?.[c - 1] ?? 0);

/** The file's names are made for sorting ("woman, Samaritan"); these are for reading. */
function readable(who) {
  return who.split("/").map((n) => {
    n = n.replace(/\s*\((?!.*(?:\?|\bnot\b))[^)]*\)/g, "").replace(/ \d,/, ",").replace(/\s+/g, " ").trim();
    let m = /^(.+), ((?:men|people|leaders|elders|family heads|messenger|one|large force|many|some)(?: (?:of|in|from)(?: the)?))$/.exec(n);
    if (!m) m = /^(.+), (one|two|three|four|five|ten|some|many|others?|another|still another|yet another|still others|all(?: the)?|first|second|third|fourth|loud|large|powerful|whole|false|wise|dancing|Samaritan|Egyptian|Roman|Cushite)$/.exec(n);
    n = m ? `${m[2]} ${m[1]}` : n;
    // the Berean Bible prints the Name as "the LORD"
    return n.replace(/\bYahweh\b/g, "the LORD").replace(/^the LORD's angel$/, "angel of the LORD").replace(/^commander of the LORD's army$/, "commander of the LORD's army");
  }).filter((n, i, l) => n && l.indexOf(n) === i);
}

const said = new Map(); // "john 3" → verses whose words stand inside the Berean Bible's own quotation marks
const isSaid = (book, c, v) => {
  const key = `${book} ${c}`;
  if (!said.has(key)) said.set(key, new Set([...spokenParts(rows("BSB", book, c))].filter(([, parts]) => parts.some((p) => p.said)).map(([n]) => n)));
  return said.get(key).has(v);
};

const SURE = new Set(["Normal", "Dialogue", "Implicit", "ImplicitWithPotentialSelfQuote"]);
const names = [], id = new Map(), books = {}, ends = {};
/** "3" is one verse, "1-6" is six. */
const each = (v) => { const [a, z = a] = v.split("-").map(Number); return Array.from({ length: z - a + 1 }, (_, i) => a + i); };
const add = (book, c, v, who) => {
  const list = ((books[book] ??= {})[c] ??= {})[v] ??= [];
  for (const n of readable(who)) {
    if (!id.has(n)) { id.set(n, names.length); names.push(n); }
    if (!list.includes(id.get(n))) list.push(id.get(n));
  }
};
const perhaps = [];
let count = 0, carried = 0;
for (const line of readFileSync(join(SRC, "CharacterVerse.txt"), "utf8").split(/\r?\n/)) {
  const p = line.split("\t");
  const b = !line.startsWith("#") && byCode.get(p[0]);
  if (!b) continue;
  const [, c, v, who, , , type] = p;
  if (/^(narrator|interruption|extra|intro|BC)-|^Needs Review$|hypothetical|^scripture$/i.test(who)) continue;
  // A cast may give Jesus the lines of the commander in Joshua 5 or the one in crimson in Isaiah 63.
  // Christians have long read them so; the books themselves do not name Him, so neither do we.
  if (who === "Jesus" && BOOKS.indexOf(b) < 39) continue;
  if (!inGrid(b.id, Number(c), Number(v.split("-")[0]))) { console.log("speaker outside the grid", line); continue; }
  for (const n of each(v)) {
    if (type === "Potential") perhaps.push([b.id, c, n, who]);
    if (!SURE.has(type)) continue;
    add(b.id, c, n, who);
    count++;
  }
}
// "Potential": the speech may already have ended. The Berean Bible's own closing mark decides, and the page says that Bibles differ.
for (const [book, c, v, who] of perhaps) {
  if (books[book]?.[c]?.[v] || !isSaid(book, Number(c), v)) continue;
  const list = ((ends[book] ??= {})[c] ??= []);
  if (!list.includes(v)) list.push(v);
}
for (const [book, c, v, who] of perhaps) if (ends[book]?.[c]?.includes(v)) { add(book, c, v, who); carried++; }

const raw = Buffer.from(JSON.stringify({ names, books, ends }));
const br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
writeFileSync(join(DATA, "study/speakers.json.br"), br);
console.log(`${names.length} voices, ${count} lines of speech, ${carried} more where Bibles differ on the end of the speech, ${(br.length / 1e3).toFixed(0)} KB`);
console.log(Object.entries(ends).map(([b, c]) => `${b}: ${Object.entries(c).map(([n, l]) => `${n}:${l[0]}${l.length > 1 ? `-${l.at(-1)}` : ""}`).join(" ")}`).join("\n").slice(0, 3000));
