#!/usr/bin/env node
// Finds Scripture somebody typed into the code instead of drawing it with lib/quote.ts.
//
//   node scripts/bible/typed.mjs          list what is not yet explained in data/quotes/_typed.json
//   node scripts/bible/typed.mjs --all    list everything found
//
// A piece counts when it stands in quotation marks, or is the text of a verse field, has five
// words or more, and nearly all of them stand in this order in one verse of an English Bible.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { corpus, ROOT } from "./read.mjs";

const BIBLES = ["BSB", "WEB", "KJV", "ASV"];
const NEAR = 0.85; // how much of a piece must stand in the verse, word after word
const VERSE_FIELD = /^(?:text|scripture|verseText|verse|fullText|anchor|sidebarQuote)$/;

export const words = (s) => s.toLowerCase().replace(/[’‘'ʼ]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);

let grams = null, verses = null;
function index() {
  if (grams) return;
  grams = new Map(); verses = [];
  for (const id of BIBLES) for (const chapters of Object.values(corpus(id))) for (const chapter of chapters) for (const t of chapter) {
    if (!t) continue;
    const w = words(t), n = verses.push(w) - 1;
    for (let i = 0; i + 3 < w.length; i++) {
      const g = w.slice(i, i + 4).join(" "), list = grams.get(g);
      if (!list) grams.set(g, [n]);
      else if (list.length < 40) list.push(n);
    }
  }
}
/** How much of these words stands in one verse, in order (0–1). */
export function likeness(piece) {
  index();
  const p = words(piece), votes = new Map();
  for (let i = 0; i + 3 < p.length; i++) for (const n of grams.get(p.slice(i, i + 4).join(" ")) ?? []) votes.set(n, (votes.get(n) ?? 0) + 1);
  let best = 0;
  for (const [n] of [...votes].sort((a, b) => b[1] - a[1]).slice(0, 5)) {
    const v = verses[n];
    let prev = new Uint16Array(v.length + 1);
    for (const w of p) {
      const cur = new Uint16Array(v.length + 1);
      for (let j = 1; j <= v.length; j++) cur[j] = w === v[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      prev = cur;
    }
    best = Math.max(best, prev[v.length] / p.length);
  }
  return best;
}

const SINGLE = /(?<![\p{L}\d])['‘]((?:[^'‘"“]|(?<=\p{L})['’](?=\p{L})|(?<=s)['’](?=\s\p{Ll}))+?)['’](?!\p{L})/gu;
const DOUBLE = /["“]([^"“”]+)["”]/g;

function* files(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) { if (!["bibles", "quotes"].includes(f)) yield* files(p); }
    else if (/\.tsx?$/.test(f)) yield p;
  }
}

/** Every piece of typed Scripture in the code: { file, line, piece, like }. */
export function typedScripture(root = ROOT) {
  const out = [];
  for (const d of ["app", "components", "data", "lib"]) for (const file of files(join(root, d))) {
    const src = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const field = (n) => { let p = n.parent; while (p && !ts.isPropertyAssignment(p) && !ts.isJsxAttribute(p) && !ts.isStatement(p)) p = p.parent; return p?.name?.getText?.() ?? ""; };
    const look = (n, text) => {
      const t = text.replace(/&(?:ldquo|rdquo|quot);/g, '"').replace(/&(?:apos|rsquo|lsquo);/g, "'").replace(/\s+/g, " ");
      const pieces = [...t.matchAll(SINGLE), ...t.matchAll(DOUBLE)].map((m) => m[1]);
      if (!pieces.length && VERSE_FIELD.test(field(n))) pieces.push(t);
      for (const piece of pieces) {
        if (words(piece).length < 5) continue;
        const like = likeness(piece);
        if (like >= NEAR) out.push({ file: relative(root, file), line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, piece: piece.trim(), like: Math.round(like * 100) / 100 });
      }
    };
    const visit = (n) => {
      if (ts.isImportDeclaration(n)) return;
      if (ts.isCallExpression(n) && n.expression.getText() === "bible") return;
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) look(n, n.text);
      else if (ts.isTemplateExpression(n)) look(n, n.head.text + n.templateSpans.map((s) => "\u0001" + s.literal.text).join(""));
      else if (ts.isJsxText(n)) look(n, n.getText());
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  return out;
}

/** The pieces that are not explained in data/quotes/_typed.json. */
export function unexplained(root = ROOT) {
  const known = JSON.parse(readFileSync(join(root, "data/quotes/_typed.json"), "utf8")).pieces;
  const said = new Set(known.map((k) => `${k.file}\n${k.words}`));
  return typedScripture(root).filter((x) => !said.has(`${x.file}\n${x.piece}`));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const list = process.argv.includes("--all") ? typedScripture() : unexplained();
  for (const x of list) console.log(`${x.file}:${x.line} ${x.like} ${x.piece}`);
  console.log(`${list.length} pieces`);
}
