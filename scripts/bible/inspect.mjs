// What must be true of every Bible file by itself, whatever it was made from.
// Used by check.mjs and by tests/bible-files.test.ts.
import { chapterRows, chapterCount, chapterTitle } from "../../lib/bible-text.ts";

/** Letters allowed in the words of each script, besides the marks and stops below. */
const LETTERS = {
  Greek: /[^\p{Script=Greek}]/gu,
  Gurmukhi: /[^\p{Script=Gurmukhi}]/gu,
  Telugu: /[^\p{Script=Telugu}]/gu,
  Oriya: /[^\p{Script=Oriya}]/gu,
  Latin: /[^\p{Script=Latin}]/gu,
  Cyrillic: /[^\p{Script=Cyrillic}]/gu,
  Arabic: /[^\p{Script=Arabic}]/gu,
  Devanagari: /[^\p{Script=Devanagari}]/gu,
  Bengali: /[^\p{Script=Bengali}]/gu,
  Tamil: /[^\p{Script=Tamil}]/gu,
  Han: /[^\p{Script=Han}]/gu,
};
const scriptOf = (name) => (/han|chinese/i.test(name) ? "Han" : name);
// letters and marks that are nobody's own: combining marks, modifier letters and the stops Indian scripts share
const COMMON = /[\p{M}\p{N}\p{P}\p{Z}\p{Sm}\p{Sc}\p{Sk}\u02bc\u02bb\u0640\u200c\u200d\u0964\u0965\u3007]/gu;
/** Verses the edition itself prints twice running, looked at by hand. */
const REPEATS = new Set(["PCB psalms 136:3"]);
// These are printed textual variants in the pinned sources. Some span several
// verses. Keep the punctuation as printed and still check every other symbol.
const PRINTED_BRACKETS = new Set([
  "WEBSTER 1john 2:23",
  "ROTH matthew 16:2", "ROTH matthew 16:3", "ROTH matthew 27:49",
  "ROTH mark 16:9", "ROTH mark 16:20",
  ...[19, 20, 43, 44].map((v) => `ROTH luke 22:${v}`), "ROTH luke 23:34",
  ...[3, 6, 12, 36, 40, 51, 52].map((v) => `ROTH luke 24:${v}`),
  "ROTH john 7:53", "ROTH john 8:11",
]);
const MARKUP = /[<>{}\\|~^\u0000-\u001f\u007f-\u009f\ufffd\ufeff\ue000-\uf8ff]|&(?:[a-z]+|#\d+);|\[\[|\]\]|\\[a-z]/iu;

/**
 * @param {{id: string, script: string}} meta
 * @param {Map<string, import("../../lib/bible-text.ts").BookFile>} books by book id
 * @param {{ absent: string[], verses: number }} listed  this Bible's entry in manifest.json
 * @param {{ id: string, code: string, chapters: number }[]} canon
 */
export function inspect(meta, books, listed, canon) {
  const problems = [];
  const say = (where, what) => { if (problems.length < 40) problems.push(`${meta.id} ${where}: ${what}`); };
  const foreign = LETTERS[scriptOf(meta.script)];
  if (!foreign) say("script", `no letter table for ${meta.script}`);
  let verses = 0, letters = 0, strange = 0;
  const strangers = new Map();
  for (const b of canon) {
    const file = books.get(b.id);
    if (!file) { say(b.id, "book missing"); continue; }
    if (chapterCount(file) !== b.chapters) say(b.id, `${chapterCount(file)} chapters, not ${b.chapters}`);
    const seen = new Map();
    for (let c = 1; c <= b.chapters; c++) {
      const rows = chapterRows(file, c);
      if (!rows.length) { say(`${b.id} ${c}`, "no verses"); continue; }
      let before = 0;
      const has = new Set();
      for (const r of rows) {
        const at = `${b.id} ${c}:${r.v}`;
        verses++;
        if (r.v <= before) say(at, "out of order");
        before = r.v;
        for (let i = r.v; i <= (r.to ?? r.v); i++) has.add(i);
        if (r.t !== r.t.trim() || /\s{2,}|\n/.test(r.t)) say(at, "stray space");
        const sample = PRINTED_BRACKETS.has(`${meta.id} ${at}`) ? r.t.replace(/\[\[|\]\]/g, "") : r.t;
        if (MARKUP.test(sample)) say(at, `stray markup in “${r.t.slice(0, 80)}”`);
        if (!/\p{L}/u.test(r.t)) say(at, `no words: “${r.t}”`);
        const mine = r.t.replace(COMMON, "");
        letters += mine.length;
        const odd = mine.match(foreign);
        if (odd) { strange += odd.length; for (const ch of odd) strangers.set(ch, (strangers.get(ch) ?? 0) + 1); }
        // the same long verse twice running is a copying fault; the Bible does repeat itself elsewhere
        if (r.t.length > 40 && seen.get(r.t) === `${c}:${r.v - 1}` && !REPEATS.has(`${meta.id} ${at}`)) say(at, "repeats the verse before it");
        seen.set(r.t, `${c}:${r.v}`);
      }
      const last = Math.max(...has);
      for (const v of Object.keys(file.p?.[c] ?? {})) has.add(Number(v));
      for (let v = 1; v <= last; v++) if (!has.has(v) && !listed.absent.includes(`${b.code} ${c}:${v}`)) say(`${b.id} ${c}:${v}`, "missing and not listed");
      const title = chapterTitle(file, c);
      if (title && MARKUP.test(title)) say(`${b.id} ${c} title`, "stray markup");
    }
  }
  if (verses !== listed.verses) say("count", `${verses} verses, manifest says ${listed.verses}`);
  if (strange / letters > 0.0002) say("letters", `${strange} of ${letters} are not ${meta.script}: ${[...strangers].sort((a, z) => z[1] - a[1]).slice(0, 12).map(([k, n]) => `${k}×${n}`).join(" ")}`);
  return { problems, verses, letters, strange, strangers: [...strangers].map(([k, n]) => `${k}×${n}`) };
}
