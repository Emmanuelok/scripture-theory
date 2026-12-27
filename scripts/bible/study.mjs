#!/usr/bin/env node
// Lays out what stands beside the text: the Hebrew or Greek behind each word of
// the Berean Standard Bible, a dictionary of those words with every place each
// one occurs, the cross-references, and who is speaking.
//
//   node scripts/bible/study.mjs --sources=DIR
//
// DIR holds: sb/*.usfm (bsb_strongs.zip of github.com/BSB-publishing/bsb2usfm),
// os/ (github.com/openscriptures/strongs), step/ (github.com/STEPBible/STEPBible-Data),
// cross_references.txt (openbible.info, by way of github.com/scrollmapper/bible_databases)
// and CharacterVerse.txt (SIL Glyssen). Commits are in data/bibles/study/NOTICE.txt.
//
// Verses are pointed to by their place in the English grid (data/bibles/grid.json):
// Genesis 1:1 is 0, Revelation 22:21 is 31,101.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, constants } from "node:zlib";
import { chapterTitle, chapterRows } from "../../lib/bible-text.ts";
import { BOOKS, byCode, byOsis } from "./canon.mjs";
import { DATA, readBook } from "./read.mjs";

const SRC = resolve(process.argv.find((a) => a.startsWith("--sources="))?.slice(10) ?? "");
const OUT = join(DATA, "study");
const save = (name, value) => {
  const raw = Buffer.from(JSON.stringify(value));
  const br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_MODE]: 1, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
  writeFileSync(join(OUT, `${name}.json.br`), br);
  return br.length;
};
for (const d of ["words", "xrefs"]) mkdirSync(join(OUT, d), { recursive: true });

// the grid: verses in each chapter of the English numbering (the King James Version has them all)
const grid = Object.fromEntries(BOOKS.map((b) => [b.id, readBook("KJV", b.id).b.map((_, i) => Math.max(...chapterRows(readBook("KJV", b.id), i + 1).map((r) => r.v)))]));
writeFileSync(join(DATA, "grid.json"), "{\n" + Object.entries(grid).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(",\n") + "\n}\n");
const start = new Map();
let total = 0;
for (const b of BOOKS) grid[b.id].forEach((n, i) => { start.set(`${b.id} ${i + 1}`, total); total += n; });
const place = (book, c, v) => (v >= 1 && v <= (grid[book]?.[c - 1] ?? 0) ? start.get(`${book} ${c}`) + v - 1 : null);
console.log("grid", total);

/* ── words ─────────────────────────────────────────────────────────
   words/<book>: chapters → { verse: [skip, length, number, …] }. Read from the
   end of the word before: skip so many letters of the verse, take so many, and
   the word behind them is H or G number. Verse 0 is a psalm's title. */
const uses = new Map(); // "H7225" -> { n, at: Set, said: Map }
let words = 0, letters = 0, covered = 0, bytes = 0;
const tidy = (s) => s.replace(/\s+/g, " ").trim();
for (const file of readdirSync(join(SRC, "sb")).sort()) {
  const text = readFileSync(join(SRC, "sb", file), "utf8");
  const b = byCode.get(/\\id (\w{3})/.exec(text)[1]);
  const lang = b.order <= 39 ? "H" : "G";
  const lists = grid[b.id].map(() => new Map());
  let c = 0, v = 0, title = false;
  for (const line of text.split("\n")) {
    const kind = /^\\([a-z0-9]+)/.exec(line)?.[1];
    if (kind === "c") { c = Number(line.slice(3)); v = 0; continue; }
    if (!c || ["s1", "s2", "ms", "r", "h", "id", "mt1", "qa"].includes(kind) || kind?.startsWith("toc")) continue;
    title = kind === "d" && b.code === "PSA";
    const clean = line.replace(/\\f .*?\\f\*/g, "").replace(/\\x .*?\\x\*/g, "");
    for (const m of clean.matchAll(/\\v (\d+)|\\w ([^|\\]*)\|strong="([HG])(\d+)"\\w\*/g)) {
      if (m[1]) { v = Number(m[1]); continue; }
      if (m[3] !== lang) throw new Error(`${file} ${c}:${v} ${m[0]}`);
      const at = title ? 0 : v;
      if (!lists[c - 1].has(at)) lists[c - 1].set(at, []);
      lists[c - 1].get(at).push([tidy(m[2]), Number(m[4])]);
    }
  }
  const book = readBook("BSB", b.id);
  const out = lists.map((map, i) => {
    const rec = {};
    const texts = new Map(chapterRows(book, i + 1).map((r) => [r.v, r.t]));
    texts.set(0, chapterTitle(book, i + 1) ?? "");
    for (const [verse, list] of [...map].sort((a, z) => a[0] - z[0])) {
      const t = texts.get(verse);
      if (!t) throw new Error(`${b.code} ${i + 1}:${verse} has words and no text`);
      let from = 0;
      const flat = [];
      for (const [w, n] of list) {
        if (!w) continue;
        const at = t.indexOf(w, from);
        if (at < 0) throw new Error(`${b.code} ${i + 1}:${verse}: “${w}” not in “${t.slice(from, from + 60)}”`);
        flat.push(at - from, w.length, n);
        from = at + w.length;
        words++; covered += w.length;
        const k = lang + n;
        if (!uses.has(k)) uses.set(k, { n: 0, at: new Set(), said: new Map() });
        const u = uses.get(k);
        u.n++;
        u.at.add(place(b.id, i + 1, verse || 1));
        const said = w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "").toLowerCase();
        u.said.set(said, (u.said.get(said) ?? 0) + 1);
      }
      letters += t.length;
      rec[verse] = flat;
    }
    return rec;
  });
  bytes += save(`words/${b.id}`, out);
}
console.log(`words ${words}, ${uses.size} different, ${((covered / letters) * 100).toFixed(1)}% of the letters, ${(bytes / 1e6).toFixed(2)} MB`);

/* ── dictionary ─────────────────────────────────────────────────── */
const js = (f) => { const s = readFileSync(join(SRC, "os", f), "utf8"); return JSON.parse(s.slice(s.indexOf("= {") + 2, s.lastIndexOf("}") + 1)); };
const strong = { ...js("hebrew/strongs-hebrew-dictionary.js"), ...js("greek/strongs-greek-dictionary.js") };
const step = new Map();
for (const f of readdirSync(join(SRC, "step/Lexicons")).filter((n) => /^TBES[HG]/.test(n)))
  for (const line of readFileSync(join(SRC, "step/Lexicons", f), "utf8").split("\n")) {
    const p = line.split("\t");
    const m = /^([HG])0*(\d+)a?$/.exec(p[0] ?? ""); // 2617a, 2617b: the first of two words Strong counted as one
    // the first row of a number is its main sense; the meaning column is another publisher's and is not taken
    if (m && !step.has(m[1] + m[2])) step.set(m[1] + m[2], { lemma: p[3].trim().normalize("NFC"), said: p[4].trim().normalize("NFC"), morph: p[5]?.trim() ?? "", gloss: p[6]?.trim() ?? "" });
  }
const PART = { N: "noun", V: "verb", A: "adjective", Adv: "adverb", Prep: "preposition", Conj: "conjunction", Part: "particle", Neg: "negative", Intj: "interjection", Intg: "question word", Art: "article", PerP: "pronoun", RelP: "pronoun", DemP: "pronoun", PosP: "pronoun", RefP: "pronoun", ImpP: "pronoun", Cond: "conditional", Cor: "correlative", RecP: "pronoun" };
const none = [];
for (const lang of ["H", "G"]) {
  const lex = {};
  for (const k of [...uses.keys()].filter((x) => x[0] === lang).sort((a, z) => a.slice(1) - z.slice(1))) {
    const s = strong[k], t = step.get(k), u = uses.get(k);
    if (!s && !t) { none.push(k); continue; }
// Strong's whole entry: where the word comes from, then what it means
    const def = tidy([s?.derivation, s?.strongs_def].filter(Boolean).join(" ")).replace(/[{}]/g, "").replace(/\[idiom\] /g, "").replace(/^[;,. ]+|[;, ]+$/g, "");
    const morph = /^([A-Z]):([A-Za-z]+)/.exec(t?.morph ?? "");
    lex[k.slice(1)] = {
      w: (t?.lemma || s?.lemma || "").normalize("NFC").split(",")[0].trim(),
      s: (t?.said || s?.translit || s?.xlit || "").split(",")[0].replace(/\./g, "").trim(),
      g: (t?.gloss || "").replace(/^\w+: /, (x) => x).trim() || tidy(s?.strongs_def ?? "").split(/[;,]/)[0],
      ...(def ? { d: def } : {}),
      ...(morph && PART[morph[2]] ? { p: PART[morph[2]] } : {}),
      ...(/^A:/.test(t?.morph ?? "") ? { a: 1 } : {}),
      n: u.n,
      r: [...u.said].filter(([w]) => w).sort((a, z) => z[1] - a[1] || (a[0] < z[0] ? -1 : 1)).slice(0, 12),
    };
  }
  console.log(lang, Object.keys(lex).length, "entries", (save(`lexicon-${lang}`, lex) / 1e6).toFixed(2), "MB");
  const at = {};
  for (const [k, u] of uses) if (k[0] === lang) { let last = 0; at[k.slice(1)] = [...u.at].sort((a, z) => a - z).map((x) => { const d = x - last; last = x; return d; }); }
  console.log(lang, "places", (save(`places-${lang}`, at) / 1e6).toFixed(2), "MB");
}
console.log("numbers in no dictionary:", none.join(" ") || "none");

/* ── cross-references ───────────────────────────────────────────────
   xrefs/<book>: chapters → { verse: [first, verses after it, votes, …] }, most votes first. */
const per = Object.fromEntries(BOOKS.map((b) => [b.id, grid[b.id].map(() => ({}))]));
let refs = 0, dropped = 0, below = 0;
const one = (s) => { const [o, c, v] = s.split("."); const b = byOsis.get(o); return b ? [b.id, Number(c), Number(v)] : null; };
for (const line of readFileSync(join(SRC, "cross_references.txt"), "utf8").split("\n").slice(1)) {
  if (!line.trim()) continue;
  const [from, to, votes] = line.split("\t");
  if (Number(votes) < 0) { below++; continue; } // readers of openbible.info judged it wrong
  const f = one(from), [x, y] = to.split("-").map(one);
  const a = x && place(...x), z = y ? place(...y) : a;
  if (!f || place(...f) === null || a === null || z === null || z < a) { dropped++; continue; }
  (per[f[0]][f[1] - 1][f[2]] ??= []).push([a, z - a, Number(votes)]);
  refs++;
}
bytes = 0;
for (const b of BOOKS) bytes += save(`xrefs/${b.id}`, per[b.id].map((ch) => Object.fromEntries(Object.entries(ch).map(([v, l]) => [v, l.sort((p, q) => q[2] - p[2] || p[0] - q[0]).flat()]))));
console.log(`cross-references ${refs}, outside the grid ${dropped}, voted down ${below}, ${(bytes / 1e6).toFixed(2)} MB`);

/* ── who is speaking ────────────────────────────────────────────── */
/** The file's names are made for sorting ("woman, Samaritan"); these are for reading. */
function readable(who) {
  return who.split("/").map((n) => {
    n = tidy(n.replace(/\s*\((?!.*(?:\?|\bnot\b))[^)]*\)/g, "").replace(/ \d,/, ","));
    let m = /^(.+), ((?:men|people|leaders|elders|family heads|messenger|one|large force|many|some)(?: (?:of|in|from)(?: the)?))$/.exec(n);
    if (!m) m = /^(.+), (one|two|three|four|five|ten|some|many|others?|another|still another|yet another|still others|all(?: the)?|first|second|third|fourth|loud|large|powerful|whole|false|wise|dancing|Samaritan|Egyptian|Roman|Cushite)$/.exec(n);
    return m ? `${m[2]} ${m[1]}` : n;
  }).filter((n, i, l) => n && l.indexOf(n) === i);
}
const names = [], id = new Map();
const speak = {};
let said = 0;
for (const line of readFileSync(join(SRC, "CharacterVerse.txt"), "utf8").split(/\r?\n/)) {
  const p = line.split("\t");
  const b = !line.startsWith("#") && byCode.get(p[0]);
  if (!b) continue;
  const [, c, v, who, , , type] = p;
  // only what the file is sure of: a quotation spoken in the story by a named voice
  if (!["Normal", "Dialogue", "Implicit", "ImplicitWithPotentialSelfQuote"].includes(type)) continue;
  if (/^(narrator|interruption|extra|intro|BC)-|^Needs Review$|hypothetical|^scripture$/i.test(who)) continue;
  if (place(b.id, Number(c), Number(v.split("-")[0])) === null) { console.log("speaker outside the grid", line); continue; }
  const list = ((speak[b.id] ??= {})[c] ??= {})[v] ??= [];
  for (const shown of readable(who)) {
    if (!id.has(shown)) { id.set(shown, names.length); names.push(shown); }
    if (!list.includes(id.get(shown))) list.push(id.get(shown));
  }
  said++;
}
console.log(`speakers ${names.length}, ${said} verses with a voice, ${(save("speakers", { names, books: speak }) / 1e3).toFixed(0)} KB`);
