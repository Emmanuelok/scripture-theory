#!/usr/bin/env node
// Proves every Bible in data/bibles against the file it was made from.
//
//   node scripts/bible/check.mjs --sources=DIR [--only=ID,ID]
//
// For each Bible: the source file is the one that was built from (hash); every
// verse of the source stands in our file, letter for letter; every verse of our
// file stands in the source (or in the second copy named in the manifest); the
// files are sound by themselves (inspect.mjs); and the verses line up with the
// Berean Standard Bible, judged by the length of each verse against its
// neighbours, which catches a shifted chapter that a count cannot.
// Writes data/bibles/check.json. tests/bible-files.test.ts fails when a file has
// changed since the proof was made.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chapterRows, chapterTitle } from "../../lib/bible-text.ts";
import { BOOKS } from "./canon.mjs";
import { SOURCES, readSecond, readSource, setup } from "./build.mjs";
import { inspect } from "./inspect.mjs";
import { DATA, manifest, readBible, versions } from "./read.mjs";

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const src = arg("sources");
if (!src) { console.error("usage: node scripts/bible/check.mjs --sources=DIR [--only=ID,ID]"); process.exit(1); }
const env = setup(resolve(src));
const only = arg("only")?.split(",");
const out = join(DATA, "check.json");
const report = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : {};
const listed = manifest();
const flat = (s) => s.replace(/\s+/g, "");
const sha = (b) => createHash("sha256").update(b).digest("hex");
function sourceHash(s) {
  const at = s.kind === "bsb" ? join(env.src, "bsb") : join(env.src, s.dir ?? "", s.file ?? s.path);
  if (!statSync(at).isDirectory()) return sha(readFileSync(at));
  const h = createHash("sha256");
  for (const f of readdirSync(at).filter((n) => /\.(json|htm)$/.test(n)).sort()) h.update(f).update(readFileSync(join(at, f)));
  return h.digest("hex");
}
const PLACEHOLDER = /^(?:并于上节|併於上節|并於上節)$/;

/** Everything our file says in one book, in reading order, without spaces. */
function ours(file, chapters) {
  let s = "";
  for (let c = 1; c <= chapters; c++) {
    s += "\n" + flat(chapterTitle(file, c) ?? "");
    for (const r of chapterRows(file, c)) s += "\n" + flat(r.t);
    for (const [, , t] of file.x?.[c] ?? []) s += "\n" + flat(t);
  }
  return s;
}

/** How well the lengths of the verses follow the Berean's, chapter by chapter (1 = in step). */
function inStep(books, bsb) {
  let sum = 0, n = 0;
  const behind = [];
  for (const b of BOOKS) for (let c = 1; c <= b.chapters; c++) {
    const a = new Map(chapterRows(books.get(b.id), c).filter((r) => !r.to).map((r) => [r.v, r.t.length]));
    const z = new Map(chapterRows(bsb.get(b.id), c).map((r) => [r.v, r.t.length]));
    const at = (shift) => {
      const xs = [], ys = [];
      for (const [v, l] of a) if (z.has(v + shift)) { xs.push(l); ys.push(z.get(v + shift)); }
      if (xs.length < 8) return null;
      const mx = xs.reduce((p, q) => p + q) / xs.length, my = ys.reduce((p, q) => p + q) / ys.length;
      let xy = 0, xx = 0, yy = 0;
      xs.forEach((x, i) => { xy += (x - mx) * (ys[i] - my); xx += (x - mx) ** 2; yy += (ys[i] - my) ** 2; });
      return xx && yy ? xy / Math.sqrt(xx * yy) : null;
    };
    const zero = at(0);
    if (zero === null) continue;
    sum += zero; n++;
    const best = Math.max(at(-1) ?? -1, at(1) ?? -1);
    if (best > zero + 0.25) behind.push(`${b.code} ${c} (${zero.toFixed(2)} in place, ${best.toFixed(2)} one verse off)`);
  }
  return { mean: Number((sum / n).toFixed(3)), behind };
}

const bsb = readBible("BSB").books;
let bad = 0;
for (const v of versions()) {
  if (only && !only.includes(v.id)) continue;
  const s = SOURCES[v.id], m = listed[v.id];
  const problems = [];
  const { books, sha256 } = readBible(v.id);
  if (sha256 !== m.sha256) problems.push("our files are not the ones in the manifest");
  if (sourceHash(s) !== m.source.sha256) problems.push("the source file is not the one that was built from");
  const native = readSource(v.id, env), second = readSecond(v.id, env);
  let verses = 0, letters = 0, notCarried = 0;
  for (const b of BOOKS) {
    const book = native.get(b.code);
    const mine = ours(books.get(b.id), b.chapters), whole = mine.replaceAll("\n", "");
    let theirs = "";
    for (const c of Object.keys(book.chapters).map(Number).sort((x, y) => x - y)) {
      const ch = book.chapters[c];
      if (ch.title) {
        theirs += flat(ch.title);
        if (c <= b.chapters && !whole.includes(flat(ch.title))) problems.push(`${b.code} ${c}: the title is not in our file: “${ch.title.slice(0, 70)}”`);
      }
      for (const n of Object.keys(ch.v).map(Number).sort((x, y) => x - y)) {
        let t = ch.v[n];
        if (!t || PLACEHOLDER.test(t)) continue;
        if (s.ownLabels) t = t.replace(/^\(G?\d+[-:]\d+\) */, "");
        t = flat(t);
        theirs += t;
        verses++; letters += t.length;
        if (whole.includes(t)) continue;
        if (c > b.chapters || m.outsideThe66) { notCarried++; continue; }
        problems.push(`${b.code} ${c}:${n} of the source is not in our file: “${ch.v[n].slice(0, 70)}”`);
      }
    }
    let also = null;
    for (const line of mine.split("\n")) {
      if (!line || theirs.includes(line)) continue;
      also ??= second ? Object.values(second.get(b.code)?.chapters ?? {}).flatMap((c) => Object.values(c.v)).map(flat).join("") : "";
      if (!also.includes(line)) problems.push(`${b.code}: not in the source: “${line.slice(0, 70)}”`);
    }
  }
  if (notCarried !== (m.outsideThe66 ?? 0)) problems.push(`${notCarried} verses outside the 66 books left out, manifest says ${m.outsideThe66}`);
  const own = inspect(v, books, m, BOOKS);
  problems.push(...own.problems);
  const step = v.id === "BSB" ? { mean: 1, behind: [] } : inStep(books, bsb);
  report[v.id] = { sha256, sourceVerses: verses, sourceLetters: letters, ourVerses: own.verses, foreignLetters: own.strange, foreign: own.strangers.slice(0, 20), inStepWithBSB: step.mean, chaptersToLookAt: step.behind, problems: problems.slice(0, 40) };
  if (problems.length) bad++;
  console.log(v.id.padEnd(9), problems.length ? `${problems.length} PROBLEMS` : "proved", `${verses} source verses, ${own.verses} ours, in step ${step.mean}, look at ${step.behind.length}`);
  for (const p of problems.slice(0, 12)) console.log("   ", p);
}
writeFileSync(out, JSON.stringify(report, null, 1) + "\n");
process.exit(bad ? 1 : 0);
