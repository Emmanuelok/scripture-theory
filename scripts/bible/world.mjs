#!/usr/bin/env node
// The people, the events and the places of the Bible, laid out for the site.
//
//   node scripts/bible/world.mjs --sources=DIR
//
// DIR holds: theo/ (json/ of github.com/robertrouse/theographic-bible-metadata,
// CC BY-SA 4.0) and geo/ (data/ of github.com/openbibleinfo/Bible-Geocoding-Data,
// CC BY 4.0). Articles: M. G. Easton, Illustrated Bible Dictionary (1897),
// public domain, by way of Theographic.
//
// Verses are pointed to by their place in the English grid: Genesis 1:1 is 0.
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";
import { BOOKS, byOsis } from "./canon.mjs";
import { corpus, DATA, readBook } from "./read.mjs";
import { inEnglish } from "../../lib/word-gloss.ts";

const SRC = resolve(process.argv.find((a) => a.startsWith("--sources="))?.slice(10) ?? "");
const json = (f) => JSON.parse(readFileSync(join(SRC, f), "utf8"));
const save = (name, value) => {
  const raw = Buffer.from(JSON.stringify(value));
  const br = brotliCompressSync(raw, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: raw.length } });
  writeFileSync(join(DATA, "study", `${name}.json.br`), br);
  console.log(name, raw.length, "->", br.length);
};

const readStudy = (n) => JSON.parse(brotliDecompressSync(readFileSync(join(DATA, "study", `${n}.json.br`))));

/* the grid, and the Berean words of every place in it */
const grid = JSON.parse(readFileSync(join(DATA, "grid.json"), "utf8")), bsb = corpus("BSB");
const start = new Map(), text = [];
for (const b of BOOKS) grid[b.id].forEach((n, i) => { start.set(`${b.id} ${i + 1}`, text.length); for (let v = 0; v < n; v++) text.push(bsb[b.id][i]?.[v] ?? ""); });
const place = (osis) => {
  const [o, c, v] = osis.split("."), b = byOsis.get(o);
  const at = b && start.get(`${b.id} ${c}`);
  return at === undefined || Number(v) > grid[b.id][Number(c) - 1] ? null : at + Number(v) - 1;
};
const NT = start.get("matthew 1");
const uniq = (l) => [...new Set(l)];
const sorted = (l) => uniq(l.filter((x) => x !== null && x !== undefined)).sort((a, b) => a - b);
const kebab = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Numbers in rising order, each written as the step from the one before. */
const steps = (l) => l.map((x, i) => (i ? x - l[i - 1] : x));

const V = new Map(json("theo/verses.json").map((x) => [x.id, place(x.fields.osisRef)]));

/** Easton's article without its web addresses. */
const article = (l) => {
  const t = (l ?? []).join("\n\n").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[_*=]/g, "").replace(/\s*\(q\.v\.\)/g, "").replace(/[ \t]+/g, " ").trim();
  return t || undefined;
};

/* ── people ─────────────────────────────────────────────────────── */
const raw = new Map(json("theo/people.json").map((x) => [x.id, x.fields]));
// Not people: the Lord, angels, the devil, and gods the nations worshipped.
const NOT = /^(god|holy_spirit|satan|gabriel|michael_2068|baal_573|ashtoreth|chemosh|dagon|diana|lucifer|milcom|molech|apollyon|baal-zebub|adrammelech_103|anammelech|rimmon_2441|nebo_2166|bel|merodach_|tammuz|nisroch|jupiter|castor)(_|$)/;
for (const [id, f] of raw) if (NOT.test(f.slug) || NOT.test(`${f.slug}_`)) raw.delete(id);

// Where the name alone would not tell a reader who is meant, or the source follows an older spelling.
const NAMES = {
  jesus_905: "Jesus", israel_682: "Jacob", judah_1751: "Judah", joseph_1710: "Joseph", peter_2745: "Peter", paul_2479: "Paul",
  mary_1938: "Mary, the mother of Jesus", mary_1939: "Mary of Bethany", mary_1943: "Mary Magdalene", john_1676: "John the Baptist", john_1677: "John the apostle",
  james_717: "James, son of Zebedee", james_719: "James, the Lord’s brother", judas_1760: "Judas Iscariot", simon_2747: "Simon, the Lord’s brother", joses_1721: "Joses, the Lord’s brother",
  joseph_1715: "Joseph, husband of Mary", joseph_1716: "Joseph of Arimathea", philip_2344: "Philip the apostle", philip_2347: "Philip the evangelist", pilate_2365: "Pontius Pilate",
  portius_2367: "Porcius Festus", mark_1679: "John Mark", pharaoh_2331: "Pharaoh of the Exodus", pharaoh_2329: "Pharaoh in Joseph’s day", nathan_2153: "Nathan the prophet", gad_1263: "Gad the seer",
  herod_1504: "Herod the Great", herod_1505: "Herod Antipas", james_718: "James, son of Alphaeus", simon_2746: "Simon the Zealot", lebbaeus_1815: "Thaddaeus", jude_1756: "Jude, the Lord’s brother",
  michaiah_2057: "Micaiah", jeshaiah_647: "Jeshaiah", matthew_1971: "Matthew", ornan_289: "Araunah", 
};
const common = new Set("The And But So Then When He She They It I You We In On At For If This That These Those His Her My Your Now O God Lord LORD Israel Jerusalem Judah".split(" "));
const near = (a, b) => { // how alike two names are, 0 to 1
  a = a.toLowerCase(); b = b.toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[a.length][b.length] / Math.max(a.length, b.length);
};
/** The name the Berean Bible uses for someone, read from the verses about them. */
function named(f, verses) {
  if (NAMES[f.slug]) return NAMES[f.slug];
  if (f.isProperName === false || !f.isProperName) return f.displayTitle.replace(/^./, (c) => c.toUpperCase());
  const own = [f.name, ...(f.alsoCalled ? String(f.alsoCalled).split(",") : [])], seen = new Map();
  for (const v of verses) for (const w of uniq(text[v].match(/\p{Lu}[\p{L}’-]+/gu) ?? [])) if (!common.has(w)) seen.set(w.replace(/[’'-]s?$/, ""), (seen.get(w.replace(/[’'-]s?$/, "")) ?? 0) + 1);
  let best = null, score = 0;
  for (const [w, n] of seen) for (const [k, o] of own.entries()) {
    const like = near(w, o); if (like < 0.55) continue;
    const s = (n / verses.length) * 0.5 + like * (k ? 0.45 : 0.6);
    if (s > score) { score = s; best = w; }
  }
  return best ?? f.name;
}

const list = [];
for (const [id, f] of raw) {
  let v = sorted((f.verses ?? []).map((x) => V.get(x)));
  if (f.slug === "jesus_905") v = v.filter((x) => x >= NT); // what the prophets said of Him is read as an interpretation
  if (!v.length) continue;
  list.push({ id, f, v, n: named(f, v) });
}
list.sort((a, b) => b.v.length - a.v.length || a.v[0] - b.v[0]);
const index = new Map(list.map((p, i) => [p.id, i]));
const kin = (l) => (l ?? []).map((x) => index.get(x)).filter((x) => x !== undefined);
const people = list.map(({ f, v, n }) => {
  let father = kin(f.father)[0], mother = kin(f.mother)[0];
  if (f.slug === "mary_1938") father = undefined; // Heli stands in Luke 3:23 as the father of Joseph
  if (f.slug === "lebbaeus_1815") father = undefined;
  return { n, g: f.gender === "Female" ? "f" : "m", v, f: father, m: mother, w: kin(f.partners), c: [], also: undefined, d: article(f.dictText), src: f.slug };
});
people.forEach((p, i) => { for (const k of [p.f, p.m]) if (k !== undefined) people[k].c.push(i); });
people.forEach((p, i) => { for (const w of p.w) if (!people[w].w.includes(i)) people[w].w.push(i); });
people.forEach((p) => { p.c = uniq(p.c).sort((a, b) => people[a].v[0] - people[b].v[0] || a - b); p.w = uniq(p.w); });
list.forEach(({ f }, i) => {
  const l = uniq(String(f.alsoCalled ?? "").split(",").filter((x) => /^\p{Lu}\p{Ll}/u.test(x) && x !== people[i].n && !people[i].n.includes(x) && people[i].v.some((v) => new RegExp(`\\b${x}\\b`).test(text[v]))));
  if (l.length && f.slug !== "jesus_905") people[i].also = l;
});

// One line that says which of several people of the same name this is.
const plain = (p) => p.n.replace(/,.*| the .*| of .*|’s .*/, "");
const bookOf = (v) => { let last = BOOKS[0]; for (const b of BOOKS) if (start.get(`${b.id} 1`) <= v) last = b; return last; };
const who = (p) =>
  p.f !== undefined ? `${p.g === "f" ? "daughter" : "son"} of ${plain(people[p.f])}`
  : p.m !== undefined ? `${p.g === "f" ? "daughter" : "son"} of ${plain(people[p.m])}`
  : p.w.length ? `${p.g === "f" ? "wife" : "husband"} of ${plain(people[p.w[0]])}`
  : p.c.length ? `${p.g === "f" ? "mother" : "father"} of ${plain(people[p.c[0]])}` : "";
const slugs = new Set();
for (const p of people) {
  p.l = who(p);
  const first = kebab(p.n);
  let s = first;
  if (slugs.has(s) && p.l) s = `${first}-${kebab(p.l)}`;
  for (let k = 2; slugs.has(s); k++) s = `${first}-${k}`;
  slugs.add(s); p.s = s;
}

/* ── places ─────────────────────────────────────────────────────── */
const geo = readFileSync(join(SRC, "geo/ancient.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const placeSlugs = new Set();
// Places called by their own name here, where a count of spellings would pick a person from the town ("Shunammite") or half the name ("Sea").
const OWN = new Set(`Abel-beth-maacah|Adramyttium|Baalath-beer|Baale-judah|Babylonia|Beautiful Gate|Brook of Egypt|Gadara|Gath 3|Gederah 2|Gerasa|Golgotha|House of the Forest of Lebanon|Hushah|Ir-moab|Jabesh-gilead|Jordan Valley|Kadesh-barnea|Kerioth-hezron|Lower Beth-horon|Maacah|Mesopotamia|Moresheth-gath|Mount Baal-hermon|Mount Carmel|Mount Ephraim|Mount Esau|Mount Gilboa|Mount Hermon|Mount Horeb|Mount Lebanon|Mount of Olives|Mount Seir 1|Mount Sinai|Mount Tabor|Mount Zalmon|Mount Zion|Naamah 2|Netophah|Philistia|Salt Sea|Sea of Jazer|Shunem|Tishbe|Valley of the Arnon|Way of the Red Sea|Zobah`.split("|"));
const CALLED = { "Great Sea": "The Great Sea", East: "Land of the East" };
const places = geo.map((g) => {
  const best = g.identifications?.[0], where = best?.resolutions?.find((r) => r.lonlat);
  const v = sorted((g.verses ?? []).map((x) => place(x.osis)));
  if (!v.length) return null;
  const variants = Object.keys(g.translation_name_counts ?? {});
  // the spelling the Berean Bible prints, if one of the ten translations' spellings stands in it
  let n = g.friendly_id.replace(/ \d+$/, ""), top = 0;
  for (const x of uniq([n, ...variants])) { const c = v.filter((i) => text[i].includes(x)).length; if (c > top) { top = c; n = x; } }
  const own = g.friendly_id.replace(/ \d+$/, "");
  if (OWN.has(g.friendly_id)) n = own;
  n = CALLED[g.friendly_id] ?? n;
  const [lon, lat] = (where?.lonlat ?? "").split(",").map(Number);
  const total = best?.score?.vote_total ?? 0;
  const m = Object.values(g.modern_associations ?? {}).sort((a, b) => b.score - a.score)[0]?.name;
  // reading Babylon as Rome is one understanding of Peter's and John's words, not a site anyone dug up
  const read = n === "Babylon" && m === "Rome";
  return { s: "", n, t: g.types?.[0] ?? "place", x: lon ? [Math.round(lon * 1e4) / 1e4, Math.round(lat * 1e4) / 1e4] : undefined, c: !where ? 0 : read ? 1 : total >= 500 ? 3 : total >= 200 ? 2 : 1, now: m && m !== n ? m : undefined, v, id: [g.id], as: [own, ...variants, n].map((x) => x.toLowerCase()) };
}).filter(Boolean);
places.sort((a, b) => b.v.length - a.v.length || a.v[0] - b.v[0]);
// two entries of one name on one spot are one place to a reader
for (let i = 0; i < places.length; i++) for (let j = places.length - 1; j > i; j--) {
  const a = places[i], b = places[j];
  if (a.n !== b.n || !a.x || !b.x || Math.hypot(a.x[0] - b.x[0], a.x[1] - b.x[1]) > 0.02) continue;
  a.v = sorted([...a.v, ...b.v]); a.id.push(...b.id); a.as.push(...b.as); places.splice(j, 1);
}
places.sort((a, b) => b.v.length - a.v.length || a.v[0] - b.v[0]);
// the place most often named keeps the plain address
for (const p of places) { let s = kebab(p.n); for (let k = 2; placeSlugs.has(s); k++) s = `${kebab(p.n)}-${k}`; placeSlugs.add(s); p.s = s; }
const placeByUri = new Map(places.flatMap((p, i) => p.id.map((id) => [id, i])));
const theoPlaces = new Map(json("theo/places.json").map((x) => {
  const f = x.fields; let i = placeByUri.get((f.openBibleUri ?? "").split("/").pop());
  if (i === undefined) i = places.findIndex((p) => p.n === f.esvName || p.n === f.kjvName || p.n === f.displayTitle);
  // an article belongs only to a place of its own name
  const same = i >= 0 && [f.esvName, f.kjvName, f.displayTitle].some((x) => x && places[i].as.includes(x.toLowerCase()));
  if (same && !places[i].d) places[i].d = article(f.dictText);
  return [x.id, i >= 0 ? i : undefined];
}));

/* ── events ─────────────────────────────────────────────────────── */
const called = new Set(people.map((p) => p.n));
const small = new Set(text.join(" ").match(/\p{Ll}[\p{L}’-]*/gu));
/** Small letters for every word of a title but the first and the names. */
const sentence = (t) => t.replace("Winseskins", "Wineskins").split(" ").map((w, i) => (i && small.has(w.toLowerCase()) && !called.has(w) && !["Temple", "Lord", "Passover", "Law"].includes(w) ? w.toLowerCase() : w)).join(" ");
const events = json("theo/events.json").map(({ fields: f }) => ({
  t: sentence(f.title.trim()), y: f.startDate ? Number(String(f.startDate).replace(/^(-?\d+).*/, "$1")) : undefined, k: f.sortKey ?? 0,
  v: sorted((f.verses ?? []).map((x) => V.get(x))), p: uniq(kin(f.participants)), a: uniq((f.locations ?? []).map((x) => theoPlaces.get(x)).filter((x) => x !== undefined)),
})).filter((e) => e.v.length).sort((a, b) => a.k - b.k);
events.forEach((e, i) => { for (const p of e.p) (people[p].e ??= []).push(i); delete e.k; });

/* what someone is known as, from the events and the groups they stand in: it dresses their window */
const twelve = new Set(json("theo/peopleGroups.json").filter((g) => /^Apostles/.test(g.fields.groupName)).flatMap((g) => kin(g.fields.members)));
const levites = new Set(json("theo/peopleGroups.json").filter((g) => g.fields.groupName === "Tribe of Levi").flatMap((g) => kin(g.fields.members)));
const titles = (p) => (p.e ?? []).map((i) => events[i].t).filter((t) => t.includes(p.src.split("_")[0].replace(/^./, (c) => c.toUpperCase())) || t.includes(plain(p)));
people.forEach((p, i) => {
  const t = titles(p);
  if (/^(pharaoh|herod_|belshazzar|cyrus|darius|artaxerxes|ahasuerus|nebuchadnezzar|sennacherib|esther_|vashti|jezebel|athaliah|queen|og_|sihon|hiram|achish|balak|agag|eglon|jabin|hadadezer|ben-hadad|hazael|abimelech_4|melchi)/.test(p.src) || t.some((x) => /^(Reign of|.*(crowned|anointed) king)/i.test(x))) p.r = "k";
  else if (t.some((x) => /^Prophec/i.test(x)) || /^(elijah_1131|elisha_|samuel_|nathan_2153|gad_1263|huldah|deborah_997|anna_|agabus|isaiah|moses)/.test(p.src)) p.r = "p";
  else if (twelve.has(i) || /^(paul|mark_1679|luke_|barnabas|silas|timoth|titus)/.test(p.src)) p.r = "a";
  else if (levites.has(i)) p.r = "l";
});

/* the eight people most often named in the same verse */
const at = new Map();
people.forEach((p, i) => { for (const v of p.v) at.has(v) ? at.get(v).push(i) : at.set(v, [i]); });
people.forEach((p, i) => {
  const beside = new Map();
  for (const v of p.v) for (const j of at.get(v)) if (j !== i) beside.set(j, (beside.get(j) ?? 0) + 1);
  const o = [...beside].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([j]) => j);
  if (o.length) p.o = o;
});

/* the Berean Bible's own headings, in order: [where it stands, its words] */
const heads = [];
for (const b of BOOKS) readBook("BSB", b.id).b.forEach((blocks, i) => {
  const at0 = start.get(`${b.id} ${i + 1}`); let v = 0;
  for (const [kind, runs] of blocks) {
    if (kind === "s") heads.push([at0 + v, runs.filter((r) => typeof r === "string").join("").trim()]);
    else if (!["s2", "ms", "r", "d", "sp"].includes(kind)) for (const r of runs) if (typeof r === "number") v = r;
  }
});
people.forEach((p) => {
  const called = uniq([plain(p), ...(p.also ?? [])]).map((n) => new RegExp(`(^|[^\\p{L}])${n}([^\\p{L}]|$)`, "u")), h = [];
  let k = 0;
  for (let i = 0; i < heads.length; i++) {
    const end = heads[i + 1]?.[0] ?? text.length;
    while (k < p.v.length && p.v[k] < heads[i][0]) k++;
    if (p.v[k] < end && called.some((r) => r.test(heads[i][1]))) h.push(i);
  }
  if (h.length) p.h = h;
});

for (const p of people) delete p.src;
const pack = (o) => ({ ...o, v: steps(o.v) });
save("people", people.map(pack));
save("places-of", places.map(({ id: _, as: __, ...p }) => pack(p)));
save("events", events.map(pack));
save("headings", heads);

/* ── each book: the words it loves, and who and where is in it ──── */
const lexicon = { H: readStudy("lexicon-H"), G: readStudy("lexicon-G") }, sum = { H: new Map(), G: new Map() }, size = { H: 0, G: 0 }, inBook = new Map();
for (const b of BOOKS) {
  const l = b.order <= 39 ? "H" : "G", n = new Map(); let total = 0;
  for (const chapter of readStudy(`words/${b.id}`)) for (const flat of Object.values(chapter)) for (let i = 2; i < flat.length; i += 3) { n.set(flat[i], (n.get(flat[i]) ?? 0) + 1); total++; }
  inBook.set(b.id, { l, n, total }); size[l] += total;
  for (const [k, c] of n) sum[l].set(k, (sum[l].get(k) ?? 0) + c);
}
// words too common to tell a reader anything
const PLAIN = new Set("said says saying say replied asked answered came come went go gone took take gave give put made make year years day days time man men thing things much many great all every other other another same own sent called became happened know see saw look brought bring left stood arose set".split(" "));
const countIn = (l, from, to) => l.map((x, i) => [i, x.v.filter((v) => v >= from && v < to).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
const books = Object.fromEntries(BOOKS.map((b, i) => {
  const { l, n, total } = inBook.get(b.id), from = start.get(`${b.id} 1`), to = BOOKS[i + 1] ? start.get(`${BOOKS[i + 1].id} 1`) : text.length;
  const seen = new Set();
  const loved = [...n].map(([k, c]) => {
    const e = lexicon[l][k], rest = sum[l].get(k) - c, expect = (sum[l].get(k) * total) / size[l];
    return { k, c, e, more: c > expect * 1.6, score: c * Math.log(c / expect) + (rest ? rest * Math.log(rest / (sum[l].get(k) - expect)) : 0) };
  }).filter(({ e, c, more, score }) => more && e && /noun|verb|adjective/.test(e.p ?? "") && !/^\p{Lu}/u.test(e.g) && e.g.length < 22 && c >= (total < 900 ? 2 : 3) && score > 0 && !PLAIN.has(inEnglish(e.g, e.r)))
    .sort((a, b) => b.score - a.score).filter(({ e }) => { const w = inEnglish(e.g, e.r); return !seen.has(w) && seen.add(w); }).slice(0, 14).map(({ k, c }) => [`${l}${k}`, c]);
  const who = countIn(people, from, to), where = countIn(places, from, to);
  return [b.id, { w: loved, p: who.slice(0, 16).map(([j]) => j), pn: who.length, a: where.slice(0, 14).map(([j]) => j), an: where.length }];
}));
save("books", books);
if (process.argv.includes("--look")) for (const [id, b] of Object.entries(books)) console.log(id, b.w.map(([k, c]) => `${inEnglish(lexicon[k[0]][k.slice(1)].g, lexicon[k[0]][k.slice(1)].r)} ${c}`).join(", "), "|", b.p.slice(0, 5).map((i) => people[i].n).join(", "), "|", b.a.slice(0, 5).map((i) => places[i].n).join(", "));

/* the family tree by itself, small enough to send to a phone */
save("family", people.map((p) => [p.s, p.n, p.l, p.g === "f" ? 1 : 0, p.v.length, BOOKS.indexOf(bookOf(p.v[0])), p.f ?? -1, p.m ?? -1, p.w, p.r ?? ""]));
console.log(people.length, "people,", places.length, "places,", events.length, "events");
if (process.argv.includes("--odd")) for (const [i, p] of people.entries()) { const f = list[i].f; if (near(p.n, f.name) < 0.7 && !NAMES[f.slug]) console.log("odd", p.v.length, f.slug, f.displayTitle, "->", p.n, "|", p.l); if (/herod/i.test(f.slug)) console.log("herod", p.v.length, f.slug, f.displayTitle, "->", p.n, p.l); }
if (process.argv.includes("--look")) {
  for (const p of people.slice(0, 260)) console.log(p.v.length, p.s, "|", p.n, "|", p.l, "|", p.also?.join(",") ?? "");
}
