// Readers for the published files. Each returns a Map: USFM book code ->
// { chapters: { [n]: { v: {[verse]: text}, joined: [[from, to]], title?: string, blocks?: [...] } } }
// in the numbering the source itself uses. No word is changed; only markup,
// runs of white space and the pilcrow the KJV files carry are taken out.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { BOOKS, byCode, byOsis } from "./canon.mjs";

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decode = (s) =>
  s.replace(/&(#x?[0-9a-fA-F]+|\w+);/g, (m, e) =>
    e[0] === "#"
      ? String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
      : (ENT[e] ?? m));
export const squash = (s) => s.replace(/[ \t\r\n\u00a0]+/g, " ").trim();

const chap = (book, n) => (book.chapters[n] ??= { v: {}, joined: [] });

/* ── blocks → verse text ─────────────────────────────────────────── */
const NOT_TEXT = new Set(["s", "s2", "ms", "r", "d", "sp", "b"]);
/** The plain words of each verse in a list of blocks (headings left out). */
export function blockVerses(blocks) {
  const out = {};
  let v = 0;
  for (const [kind, runs] of blocks) {
    let first = true;
    for (const r of runs) {
      if (typeof r === "number") { v = r; out[v] ??= ""; continue; }
      if (NOT_TEXT.has(kind)) continue;
      const t = typeof r === "string" ? r : r[0] === "j" ? r[1] : "";
      if (!v || !t) continue;
      out[v] += (first && out[v] ? " " : "") + t;
      first = false;
    }
  }
  for (const k of Object.keys(out)) out[k] = squash(out[k]);
  return out;
}

/** Collects runs into blocks while a file is read. */
class Blocks {
  constructor() { this.list = []; this.cur = null; this.jesus = 0; }
  open(kind) { this.cur = [kind, []]; this.list.push(this.cur); }
  close() { this.cur = null; }
  verse(n) { if (!this.cur) this.open("p"); this.cur[1].push(n); }
  note(kind, text) { if (!text) return; if (!this.cur) this.open("p"); this.cur[1].push([kind, text]); }
  text(s) {
    s = decode(s).replace(/[ \t\r\n\u00a0]+/g, " ");
    if (!s) return;
    if (!this.cur) { if (!s.trim()) return; this.open("p"); }
    const runs = this.cur[1];
    const last = runs[runs.length - 1];
    if (last === undefined || typeof last === "number") s = s.replace(/^ /, "");
    if (!s) return;
    if (this.jesus) {
      if (Array.isArray(last) && last[0] === "j") last[1] += s;
      else runs.push(["j", s]);
    } else if (typeof last === "string") runs[runs.length - 1] += s;
    else runs.push(s);
  }
  done() {
    for (const [, runs] of this.list) {
      let last = runs[runs.length - 1];
      if (typeof last === "string") { last = last.trimEnd(); if (last) runs[runs.length - 1] = last; else runs.pop(); }
      runs.forEach((r, i) => { if (typeof r === "string") runs[i] = r.replace(/ {2,}/g, " "); else if (Array.isArray(r) && r[0] === "j") r[1] = r[1].replace(/ {2,}/g, " "); });
    }
    return this.list.filter(([k, r]) => r.length || k === "b");
  }
}
const fromBlocks = (book, n, blocks) => {
  const c = chap(book, n);
  c.blocks = blocks;
  c.v = blockVerses(blocks);
  const firstVerse = blocks.findIndex(([, r]) => r.some((x) => typeof x === "number"));
  const d = blocks.filter(([k], i) => k === "d" && i <= firstVerse).map(([, r]) => r.filter((x) => typeof x === "string").join("")).join(" ");
  if (d.trim()) c.title = squash(d);
};

/* ── the Berean Standard Bible reading files (made by usfm.py) ────── */
export function bsb(dir) {
  const out = new Map();
  for (const b of BOOKS) {
    const j = JSON.parse(readFileSync(join(dir, `${b.code}.json`), "utf8"));
    const book = { chapters: {} };
    // the title style also stands over Zechariah 12:1 and under Habakkuk 3:19, where the words belong to the verse
    j.chapters.forEach((blocks, i) => fromBlocks(book, i + 1, b.code === "PSA" ? blocks : blocks.map(([k, r]) => [k === "d" ? "p" : k, r])));
    out.set(b.code, book);
  }
  return out;
}

/* ── eBible.org web pages of the World English Bible ─────────────── */
const HTML_KIND = { p: "p", m: "m", nb: "m", mi: "m", pi: "p", pc: "p", q: "q1", q2: "q2", q3: "q3", qs: "qs", b: "b", d: "d", sp: "sp", s: "s", ms: "ms", li: "l", qc: "q1" };
export function ebibleHtml(dir) {
  const out = new Map();
  for (const b of BOOKS) {
    const book = { chapters: {} };
    for (let n = 1; n <= b.chapters; n++) {
      const file = join(dir, `${b.code}${String(n).padStart(b.code === "PSA" ? 3 : 2, "0")}.htm`);
      const t = readFileSync(file, "utf8");
      let main = t.slice(t.indexOf("class='chapterlabel'"));
      main = main.slice(main.indexOf("</div>") + 6).split(/<ul class='tnav'>|<div class="footnote">/)[0];
      const notes = {};
      for (const m of t.matchAll(/<p class="(f|x)" id="(FN\d+)">([\s\S]*?)<\/p>/g))
        notes[m[2]] = [m[1], squash(decode(m[3].replace(/<span class="notemark">[\s\S]*?<\/span>|<a class="notebackref"[\s\S]*?<\/a>/g, "").replace(/<[^>]+>/g, "")))];
      main = main
        .replace(/<a href="#(FN\d+)" class="notemark">[\s\S]*?<\/span><\/a>/g, "<note $1>")
        .replace(/<span class="verse" id="V(\d+)">[\s\S]*?<\/span>/g, "<vv $1>");
      const B = new Blocks();
      const spans = [];
      for (const tok of main.split(/(<[^>]+>)/)) {
        if (!tok) continue;
        if (tok[0] !== "<") { B.text(tok); continue; }
        let m;
        if ((m = /^<vv (\d+)>/.exec(tok))) B.verse(Number(m[1]));
        else if ((m = /^<note (FN\d+)>/.exec(tok))) B.note(...notes[m[1]]);
        else if ((m = /^<div class=['"]([^'"]+)/.exec(tok))) {
          if (!HTML_KIND[m[1]]) throw new Error(`${file}: ${m[1]}`);
          B.open(HTML_KIND[m[1]]);
        } else if (tok === "</div>") B.close();
        else if ((m = /^<span class=['"]([^'"]+)/.exec(tok))) { spans.push(m[1]); if (m[1] === "wj") B.jesus++; }
        else if (tok === "</span>") { if (spans.pop() === "wj") B.jesus--; }
        else if (!/^<\/?(br|a|hr)\b/.test(tok)) throw new Error(`${file}: ${tok}`);
      }
      fromBlocks(book, n, B.done());
    }
    out.set(b.code, book);
  }
  return out;
}

/* ── USFX ────────────────────────────────────────────────────────── */
const USFX_P = { ms: "ms", ms1: "ms", ms2: "ms", ms3: "ms", mr: "r", r: "r", p: "p", m: "m", pi: "p", pi1: "p", mi: "m", nb: "m", li: "l", li1: "l", li2: "l2", lh: "p", lf: "p", qa: "s2", sp: "sp", pc: "p", pmo: "p", tr: "l" };
export function usfx(file, { rich = false } = {}) {
  const t = readFileSync(file, "utf8");
  const out = new Map();
  for (const m of t.matchAll(/<book id="(\w+)">([\s\S]*?)<\/book>/g)) {
    if (!byCode.has(m[1])) continue;
    const book = { chapters: {} };
    const notes = [];
    let x = m[2].replace(/<(f|x|fe|ef)\b[^>]*>([\s\S]*?)<\/\1>/g, (_a, k, body) => {
      const s = squash(decode(body.replace(/<fr>[\s\S]*?<\/fr>|<xo>[\s\S]*?<\/xo>/g, "").replace(/<[^>]+>/g, "")));
      notes.push([k === "x" ? "x" : "f", s]);
      return `<note ${notes.length - 1}>`;
    });
    x = x.replace(/<(id|h|toc|ide|cl|cp|rem)\b[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<fig\b[\s\S]*?<\/fig>/g, "");
    let n = 0, B = null, skip = null;
    const flush = () => { if (n) fromBlocks(book, n, B.done()); };
    for (const tok of x.split(/(<[^>]+>)/)) {
      if (!tok) continue;
      if (tok[0] !== "<") { if (B && !skip) B.text(tok); continue; }
      let g;
      if ((g = /^<c id="(\d+)"/.exec(tok))) { flush(); n = Number(g[1]); B = new Blocks(); continue; }
      const name = /^<\/?(\w+)/.exec(tok)[1];
      const close = tok[1] === "/";
      const style = /style="(\w+)"/.exec(tok)?.[1] ?? /sfm="(\w+)"/.exec(tok)?.[1];
      if (name === "p" && !close && /^(mt|is|ip|ili|iot|io|im|imt|ie)/.test(style ?? "")) { skip = "p"; continue; }
      if (skip) { if (close && name === skip) skip = null; continue; }
      if (!B) continue;
      if ((g = /^<v id="([^"]+)"/.exec(tok))) {
        const r = /^(\d+)[a-z]?(?:-(\d+)[a-z]?)?$/.exec(g[1]);
        if (!r) throw new Error(`${file} ${m[1]} ${n}: ${g[1]}`);
        B.verse(Number(r[1]));
        if (r[2]) chap(book, n).joined.push([Number(r[1]), Number(r[2])]);
      } else if (name === "note") { if (rich) B.note(...notes[Number(/\d+/.exec(tok)[0])]); }
      else if (name === "p") { if (close) B.close(); else { const k = style ? USFX_P[style] : "p"; if (!k) throw new Error(`${file} p ${style}`); B.open(k); } }
      else if (name === "q") { if (close) B.close(); else { const l = /style="q(\d)/.exec(tok)?.[1] ?? /level="(\d)/.exec(tok)?.[1] ?? "1"; B.open(l === "1" ? "q1" : l === "2" ? "q2" : "q3"); } }
      else if (name === "s") { if (close) B.close(); else B.open(/style="s2|level="2/.test(tok) ? "s2" : "s"); }
      else if (name === "d") { if (close) B.close(); else B.open("d"); }
      else if (name === "b") { if (!close) { B.open("b"); B.close(); } }
      else if (name === "wj") B.jesus += close ? -1 : 1;
      // every other tag is only styling: its words stay
    }
    flush();
    for (const c of Object.values(book.chapters)) if (!rich) delete c.blocks;
    out.set(m[1], book);
  }
  return out;
}

/* ── OSIS ────────────────────────────────────────────────────────── */
export function osis(file, { rich = false } = {}) {
  const t = readFileSync(file, "utf8").replace(/<header>[\s\S]*?<\/header>/, "").replace(/<note\b[\s\S]*?<\/note>/g, "");
  const out = new Map();
  let book = null, n = 0, B = null, inVerse = false;
  const flush = () => { if (n && book) { fromBlocks(book, n, B.done()); if (!rich) delete book.chapters[n].blocks; } n = 0; };
  for (const tok of t.split(/(<[^>]+>)/)) {
    if (!tok) continue;
    if (tok[0] !== "<") { if (B && (inVerse || B.cur?.[0] === "d" || B.cur?.[0] === "s2")) B.text(tok.replace(/¶ ?/g, "")); continue; }
    const name = /^<\/?([\w:]+)/.exec(tok)?.[1];
    const close = tok[1] === "/";
    let g;
    if (name === "chapter") {
      const id = /(?:osisID|osisRef)=['"]([\w]+)\.(\d+)['"]/.exec(tok);
      if (!close && id && !/eID=/.test(tok)) {
        flush();
        const b = byOsis.get(id[1]);
        if (!b) { book = null; B = null; continue; }
        if (!out.has(b.code)) out.set(b.code, { chapters: {} });
        book = out.get(b.code); n = Number(id[2]); B = new Blocks(); inVerse = false;
      }
      continue;
    }
    if (!B) continue;
    if (name === "verse") {
      if (close || /eID=/.test(tok)) inVerse = false;
      else if ((g = /osisID=['"]\w+\.\d+\.(\d+)/.exec(tok))) { B.verse(Number(g[1])); inVerse = true; }
    } else if (name === "title") { if (close) B.close(); else B.open(/type="psalm"/.test(tok) ? "d" : "s2"); }
    else if (name === "p") { if (close) B.close(); else B.open("p"); }
    else if (name === "l") { if (close || /eID=/.test(tok)) B.close(); else B.open(/level="2"/.test(tok) ? "q2" : "q1"); }
    else if (name === "q" && /who="Jesus"/.test(tok)) B.jesus = 1;
    else if (name === "q" && /eID=/.test(tok)) B.jesus = 0;
  }
  flush();
  return out;
}

/* ── Zefania ─────────────────────────────────────────────────────── */
export function zefania(file) {
  const t = readFileSync(file, "utf8");
  const out = new Map();
  for (const m of t.matchAll(/<BIBLEBOOK bnumber="(\d+)"[^>]*>([\s\S]*?)<\/BIBLEBOOK>/g)) {
    const b = BOOKS[Number(m[1]) - 1];
    if (!b) continue;
    const book = { chapters: {} };
    for (const c of m[2].matchAll(/<CHAPTER cnumber="(\d+)"[^>]*>([\s\S]*?)<\/CHAPTER>/g))
      for (const v of c[2].matchAll(/<VERS vnumber="(\d+)"[^>]*>([\s\S]*?)<\/VERS>/g))
        chap(book, Number(c[1])).v[Number(v[1])] = squash(decode(v[2].replace(/<NOTE[\s\S]*?<\/NOTE>/g, "").replace(/<[^>]+>/g, "")));
    out.set(b.code, book);
  }
  return out;
}

/* ── Digital Bible Library copies (github.com/wldeh/bible-api) ───── */
export function dbl(dir, names) {
  const out = new Map();
  for (const folder of readdirSync(join(dir, "books"))) {
    const code = names[folder];
    if (!code) throw new Error(`${dir}: no book code for ${folder}`);
    const book = { chapters: {} };
    const cd = join(dir, "books", folder, "chapters");
    for (const f of readdirSync(cd)) {
      if (!f.endsWith(".json")) continue;
      const n = Number(f.slice(0, -5));
      const c = chap(book, n);
      const seen = new Set();
      for (const r of JSON.parse(readFileSync(join(cd, f), "utf8")).data) {
        const g = /^(\d+)[a-z]?(?:-(\d+)[a-z]?)?$/.exec(r.verse);
        if (!g) throw new Error(`${dir} ${folder} ${n}: verse ${r.verse}`);
        const k = `${r.verse}|${r.text}`;
        if (seen.has(k)) continue; // the copies list some verses twice
        seen.add(k);
        const v = Number(g[1]);
        const text = squash(r.text);
        c.v[v] = c.v[v] ? `${c.v[v]} ${text}` : text;
        if (g[2]) c.joined.push([v, Number(g[2])]);
      }
    }
    out.set(code, book);
  }
  return out;
}

/* ── CrossWire modules as JSON (github.com/scrollmapper) ─────────── */
export function crosswire(file) {
  const out = new Map();
  const j = JSON.parse(readFileSync(file, "utf8"));
  j.books.forEach((b, i) => {
    const book = { chapters: {} };
    for (const c of b.chapters) for (const v of c.verses) chap(book, c.chapter).v[v.verse] = squash(v.text.replace(/\u200b/g, "")); // an empty verse is written as one invisible space
    out.set(BOOKS[i].code, book);
  });
  return out;
}

/* ── the multilingual corpus of Christodoulopoulos (CC0) ──────────── */
const CES = { EZE: "EZK", JOE: "JOL", NAH: "NAM", SON: "SNG", MAR: "MRK", JOH: "JHN", PHI: "PHP", JAM: "JAS", "1JO": "1JN", "2JO": "2JN", "3JO": "3JN" };
export function ces(file) {
  const out = new Map();
  for (const m of readFileSync(file, "utf8").matchAll(/<seg id=["']b\.(\w{3})\.(\d+)\.(\d+)["'][^>]*>([\s\S]*?)<\/seg>/g)) {
    const code = CES[m[1]] ?? m[1];
    if (!byCode.has(code)) continue;
    if (!out.has(code)) out.set(code, { chapters: {} });
    const c = chap(out.get(code), Number(m[2]));
    // the French file marks the verse's own number, "(63:19b)", and uses a grave accent for the apostrophe
    let t = squash(decode(m[4])).replace(/[\u200e\u200f]/g, "").replace(/`/g, "’");
    const own = /^\((\d+:\d+)\w?\)/.exec(t);
    if (own) (c.labels ??= {})[Number(m[3])] = own[1];
    t = squash(t.replace(/\(\d+:\d+\w?\)/g, ""));
    c.v[Number(m[3])] = t;
  }
  return out;
}

/* ── one verse a line (github.com/BibleNLP/ebible) ───────────────── */
export function vrefLines(file, vrefFile) {
  const refs = readFileSync(vrefFile, "utf8").trimEnd().split("\n");
  const lines = readFileSync(file, "utf8").split("\n");
  const out = new Map();
  let open = null;
  refs.forEach((r, i) => {
    const m = /^(\w{3}) (\d+):(\d+)$/.exec(r.trim());
    if (!m || !byCode.has(m[1])) return;
    if (!out.has(m[1])) out.set(m[1], { chapters: {} });
    const c = chap(out.get(m[1]), Number(m[2]));
    const v = Number(m[3]);
    const t = squash(lines[i] ?? "");
    if (t === "<range>") {
      if (open && open.c === c && open.to === v - 1) { open.to = v; open.pair[1] = v; }
      return;
    }
    open = null;
    if (!t) return;
    c.v[v] = t;
    const pair = [v, v];
    open = { c, to: v, pair };
    c.joined.push(pair);
  });
  for (const b of out.values()) for (const c of Object.values(b.chapters)) c.joined = c.joined.filter(([a, z]) => z > a);
  return out;
}
export { existsSync };
