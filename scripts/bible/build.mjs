#!/usr/bin/env node
// Lays every Bible we hold out as one small compressed file per book.
//
//   node scripts/bible/build.mjs --sources=/path/to/downloads [--only=BSB,WEB]
//
// The downloads are listed, with the exact commit of each, in SOURCES below
// (scripts/bible/fetch.sh downloads them). Verse text is copied, never
// edited; scripts/bible/check.mjs then proves every file against its source.
//
// data/bibles/<ID>/<book>.json.br holds { v, t?, j?, l?, h?, x?, b? }:
//   v  chapters of verses in English numbering ("" = this edition has no text there)
//   t  psalm titles        j  verses printed as one: [first, last]
//   l  the verse's own name in this edition, where that differs ("51:3")
//   h  section headings: [before verse, text]
//   p  a verse whose words this edition prints at another: { 16: { 25: "14:24" } }
//   x  verses this edition has and English numbering does not: [own name, after verse, text]
//   b  the full page (paragraphs, poetry, notes, words of Jesus) in place of v, t and h
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, constants } from "node:zlib";
import * as S from "./sources.mjs";
import * as N from "./numbering.mjs";
import { BOOKS } from "./canon.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "../..");
export const OUT = join(ROOT, "data/bibles");
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);

const EB = "github.com/BibleNLP/ebible", EB24 = "062b7b4e5b970493d1ef94f7b3bfce76052e7361", EB23 = "b9b126cc8d269b70d7b2c113b0823a6079c5302a";
const OB = "github.com/seven1m/open-bibles", OBC = "3c3298f0e12b14f279c3080851e07745d8403d0a";
const DBL = "github.com/wldeh/bible-api", DBLC = "1d6987e268fcadb1e96ceb487e3d365a5e837f4a";
const CC = "github.com/christos-c/bible-corpus", CCC = "44e5fca1bfb369a5da2ee23ebc6f421c88489c5c";
const SW = "github.com/scrollmapper/bible_databases", SWC = "59b18c5af5845728c275d5b7178ad0d024172b1f";
const ob = (path, kind, o = {}) => ({ repo: OB, commit: OBC, path, kind, dir: "open-bibles", ...o });
const eb = (path, commit, mend) => ({ repo: EB, commit, path: `corpus/${path}.txt`, kind: "vref", dir: commit === EB24 ? "c0724" : "c24", file: `${path}.txt`, mend });
/** Where each text comes from. `mend` names the second copy that supplies a verse the first one lost or ran together. */
export const SOURCES = {
  ...JSON.parse(readFileSync(join(HERE, "project-sources.json"), "utf8")),
  BSB: { repo: "github.com/BSB-publishing/bsb2usfm", commit: "release latest, 27 Dec 2026 (BSB 5.2)", path: "bsb_usfm.zip", kind: "bsb", rich: true },
  WEB: { repo: "github.com/TehShrike/world-english-bible", commit: "68669ba3be9719ae4d1135b19d9e0b6587b7c356", path: "html/", kind: "html", dir: "web-src", rich: true },
  KJV: ob("eng-kjv.osis.xml", "osis", { rich: true }),
  ASV: ob("eng-asv.zefania.xml", "zefania"),
  YLT: { repo: SW, commit: SWC, path: "sources/en/YLT/YLT.json", kind: "crosswire", dir: "sm/YLT", file: "YLT.json" },
  DARBY: ob("eng-darby.zefania.xml", "zefania", { braceTitles: true }),
  DRA: ob("eng-dra.usfx.xml", "usfx", { scheme: "vul" }),
  RVR1909: ob("spa-rv1909.usfx.xml", "usfx", { cuts: "RVR1909" }),
  VBL: ob("spa-vbl.usfx.xml", "usfx", { rich: true }),
  ALMEIDA: ob("por-arc1911.usfx.xml", "usfx", { headings: true }),
  NBV: ob("por-onbv.usfx.xml", "usfx", { rich: true }),
  LSG: { repo: CC, commit: CCC, path: "bibles/French.xml", kind: "ces", dir: "", file: "cc-French.xml" },
  LUT1912: ob("deu-luther1912.osis.xml", "osis", { scheme: "org" }),
  SYNODAL: ob("rus-synodal.zefania.xml", "zefania", { scheme: "org", ownLabels: true, bars: true }),
  VULGATE: ob("lat-clementine.usfx.xml", "usfx", { scheme: "vul" }),
  CUV: ob("chi-cuv-simp.usfx.xml", "usfx"),
  CUVT: ob("chi-cuv.usfx.xml", "usfx"),
  SVD: eb("arb-arb-vd", EB23, "cc:Arabic"),
  HCV: eb("hin-hincv", EB24, "hi-ohss"),
  NENO: eb("swh-swhonen", EB23, "swh-onen"),
  TWIAS: eb("twi-twiasante", EB24, "tw-wasna"),
  TWIAK: eb("twi-twi", EB23, "tw-wakna"),
  EWE: eb("ewe-ewe", EB23, "ee-oal"),
  HAUSA: eb("hau-hausa", EB23, "ha-bsrk"),
  YORUBA: eb("yor-yor", EB23, "yo-oycb"),
  IGBO: eb("ibo-ibo", EB24, "ig-biuo"),
  LINGALA: { ...eb("lin-lin", EB23, "ln-smnb"), native: "org" },
  LUGANDA: eb("lug-lug", EB23, "lg-olcb"),
  CHICHEWA: eb("nya-nya", EB23, "ny-tccl"),
  SHONA: eb("sna-sna", EB24, "sn-bdrsc"),
  NDEBELE: eb("nde-nde", EB24, "nd-oben"),
  GIKUYU: eb("kik-kik", EB23, "ki-kgnk"),
  DHOLUO: eb("luo-luo", EB23, "luo-onlt"),
  OROMO: eb("gaz-gaz", EB24, "gaz-habh"),
  MG1865: { repo: SW, commit: SWC, path: "sources/mg/Mg1865/Mg1865.json", kind: "crosswire", dir: "sm/Mg1865", file: "Mg1865.json", scheme: "org" },
  BENGALI: eb("ben-benobcv", EB24, "bn-obss"),
  TAMIL: eb("tam-tamtcv", EB24, "ta-IN-otcv"),
  PCB: eb("pes-pesopcb", EB24, "pes-opcb"),
  VIET: eb("vie-vieovcb", EB23, "vi-ovcb"),
  ADB1905: ob("tgl-tagalog.osis.xml", "osis"),
};
/** Where the 1909 Spanish edition begins the verses our copy runs together. */
const CUTS = {
  RVR1909: {
    "NUM 13:33": ["También vimos allí gigantes"], "NUM 30:16": ["Estas son las ordenanzas"], "JDG 14:20": ["Y la mujer de Samsón"],
    "1SA 20:42": ["Y él se levantó y fuése"], "1SA 24:22": ["Entonces David juró"], "1KI 22:53": ["Porque sirvió á Baal"],
    "1CH 21:30": ["Mas David no pudo"], "HOS 12:14": ["Enojado ha Ephraim"], "JON 2:10": ["Y mandó Jehová"],
    "JOB 39:30": ["Ella habita", "Desde allí acecha", "Sus pollos chupan", "A más de eso", "¿Es sabiduría", "Y respondió Job", "He aquí que yo soy vil", "Una vez hablé"],
  },
};
const PLACEHOLDER = /^(?:并于上节|併於上節|并於上節)$/;
// notes that close a letter in old printings ("written from Philippi ..."): kept, but not as the apostle's words
const SUBSCRIPTION = /\s+((?:La (?:primera |segunda )?Epístola|Fué escrita|Escrita|Enviada|Para los|A Filemón fué|Escrito)[^.]*(?:fué (?:escrita|enviada)|Roma|Corinto|Filipos|Italia|Atenas|Laodicea|Nicópolis)[^¶]*)$/u;

const refOf = (b, c, v) => `${b} ${c}:${v}`;
const split = (r) => { const m = /^(\w{3}) (\d+):(\d+)$/.exec(r); return [m[1], Number(m[2]), Number(m[3])]; };

export function setup(src) {
  const M = join(src, "ebible/metadata");
  const vrs = Object.fromEntries(["eng", "org", "vul"].map((n) => [n, N.readVrs(M, n)]));
  const names = JSON.parse(readFileSync(join(HERE, "dbl-books.json"), "utf8"));
  return { src, M, vrs, counts: N.readCounts(M, "eng"), names };
}

/** The verses of one source, in that source's own numbering. */
export function readSource(id, env) {
  const books = readPublishedFile(id, env);
  const mark = SOURCES[id].emptyMark;
  if (mark) for (const book of books.values()) for (const ch of Object.values(book.chapters)) {
    for (const verse in ch.v) if (ch.v[verse] === mark) ch.v[verse] = "";
  }
  return books;
}
function readPublishedFile(id, env) {
  const s = SOURCES[id];
  const at = join(env.src, s.dir ?? "", s.file ?? s.path);
  switch (s.kind) {
    case "bsb": return S.bsb(join(env.src, "bsb"));
    case "html": return S.ebibleHtml(at);
    case "osis": return S.osis(at, { rich: s.rich });
    case "zefania": {
      const books = S.zefania(at);
      for (const book of books.values()) for (const ch of Object.values(book.chapters)) {
        // Darby's psalm titles stand in braces at the head of verse 1
        const m = s.braceTitles && /^\{([^}]*)\} */.exec(ch.v[1] ?? "");
        if (m) { ch.title = m[1]; ch.v[1] = ch.v[1].slice(m[0].length); }
        // the Russian file puts a bar before each passage that stands only in the Greek
        if (s.bars) for (const v of Object.keys(ch.v)) ch.v[v] = ch.v[v].replace(/\s*\|\s*/g, " ").trim();
      }
      return books;
    }
    case "usfx": return S.usfx(at, { rich: s.rich || s.headings });
    case "crosswire": return S.crosswire(at);
    case "ces": return S.ces(at);
    case "vref": return S.vrefLines(at, join(env.src, "vref.txt"));
  }
  throw new Error(s.kind);
}
/** The second copy named in `mend`. */
export function readSecond(id, env) {
  const m = SOURCES[id].mend;
  if (!m) return null;
  if (m.startsWith("cc:")) return S.ces(join(env.src, `cc-${m.slice(3)}.xml`));
  const folders = Object.fromEntries(Object.entries(env.names[m]).map(([code, [folder]]) => [folder, code]));
  return S.dbl(join(env.src, "wldeh/bibles", m), folders);
}

/** One Bible laid out in English numbering. */
export function layOut(id, env) {
  const s = SOURCES[id];
  const native = readSource(id, env);
  const fixFile = join(HERE, "numbering", `${id}.txt`);
  const fixes = existsSync(fixFile) ? N.parseFixes(readFileSync(fixFile, "utf8").trim().split("\n")) : new Map();
  const mended = [];
  // 1. undo what a source ran together, before renumbering
  for (const [ref, begins] of Object.entries(CUTS[s.cuts] ?? {})) {
    const [b, c, v] = split(ref);
    const ch = native.get(b).chapters[c];
    const parts = N.cut(ch.v[v], [[v, ch.v[v].slice(0, 30)], ...begins.map((t, i) => [v + 1 + i, t])]);
    if (!parts) throw new Error(`${id} ${ref}: could not cut`);
    Object.assign(ch.v, parts);
  }
  // 2. native -> English
  const scheme = s.kind === "vref" ? "org" : (s.scheme ?? "eng");
  const eng = N.toEnglish(scheme, env.vrs, env.counts, fixes);
  const out = new Map(BOOKS.map((b) => [b.code, { slots: new Map(), titles: {}, extras: {}, point: {} }]));
  const slot = (ref) => { const [b, c, v] = split(ref); const m = out.get(b).slots; const k = `${c}:${v}`; if (!m.has(k)) m.set(k, []); return m.get(k); };
  for (const b of BOOKS) {
    const bk = native.get(b.code);
    if (!bk) throw new Error(`${id}: no ${b.code}`);
    let lastEng = [1, 0];
    for (const c of Object.keys(bk.chapters).map(Number).sort((x, y) => x - y)) {
      const ch = bk.chapters[c];
      const spans = new Map(ch.joined.map(([a, z]) => [a, z]));
      // the Chinese files write "joined to the verse above" where a verse has no words of its own
      for (const v of Object.keys(ch.v).map(Number).sort((x, y) => x - y)) if (PLACEHOLDER.test(ch.v[v])) {
        let a = v - 1;
        while (a > 0 && !ch.v[a]) a--;
        ch.v[v] = "";
        spans.set(a, v);
      }
      for (const v of Object.keys(ch.v).map(Number).sort((x, y) => x - y)) {
        let text = ch.v[v];
        let own = ch.labels?.[v] ?? `${c}:${v}`;
        if (s.ownLabels) { const m = /^\(G?(\d+)[-:](\d+)\) */.exec(text); if (m) { own = m[1] + ":" + m[2]; text = text.slice(m[0].length); } }
        const targets = [];
        for (let i = v; i <= (spans.get(v) ?? v); i++) for (const r of eng(refOf(b.code, c, i))) if (!targets.includes(r)) targets.push(r);
        if (!text) continue;
        if (targets.length === 0) {
          // a verse outside the English numbering, inside a chapter that has one
          if (c <= b.chapters) (out.get(b.code).extras[lastEng[0]] ??= []).push([own, lastEng[1], text]);
          else out.get(b.code).more = (out.get(b.code).more ?? 0) + 1;
          continue;
        }
        if (targets.every((r) => r.endsWith(":0"))) {
          const [, tc] = split(targets[0]);
          const t = out.get(b.code).titles;
          t[tc] = t[tc] ? `${t[tc]} ${text}` : text;
          continue;
        }
        let real = targets.filter((r) => !r.endsWith(":0")).sort((x, y) => { const p = split(x), q = split(y); return p[1] - q[1] || p[2] - q[2]; });
        lastEng = split(real[real.length - 1]).slice(1);
        // words that run over a chapter's end stand in the later chapter, with a pointer in the earlier one
        const final = lastEng[0];
        for (const r of real) if (split(r)[1] !== final) (out.get(b.code).point[split(r)[1]] ??= {})[split(r)[2]] = lastEng.join(":");
        real = real.filter((r) => split(r)[1] === final);
        slot(real[0]).push({ text, own, to: real.slice(1) });
      }
      if (ch.title && !out.get(b.code).titles[c]) out.get(b.code).titles[c] = ch.title;
    }
  }
  // 3. put back what the one-verse-a-line files lost or ran together
  const second = readSecond(id, env);
  if (second) {
    const put = (b, c, v, text) => { const l = slot(refOf(b, c, v)); l.length = 0; l.push({ text, own: `${c}:${v}`, to: [] }); };
    for (const [b, c, pair] of [["NEH", 7, [68, 69]], ["PSA", 13, [5, 6]], ["ISA", 64, [1, 2]], ["ACT", 19, [40, 41]]]) {
      if (s.native === "org") break;
      const l = slot(refOf(b, c, pair[0]));
      const other = slot(refOf(b, c, pair[1]));
      const both = [...l, ...other].map((x) => x.text).join(" ");
      if (l.length && other.length && !l[0].to.length) continue;
      const m = second.get(b)?.chapters[c]?.v ?? {};
      if (!m[pair[0]] || !m[pair[1]]) continue;
      const parts = N.cut(both, pair.map((v) => [v, m[v]]));
      if (!parts || !parts[pair[1]]) continue;
      put(b, c, pair[0], parts[pair[0]]); put(b, c, pair[1], parts[pair[1]]);
      mended.push(`${b} ${c}:${pair[0]}-${pair[1]} cut apart where the second copy does`);
    }
    if (s.native !== "org" && !slot("2CO 13:14").length) {
      const t = second.get("2CO")?.chapters[13]?.v[14];
      if (t) { put("2CO", 13, 14, t); mended.push("2CO 13:14 taken from the second copy"); }
    }
  }
  if (s.braceTitles) mended.push("psalm titles, printed in braces at the head of verse 1 in the file, stand as titles");
  if (s.emptyMark) mended.push("A stand-alone " + s.emptyMark + " in the source marks an omitted verse, shown as a gap.");
  if (s.bars) mended.push("bar marks before the passages that stand only in the Greek are left out; their square brackets are kept");
  if (id === "SVD") mended.push("2CO 13:14 stands without vowel marks, as the second copy prints it");
  // 4. arrays
  const books = new Map();
  const absent = [], joinedList = [];
  let verses = 0, extras = 0, more = 0;
  for (const b of BOOKS) {
    const o = out.get(b.code);
    const rec = { v: [] };
    const labels = {}, joined = {};
    for (let c = 1; c <= b.chapters; c++) {
      const grid = env.counts.get(`${b.code} ${c}`) - (b.code === "3JN" || (b.code === "REV" && c === 12) ? 1 : 0);
      const own = [...o.slots.keys()].filter((k) => k.startsWith(`${c}:`)).map((k) => Number(k.split(":")[1]));
      const n = Math.max(grid, ...own);
      const row = new Array(n).fill(""), lab = {}, jo = [];
      const covered = new Set();
      for (let v = 1; v <= n; v++) {
        const l = o.slots.get(`${c}:${v}`);
        if (!l?.length) continue;
        row[v - 1] = l.map((x) => x.text).join(" ");
        const to = l.flatMap((x) => x.to).map(split);
        const last = Math.max(v, ...to.filter(([, tc]) => tc === c).map(([, , tv]) => tv));
        if (last > v && !o.slots.get(`${c}:${last}`)?.length) { jo.push([v, last]); for (let i = v; i <= last; i++) covered.add(i); }
        const names = l.map((x) => x.own);
        const name = names.length > 1 ? `${names[0]}–${names[names.length - 1].split(":")[0] === names[0].split(":")[0] ? names[names.length - 1].split(":")[1] : names[names.length - 1]}` : names[0];
        if (name !== `${c}:${v}`) lab[v] = name;
        verses++;
      }
      if (["WEB", "WEBBE", "BPM"].includes(id) && b.code === "ROM" && c === 16) o.point[16] = { 25: "14:24", 26: "14:25", 27: "14:26" };
      // a verse whose words are here all the same, because another verse carries them too
      for (const [v, at] of Object.entries(o.point[c] ?? {})) { if (row[v - 1]) delete o.point[c][v]; else { covered.add(Number(v)); joinedList.push(`${b.code} ${c}:${v}=${at}`); } }
      if (o.point[c] && !Object.keys(o.point[c]).length) delete o.point[c];
      for (let v = 1; v <= grid; v++) if (!row[v - 1] && !covered.has(v)) absent.push(`${b.code} ${c}:${v}`);
      rec.v.push(row);
      if (Object.keys(lab).length) labels[c] = lab;
      if (jo.length) { joined[c] = jo; for (const [a, z] of jo) joinedList.push(`${b.code} ${c}:${a}-${z}`); }
    }
    if (Object.keys(o.titles).length && b.code === "PSA") rec.t = o.titles;
    if (Object.keys(joined).length) rec.j = joined;
    if (Object.keys(labels).length) rec.l = labels;
    if (Object.keys(o.point).length) rec.p = o.point;
    if (Object.keys(o.extras).length) { rec.x = o.extras; for (const l of Object.values(o.extras)) extras += l.length; }
    more += o.more ?? 0;
    const bk = native.get(b.code);
    if (s.headings) {
      const h = {};
      for (let c = 1; c <= b.chapters; c++) {
        const list = [];
        let pending = [];
        for (const [k, runs] of bk.chapters[c]?.blocks ?? []) {
          if (k === "s" || k === "s2") { pending.push(runs.filter((r) => typeof r === "string").join("")); continue; }
          const first = runs.find((r) => typeof r === "number");
          if (first && pending.length) { const e = eng(refOf(b.code, c, first))[0]; const v = e ? split(e)[2] : first; for (const t of pending) if (t) list.push([v, t]); pending = []; }
        }
        if (list.length) h[c] = list;
      }
      if (Object.keys(h).length) rec.h = h;
    }
    if (s.rich) {
      rec.b = [];
      for (let c = 1; c <= b.chapters; c++) {
        const seen = new Set();
        rec.b.push((bk.chapters[c]?.blocks ?? []).map(([k, runs]) => [k, runs.flatMap((r) => {
          if (typeof r !== "number") return [r];
          const e = split(eng(refOf(b.code, c, r))[0]);
          if (e[1] !== c) throw new Error(`${id} ${b.code} ${c}:${r}`);
          if (seen.has(e[2])) return [" "];
          seen.add(e[2]);
          return [e[2]];
        })]));
      }
      const check = rec.b.map((bl) => S.blockVerses(bl));
      rec.v.forEach((row, i) => row.forEach((t, j) => { if ((check[i][j + 1] ?? "") !== t) throw new Error(`${id} ${b.code} ${i + 1}:${j + 1}\n${check[i][j + 1]}\n${t}`); }));
      delete rec.v; delete rec.t;
    }
    books.set(b.id, rec);
  }
  return { books, verses, absent, joined: joinedList, extras, more, mended };
}

const sha = (b) => createHash("sha256").update(b).digest("hex");
function sourceHash(id, env) {
  const s = SOURCES[id];
  const at = s.kind === "bsb" ? join(env.src, "bsb") : join(env.src, s.dir ?? "", s.file ?? s.path);
  if (!statSync(at).isDirectory()) return sha(readFileSync(at));
  const h = createHash("sha256");
  for (const f of readdirSync(at).filter((n) => /\.(json|htm)$/.test(n)).sort()) h.update(f).update(readFileSync(join(at, f)));
  return h.digest("hex");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = arg("sources");
  if (!src) { console.error("usage: node scripts/bible/build.mjs --sources=DIR [--only=ID,ID]"); process.exit(1); }
  const env = setup(resolve(src));
  const only = arg("only")?.split(",");
  const file = join(OUT, "manifest.json");
  const manifest = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const versions = JSON.parse(readFileSync(join(OUT, "versions.json"), "utf8"));
  for (const { id } of versions) {
    if (only && !only.includes(id)) continue;
    const r = layOut(id, env);
    const dir = join(OUT, id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    let bytes = 0;
    const all = createHash("sha256");
    for (const [book, rec] of r.books) {
      const raw = Buffer.from(JSON.stringify(rec));
      all.update(raw);
      const br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: SOURCES[id].packed ? 7 : 11, [constants.BROTLI_PARAM_LGWIN]: 22, [constants.BROTLI_PARAM_MODE]: 1, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
      bytes += br.length;
      writeFileSync(join(dir, `${book}.json.br`), br);
    }
    const s = SOURCES[id];
    manifest[id] = {
      books: 66, chapters: 1189, verses: r.verses, joined: r.joined, absent: r.absent, extras: r.extras, outsideThe66: r.more, mended: r.mended,
      features: { paragraphs: !!s.rich, headings: !!(s.headings || (s.rich && [...r.books.values()].some((b) => b.b.some((c) => c.some(([k]) => k === "s" || k === "s2"))))), footnotes: !!s.rich && [...r.books.values()].some((b) => b.b.some((c) => c.some(([, x]) => x.some((y) => Array.isArray(y) && y[0] === "f")))), wordsOfJesus: !!s.rich && r.books.get("john").b.some((c) => c.some(([, x]) => x.some((y) => Array.isArray(y) && y[0] === "j"))), poetry: !!s.rich && r.books.get("psalms").b.some((c) => c.some(([k]) => k === "q1")) },
      source: { repo: `https://${s.repo}`, commit: s.commit, path: s.path, sha256: sourceHash(id, env), ...(s.mend ? { second: s.mend.startsWith("cc:") ? { repo: `https://${CC}`, commit: CCC, path: `bibles/${s.mend.slice(3)}.xml` } : { repo: `https://${DBL}`, commit: DBLC, path: `bibles/${s.mend}` } } : {}) },
      sha256: all.digest("hex"), bytes,
    };
    const ordered = Object.fromEntries(versions.filter((v) => manifest[v.id]).map((v) => [v.id, manifest[v.id]]));
    writeFileSync(file, JSON.stringify(ordered, null, 1) + "\n");
    console.log(id.padEnd(9), r.verses, "absent", r.absent.length, r.absent.slice(0, 6).join(" "), "| joined", r.joined.length, "| extras", r.extras, "| outside", r.more, "|", (bytes / 1e6).toFixed(2), "MB", r.mended.length ? `| mended ${r.mended.length}` : "");
  }
}
