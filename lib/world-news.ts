/* Turning the day's news into situations to pray for. Plain rules, no AI, no React: everything here can be tested.
   A headline is read for where it happened and which kind of need it is; reports of one need in one country are
   gathered into one situation; the situations are ordered so that the whole world is seen, not one corner of it. */

import { nations, type Region } from "@/data/nations";
import { SPOKEN, WATERS } from "@/data/news-places";

export type Report = { title: string; link: string; source: string; at: number; say?: string; /** a feed of the persecuted Church */ church?: boolean; /** how many days it stays news */ days?: number };
export type Kind = "persecution" | "disease" | "famine" | "disaster" | "loss" | "trafficking" | "refugees" | "israel" | "war" | "leaders" | "gospel";
export type Situation = { id: string; iso: string; country: string; region: Region | null; kind: Kind; at: number; lat: number | null; lng: number | null; title: string; say: string; reports: { source: string; title: string; link: string; at: number }[]; /** how well its headline tells it, while gathering */ told?: number; /** how heavy, for the size of its light and its place in the list */ weight: number };

const plain = (s: string) => ` ${s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘]/g, "'").replace(/[^a-z0-9.' -]+/g, " , ").replace(/\s+/g, " ")} `;

/* ── where ── */
type Word = { w: string; iso: string; act: boolean };
const GROUPS = new Set("boko haram,hezbollah,hamas,houthi,houthis,taliban,rsf,m23,al-shabaab,al shabaab,irgc,farc,idf,kremlin,putin,trump,netanyahu,pentagon,white house,pope,pope leo,ice".split(","));
const WORDS: Word[] = nations.flatMap((n) => {
  const [here, folk = ""] = (SPOKEN[n.iso] ?? "").split(";"), own = plain(n.name).trim();
  return [...new Set([own, ...here.split(",")])].filter(Boolean).map((w) => ({ w, iso: n.iso, act: false })).concat(folk.split(",").filter(Boolean).map((w) => ({ w, iso: n.iso, act: true })));
}).sort((a, b) => b.w.length - a.w.length);
const NAMES = new Map(nations.map((n) => [n.iso, n]));

/** Where a report happened: the country most plainly named as the place, not as the one who acted. */
export function whereOf(title: string, say = ""): { iso: string; lng?: number; lat?: number } | null {
  const score = new Map<string, number>(), sea = new Map<string, [number, number]>();
  const read = (text: string, worth: number) => {
    let t = plain(text); const t0 = t, size = t.length;
    const add = (iso: string, i: number, w: string, act: boolean) => {
      const before = t.slice(Math.max(0, i - 24), i + 1), after = t.slice(i + 1 + w.length, i + 22 + w.length);
      const listed = / , $/.test(before) && WORDS.some((x) => !x.act && t0.slice(0, i + 1).endsWith(` ${x.w} , `)), there = / (in|across|at|inside|hits?|strikes?|on|towards?|rocks?|sweeps?|batters?|outside|attacks?|invades?) (the |central |northern |southern |eastern |western |north\w+ |south\w+ |[a-z]+'s )?$/.test(before) ? 3 : / , $/.test(before) ? (listed ? 0 : 3.6) : / (near|from) (the )?$/.test(before) ? 0.1 : 0;
      const worthOf = act ? (GROUPS.has(w) ? 0.5 : 1) + Math.min(there, 0.5) : 2.4 + there;
      // "Israeli strike", "Russian troops": the one who acted, not the place
      const actor = act && /^('s)? (air ?)?(strikes?|attacks?|fire|missiles?|drones?|forces|troops|military|army|shelling|raids?)\b/.test(after) ? 0.35 : 1;
      score.set(iso, (score.get(iso) ?? 0) + worth * (worthOf * actor + (1 - i / size)) * (iso === "US" && there < 2 ? 0.35 : 1));
    };
    for (const [w, iso, x, y] of WATERS) { const i = t.indexOf(` ${w} `); if (i >= 0) { add(iso, i, w, false); sea.set(iso, [x, y]); t = t.slice(0, i + 1) + "~".repeat(w.length) + t.slice(i + 1 + w.length); } }
    for (const { w, iso, act } of WORDS) for (let i = t.indexOf(` ${w}`); i >= 0; i = t.indexOf(` ${w}`, i + 1)) { if (!/^('s?|s|es)?[ ,.-]/.test(t.slice(i + 1 + w.length))) continue; add(iso, i, w, act); t = t.slice(0, i + 1) + "~".repeat(w.length) + t.slice(i + 1 + w.length); }
  };
  read(title, 3);
  // a report about the whole world, which names a country only in passing, belongs to none
  if (!score.size && /\b(worldwide|around the world|across the world|globally|global)\b/i.test(title)) return null;
  read(say.replace(/^[A-Z][A-Z .'-]+(?:, [A-Z][\w ]+)? \([^)]*\) [–—-] /, ""), 1);
  const best = [...score].sort((a, b) => b[1] - a[1])[0];
  if (!best) return null;
  const at = sea.get(best[0]);
  return at ? { iso: best[0], lng: at[0], lat: at[1] } : { iso: best[0] };
}

/* ── which need ── */
const has = (words: string) => new RegExp(`\\b(?:${words})\\b`, "i");
const NOT_NEWS = has("world cup|premier league|champions league|fifa|uefa|olympics?|paralympics?|football(?:er)?s?|soccer|cricket|rugby|tennis|golf|formula (?:1|one)|grand prix|nba|nfl|mlb|nhl|playoffs?|semi-?finals?|quarter-?finals?|wimbledon|super bowl|box office|film festival|red carpet|movies?|album|grammys?|oscars?|celebrity|fashion week|heritage list|recipes?|quiz|in pictures|podcast|newsletter|video games?|eurovision|art exhibition|stock markets?|shares (?:rise|fall)|crypto|bitcoin");
const HARM = "attack(?:s|ed|ing|ers?)?|kill(?:s|ed|ing|ings)?|dead|deaths?|died|massacres?|burn(?:s|ed|t|ing)?|bomb(?:s|ed|ing|ings)?|raid(?:s|ed)?|arrest(?:s|ed)?|jail(?:s|ed)?|imprison(?:s|ed|ment)?|detain(?:s|ed)?|sentenced|abduct(?:s|ed|ions?)?|kidnap(?:s|ped|pings?)?|persecut\\w*|blasphemy|sentences|threat(?:s|ens?|ened)?|beaten|flee(?:s|ing)?|fled|demolish(?:es|ed)?|banned|crackdown|expel(?:s|led)?|slain|murder(?:s|ed)?|martyr\\w*|assault(?:s|ed)?|desecrat\\w*|destroy(?:s|ed)?|slash\\w*|stabb\\w*|vandali[sz]\\w*|hospitali[sz]ed|injur\\w*|tortur\\w*|evict\\w*|harass\\w*|mob";
const CHURCH = has("christians?|church(?:es)?|pastors?|priests?|congregations?|missionar(?:y|ies)|nuns?|bishops?|archbishops?|catholics?|evangelicals?|worshippers|monaster(?:y|ies)|cathedrals?|parish(?:es)?|clergy|converts?|believers|house church(?:es)?|seminarians?");
const RULES: [Kind, RegExp][] = [
  ["disease", has("outbreaks?|epidemics?|pandemic|cholera|malaria|ebola|marburg|measles|polio|mpox|dengue|diphtheria|meningitis|bird flu|h5n1|lassa|typhoid|tuberculosis|hiv|virus")],
  ["famine", has("famines?|starv\\w+|malnutrition|malnourished|hunger|food (?:shortages?|insecurity|crisis|aid)|droughts?|crop failures?|acutely hungry|ipc phase")],
  ["disaster", has("earthquakes?|quakes?|tsunamis?|hurricanes?|typhoons?|cyclones?|tornado(?:es)?|floods?|flooding|floodwaters|wildfires?|bush ?fires?|landslides?|mudslides?|volcan\\w+|eruptions?|storms?|blizzards?|heat ?waves?|avalanches?|el nino|monsoon")],
  ["trafficking", has("traffick\\w+|child (?:labou?r|soldiers?|marriages?)|forced marriages?|abduct\\w*|kidnap\\w*|orphans?|sexual (?:abuse|violence|exploitation)|enslaved|slavery|street children|missing (?:girls?|boys?|children)")],
  ["loss", has("crush|stampede|crash(?:es|ed)?|derail\\w*|capsiz\\w+|shipwreck|ferry|sank|sinks?|collapse[sd]?|mine (?:accident|blast|disaster)|gas leak|fire (?:kills|tears|at)|blaze|factory fire|mass shooting|school shooting|shooting|stabbings?|explosion|mourn\\w*|drown\\w*")],
  ["war", has("(?<!shark |heart |panic |cyber |dog )attacks? (?:kills?|killed|leaves?|on (?:the )?(?:city|town|village|port|capital|hospital|school|power|energy))|killed in (?:an? |\\w+ )?attacks?|wars?|warfare|ceasefires?|truce|missiles?|air ?strikes?|strikes? (?:kill|on|hit)|israeli (?:strikes?|fire)|drones?|troops|soldiers?|shell(?:ing|ed)|artillery|militants?|insurgents?|insurgency|rebels?|bomb(?:s|ing|ings|ed)?|hostages?|siege|besieged|offensive|invasion|invades?|militias?|paramilitar\\w+|jihadists?|massacres?|boko haram|al.shabaab|houthis?|hezbollah|hamas|islamic state|isis|coup|airspace|aggressor|alleged attacks|clash(?:es)?|not to attack|threatens? to attack|gang violence|gunmen|frontline|military (?:action|exercises|build-?up|activity)")],
  ["refugees", has("refugees?|asylum|migrants?|displaced|displacement|deport\\w*|border crossings?|migrant boats?|fleeing|humanitarian (?:crisis|aid|convoy)|aid workers?|aid convoy")],
  ["leaders", has("elections?|voters?|vote|polls (?:open|close)|protests?|protesters|unrest|riots?|demonstrations?|resign\\w*|impeach\\w*|crackdown|sanctions?|summit|treaty|peace (?:talks|deal|plan)|(?:hosts?|new|in|hold|holds) talks|talks (?:between|on|with|over)|negotiat\\w+|mediat\\w+|ambassadors?|corruption|bribery|supreme court|constitution\\w*|parliament|prime minister|president|state of emergency|opposition leader|political prisoners?|diploma\\w+|tensions?")],
];
const GOSPEL = has("evangeli[sz]\\w*|revival|baptis\\w*|baptiz\\w*|bible (?:translation|distribution|society)|new testament|scripture access|house church(?:es)?|unreached|great commission|gospel|came to christ|church plant\\w*|missionar(?:y|ies)");

export function kindOf(title: string, say = "", iso = "", church = false): Kind | null {
  if (NOT_NEWS.test(title)) return null;
  const all = `${title}. ${say}`;
  if (CHURCH.test(church ? all : title) && has(HARM).test(title)) return "persecution";
  if (GOSPEL.test(title) || (church && GOSPEL.test(all) && !has(HARM).test(all))) return "gospel";
  for (const text of [title, all]) for (const [kind, words] of RULES) if (words.test(kind === "leaders" ? title : text)) {
    // killings said to be war's own come under war, whatever else the line mentions
    if (kind === "loss" && RULES.find(([k]) => k === "war")![1].test(text)) continue;
    if ((iso === "IL" || iso === "PS") && (kind === "war" || kind === "leaders")) return "israel";
    return kind;
  }
  if (church && CHURCH.test(all)) return has(HARM).test(all) ? "persecution" : "gospel";
  return null;
}

/** Which report best tells what happened: people first, then the newest; films, features and questions after. */
export function tells(title: string, link: string, age: number): number {
  return (/\b(?:kill\w*|dead|deaths?|dies?|died|injur\w*|wounded|trapped|missing|homeless|displaced|\d[\d,]* (?:people|cases))\b/i.test(title) ? 2 : 0) - (/\/(?:video|videos|gallery|features?|opinions?|podcasts?)\//i.test(link) ? 2 : 0) - (/^(?:why|what|how|who|watch|inside|photos?)\b|^['‘“"]/i.test(title) ? 1.5 : 0) - age;
}

/* ── one need in one country, told once ── */
const DAY = 86_400_000;
export type Extra = { iso: string; kind: Kind; lat: number; lng: number; title: string; say: string; source: string; link: string; at: number; weight: number };
export function gather(reports: Report[], extras: Extra[], now: number): Situation[] {
  const by = new Map<string, Situation>();
  const put = (iso: string, kind: Kind, r: { title: string; link: string; source: string; at: number; say?: string }, weight: number, at?: [number, number]) => {
    const n = NAMES.get(iso); if (!n) return;
    const id = `${iso}-${kind}`, s = by.get(id) ?? { id, iso, country: n.name, region: n.region, kind, at: 0, lat: null, lng: null, title: "", say: "", reports: [], weight: 0 };
    const key = plain(r.title).slice(0, 60);
    if (s.reports.some((x) => plain(x.title).slice(0, 60) === key || x.link === r.link)) return;
    const told = tells(r.title, r.link, (now - r.at) / DAY);
    if (told > (s.told ?? -Infinity)) { s.title = r.title; s.say = r.say ?? ""; s.told = told; }
    s.at = Math.max(s.at, r.at);
    if (at) { s.lat = at[0]; s.lng = at[1]; }
    s.weight += weight + (s.reports.some((x) => x.source === r.source) ? 0 : 1.5);
    s.reports.push({ source: r.source, title: r.title, link: r.link, at: r.at }); by.set(id, s);
  };
  for (const e of extras) if (now - e.at < 6 * DAY) put(e.iso, e.kind, e, e.weight, [e.lat, e.lng]);
  for (const r of reports) {
    if (!(now - r.at < (r.days ?? 3) * DAY)) continue;
    const place = whereOf(r.title, r.say); if (!place) continue;
    const kind = kindOf(r.title, r.say, place.iso, r.church); if (!kind) continue;
    put(place.iso, kind, r, r.church ? 1.6 : 1, place.lat !== undefined ? [place.lat, place.lng!] : undefined);
  }
  const all = [...by.values()].map(({ told: _told, ...s }): Situation => ({ ...s, reports: s.reports.sort((a, b) => b.at - a.at).slice(0, 8) }));
  const heavy = (s: Situation) => s.weight + Math.max(0, 1.5 - (now - s.at) / DAY);
  all.sort((a, b) => heavy(b) - heavy(a));
  /* the heaviest from each part of the world in turn, so the list walks the globe */
  const parts = new Map<string, Situation[]>(); for (const s of all) { const k = s.region ?? "sea"; parts.set(k, [...(parts.get(k) ?? []), s]); }
  const out: Situation[] = [];
  for (let round = 0; out.length < all.length; round++) out.push(...[...parts.values()].map((l) => l[round]).filter(Boolean).sort((a, b) => heavy(b) - heavy(a)));
  return out.slice(0, 40);
}
