// Verse numbering. Bibles do not all number alike: Hebrew, Latin and Russian
// editions count a psalm's title as a verse, the Vulgate joins psalms, and some
// chapters break in other places. Everything is laid out on the numbering of the
// English Bibles (the one BSB, WEB and KJV share); a verse whose own edition
// calls it something else keeps that name as a label.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const REF = /^(\w{3}) (\d+):(\d+)(?:-(\d+))?$/;
const parse = (s) => {
  const m = REF.exec(s.trim());
  return m && { b: m[1], c: Number(m[2]), a: Number(m[3]), z: Number(m[4] ?? m[3]) };
};

/** A .vrs file: scheme verse -> verses of the original (Hebrew and Greek) numbering. */
export function readVrs(dir, name) {
  const map = new Map();
  for (const line of readFileSync(join(dir, `${name}.vrs`), "utf8").split("\n")) {
    if (line.startsWith("#")) continue;
    const [l, r] = line.split("=");
    const x = parse(l ?? ""), y = parse(r ?? "");
    if (!x || !y) continue;
    for (let i = 0; i <= x.z - x.a; i++) {
      const k = `${x.b} ${x.c}:${x.a + i}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(`${y.b} ${y.c}:${y.a + i}`);
    }
  }
  return map;
}
export function invert(map) {
  const inv = new Map();
  for (const [k, list] of map) for (const o of list) {
    if (!inv.has(o)) inv.set(o, []);
    inv.get(o).push(k);
  }
  return inv;
}

/** "RUT 4:1-3 = RUT 3:19-21" lines, straight to English numbering; "-" = not in the English numbering. */
export function parseFixes(lines) {
  const map = new Map();
  for (const line of lines) {
    const [l, r] = line.split("=").map((s) => s.trim());
    const x = parse(l);
    if (!x) throw new Error(line);
    const y = r === "-" ? null : parse(r);
    for (let i = 0; i <= x.z - x.a; i++) {
      const k = `${x.b} ${x.c}:${x.a + i}`;
      if (!map.has(k)) map.set(k, []);
      if (!y) continue;
      // one verse here that covers several there: "A 1:1 = B 2:1-3"
      if (x.a === x.z) for (let v = y.a; v <= y.z; v++) map.get(k).push(`${y.b} ${y.c}:${v}`);
      else map.get(k).push(`${y.b} ${y.c}:${y.a + i}`);
    }
  }
  return map;
}

/** The last verse of every chapter in English numbering: "PSA 13" -> 6. */
export function readCounts(dir, name) {
  const out = new Map();
  for (const line of readFileSync(join(dir, `${name}.vrs`), "utf8").split("\n")) {
    const m = /^(\w{3})((?: \d+:\d+)+)\s*$/.exec(line.trimEnd());
    if (!m) continue;
    for (const p of m[2].trim().split(" ")) out.set(`${m[1]} ${p.split(":")[0]}`, Number(p.split(":")[1]));
  }
  return out;
}

/** native verse -> English verses ("PSA 3:0" is the title), for one numbering scheme. */
export function toEnglish(scheme, vrs, counts, fixes = new Map()) {
  const engInv = invert(vrs.eng);
  const isEnglish = (o) => { const [r, v] = o.split(":"); return Number(v) <= (counts.get(r) ?? 0); };
  const own = scheme === "eng" || scheme === "org" ? null : vrs[scheme];
  const fromOrg = (o) => {
    const e = engInv.get(o) ?? [];
    // nothing in English points here (1SA 20:42, 1KI 22:43): it is part of the verse of that number
    if (e.length === 0) return [o];
    // a verse that keeps its number and is also where another one goes (PSA 13:6)
    if (!vrs.eng.has(o) && !e.includes(o) && isEnglish(o)) return [...e, o];
    return e;
  };
  return (ref) => {
    if (fixes.has(ref)) return fixes.get(ref);
    if (scheme === "eng") return [ref];
    const orgs = own ? (own.get(ref) ?? [ref]) : [ref];
    return [...new Set(orgs.flatMap(fromOrg))];
  };
}

const flat = (s) => s.toLowerCase().replace(/ٱ/g, "ا").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "");
/**
 * Cut a run of text back into the verses another copy of the same edition
 * prints. `marks` is [[verse, how that verse begins], ...] in order. Returns
 * null unless every beginning is found, in order, so nothing is ever guessed.
 */
export function cut(text, marks) {
  // position of every letter in the plain form
  const plain = []; let key = "";
  for (let i = 0; i < text.length; i++) { const f = flat(text[i]); for (const c of f) { key += c; plain.push(i); } }
  const starts = [];
  let from = 0;
  for (const [v, begin] of marks) {
    const b = flat(begin);
    if (!b) return null;
    // the other copy may carry a note a few words in: settle for a shorter beginning
    let at = -1;
    for (const n of [60, 36, 22, 12]) if ((at = key.indexOf(b.slice(0, n), from)) >= 0) break;
    if (at < 0) return null;
    starts.push([v, at === 0 ? 0 : plain[at]]);
    from = at + 1;
  }
  if (starts[0][1] !== 0) return null;
  const out = {};
  starts.forEach(([v, s], i) => {
    // opening quotation marks belong to the verse they open
    while (i > 0 && s > 0 && /[\p{Pi}\p{Ps}¡¿"']/u.test(text[s - 1])) s--;
    starts[i][1] = s;
  });
  starts.forEach(([v, s], i) => { out[v] = text.slice(s, starts[i + 1]?.[1] ?? text.length).trim(); });
  return out;
}
