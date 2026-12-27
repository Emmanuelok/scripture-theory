#!/usr/bin/env node
// Cuts every quotation the site makes out of our own Bible files (see lib/quote.ts).
//
//   node scripts/bible/quotes.mjs          write data/quotes/*.json
//   node scripts/bible/quotes.mjs --check  only say what would change
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { BOOKS } from "./canon.mjs";
import { manifest, readBook, ROOT, rows } from "./read.mjs";
import { canon } from "../../data/bible/canon.ts";

const NAMES = new Map([["psalm", "psalms"], ["song of solomon", "songofsongs"]]);
for (const b of canon) NAMES.set(b.name.toLowerCase(), b.id);
const held = manifest();

/** "John 3:16-18 WEB in lines | from … to ~" */
export function parseKey(key) {
  const bare = / ~$/.test(key);
  key = key.replace(/ ~$/, "");
  const lines = / in lines(?= \| |$)/.test(key);
  const [head, ...rest] = key.replace(/ in lines(?= \| |$)/, "").split(/ \| /);
  const m = /^((?:[1-3] )?[A-Z][A-Za-z]+(?: of [A-Z][a-z]+)?) (\d+):(\d+)(?:[-–](?:(\d+):)?(\d+))?(?: ([A-Z][A-Z0-9]+))?$/.exec(head.trim());
  if (!m) throw new Error(`cannot read the reference in “${key}”`);
  const book = NAMES.get(m[1].toLowerCase());
  if (!book) throw new Error(`no such book in “${key}”`);
  const version = m[6] ?? "BSB";
  if (!held[version]) throw new Error(`no such Bible in “${key}”`);
  const from = { c: Number(m[2]), v: Number(m[3]) };
  const to = { c: Number(m[4] ?? m[2]), v: Number(m[5] ?? m[3]) };
  return { book, version, from, to, lines, bare, parts: rest.length ? rest.join(" | ").split(" || ") : [] };
}

/** The words of the verses named, run together; with `lines`, each line of poetry begins a new line. */
export function passage({ book, version, from, to, lines }, key = "") {
  const out = [];
  const chapters = BOOKS.find((b) => b.id === book).chapters;
  for (let c = from.c; c <= to.c; c++) {
    if (c > chapters) throw new Error(`no chapter ${c} in “${key}”`);
    const list = rows(version, book, c);
    for (const r of list) {
      if (c === from.c && (r.to ?? r.v) < from.v) continue;
      if (c === to.c && r.v > to.v) continue;
      out.push(lines ? inLines(version, book, c, r) : r.t);
    }
  }
  if (!out.length) throw new Error(`no words at “${key}”`);
  return out.join(lines ? "\n" : " ");
}
/** A verse with its line breaks, letter for letter the same length as without them. */
function inLines(version, book, c, row) {
  const page = readBook(version, book).b?.[c - 1];
  if (!page) return row.t;
  let v = 0, t = "";
  for (const [kind, runs] of page) {
    const words = !["s", "s2", "ms", "r", "d", "sp"].includes(kind);
    let first = true;
    for (const x of runs) {
      if (typeof x === "number") { v = x; continue; }
      if (!words) continue;
      const w = typeof x === "string" ? x : x[0] === "j" ? x[1] : "";
      if (v !== row.v || !w) continue;
      t += (first && t ? "\n" : "") + w;
      first = false;
    }
  }
  t = t.replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").trim();
  if (t.replace(/\n/g, " ") !== row.t) throw new Error(`${version} ${book} ${c}:${row.v} does not fall into lines`);
  return t;
}

/** Gives quotation marks back the partner they lost when the words were cut, and drops a stop that only led on to what was left out. */
export function tidy(s) {
  s = s.trim();
  for (;;) {
    const before = s;
    const open = (s.match(/“/g) ?? []).length, close = (s.match(/”/g) ?? []).length;
    if (open > close) s = s.startsWith("“") && !/”/.test(s) ? s.slice(1) : `${s}”`;
    else if (close > open) s = s.endsWith("”") && !/“/.test(s) ? s.slice(0, -1) : `“${s}`;
    else if (/^“[^“”]*”$/.test(s)) s = s.slice(1, -1); // all one speech: whoever shows it adds the marks
    const one = (s.match(/‘/g) ?? []).length, shut = (s.match(/(?<=[.,!?;])’/g) ?? []).length;
    if (one > shut && s.startsWith("‘")) s = s.slice(1);
    else if (shut > one && s.endsWith("’")) s = s.slice(0, -1);
    s = s.replace(/[,;:،؛，；：—–-]+(”?)$/, "$1").trim();
    if (s === before) return s;
  }
}

/** The words a key asks for. */
export function cutQuote(key) {
  const k = parseKey(key);
  const laid = passage(k, key);
  const text = laid.replace(/\n/g, " ");
  // the 1909 Spanish text prints the first word of a chapter in capitals
  const opening = (s) => (k.version === "RVR1909" && k.from.v === 1 ? s.replace(/^(Y )?(\p{Lu}{2,})(?= )/u, (_, y = "", w) => (y ? y + w.toLowerCase() : w[0] + w.slice(1).toLowerCase())) : s);
  const end = (s) => opening(k.bare ? s.replace(/[.!?。！？।]+([’”]*)$/, "$1") : s);
  if (!k.parts.length) return end(tidy(laid));
  let at = 0;
  const pieces = k.parts.map((part) => {
    const capital = part.startsWith("^");
    const [first, last] = part.replace(/^\^/, "").split(/\s*…\s*/);
    const a = text.indexOf(first, at);
    if (a < 0) throw new Error(`“${first}” is not in ${key.split(" | ")[0]}`);
    let z = a + first.length;
    if (last !== undefined) {
      const e = text.indexOf(last, z);
      if (e < 0) throw new Error(`“${last}” does not follow “${first}” in ${key.split(" | ")[0]}`);
      z = e + last.length;
    }
    if (/[\p{L}\p{M}]/u.test(text[a - 1] ?? "") || /[\p{L}\p{M}’]/u.test(text[z] ?? "") && /\p{L}/u.test(text[z - 1])) throw new Error(`“${part}” cuts a word in ${key.split(" | ")[0]}`);
    const stop = /^[.!?。！？।]*[’”]*/.exec(text.slice(z))[0];
    at = z;
    let s = tidy(laid.slice(a, z) + stop);
    if (capital) s = s.replace(/\p{L}/u, (x) => x.toUpperCase());
    return s;
  });
  return end(pieces.map((p, i) => (i < pieces.length - 1 ? p.replace(/[.,;:،؛。，；：]+([’”]?)$/, "$1") + "…" : p)).join(" "));
}

/* ── the code that quotes ───────────────────────────────────────── */
function* sources(dir) {
  for (const f of readdirSync(dir)) {
    if (["node_modules", ".next", ".git", "bibles", "quotes", "public"].includes(f)) continue;
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* sources(p);
    else if (/\.tsx?$/.test(f)) yield p;
  }
}
const TABLE = /import (\w+) from "@\/data\/quotes\/([\w.-]+)\.json"/g;
const CALL = /\bbible\(\s*(?:"((?:[^"\\]|\\.)*)"|`([^`$]*)`)\s*,?\s*\)/g;

/** Every table the code reads: name → { files, quotes: { key: words } }. Throws on a key that cannot be cut. */
export function collect(root = ROOT) {
  const tables = new Map();
  for (const d of ["app", "components", "data", "lib"]) for (const file of sources(join(root, d))) {
    const src = readFileSync(file, "utf8");
    const t = [...src.matchAll(TABLE)];
    if (!t.length) continue;
    if (relative(root, file) === "lib/quote.ts") continue;
    const name = t[0][2];
    const quotes = tables.get(name)?.quotes ?? {};
    for (const m of src.matchAll(CALL)) {
      const key = m[1] !== undefined ? JSON.parse(`"${m[1]}"`) : m[2];
      try { quotes[key] ??= cutQuote(key); } catch (e) { throw new Error(`${relative(root, file)}: ${e.message}`); }
    }
    tables.set(name, { files: [...(tables.get(name)?.files ?? []), relative(root, file)], quotes });
  }
  return tables;
}
export const render = (quotes) => `{\n${Object.entries(quotes).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n")}\n}\n`;
/** The table a file reads: "data/nations.ts" → "data-nations". Pages drawn on the server share one. */
export const tableName = (file) => file.replace(/\.tsx?$/, "").replace(/[[\]]/g, "").replace(/\//g, "-");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(ROOT, "data/quotes"), check = process.argv.includes("--check");
  mkdirSync(dir, { recursive: true });
  const tables = collect();
  let n = 0, changed = 0;
  for (const [name, { quotes }] of tables) {
    const file = join(dir, `${name}.json`), text = render(quotes);
    n += Object.keys(quotes).length;
    if (existsSync(file) && readFileSync(file, "utf8") === text) continue;
    changed++;
    console.log(check ? "differs" : "wrote", `${name}.json`);
    if (!check) writeFileSync(file, text);
  }
  for (const f of readdirSync(dir)) if (f.endsWith(".json") && !f.startsWith("_") && !tables.has(f.slice(0, -5))) { changed++; console.log(check ? "unused" : "removed", f); if (!check) rmSync(join(dir, f)); }
  console.log(`${n} quotations in ${tables.size} files`);
  if (check && changed) process.exit(1);
}
