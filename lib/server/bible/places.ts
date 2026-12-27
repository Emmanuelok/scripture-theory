import "server-only";

import { firstPassage, world } from "./people";
import { atPlace, readData } from "./store";
import { canon } from "@/data/bible/canon";

/* ──────────────────────────────────────────────────────────────────
   Every place the Bible names, where it most likely stood, and every
   verse that names it. Laid out by scripts/bible/world.mjs.
────────────────────────────────────────────────────────────────── */

export const PLACES_CREDIT = { text: "Places from OpenBible.info, CC BY 4.0. Coasts, lakes and rivers from Natural Earth, public domain.", link: "https://www.openbible.info/geo/" };

export type Place = {
  /** address */ s: string; /** name */ n: string; /** settlement, region, river… */ t: string; /** longitude, latitude */ x?: [number, number];
  /** how sure: 3 well agreed, 2 likely, 1 one guess among several, 0 not known */ c: 0 | 1 | 2 | 3; /** the site today */ now?: string; v: number[]; /** Easton, 1897 */ d?: string;
};
/** A place as the map asks for it: address, name, kind, x and y in the map's own units, how sure, verses, books. */
export type MapPlace = [slug: string, name: string, kind: string, x: number, y: number, sure: number, verses: number, books: number[], now: string];

const mercator = (lat: number) => -(Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
export const onMap = ([lon, lat]: [number, number]): [number, number] => [Math.round(lon * 1000), Math.round(mercator(lat) * 1000)];

let kept: Promise<{ places: Place[]; at: Map<string, number> }> | null = null;
export function allPlaces() {
  return (kept ??= readData<Place[]>("study/places-of").then((l) => {
    const places = l.map((p) => { let at = 0; return { ...p, v: p.v.map((n) => (at += n)) }; });
    return { places, at: new Map(places.map((p, i) => [p.s, i])) };
  }).catch((e) => { kept = null; throw e; }));
}
const order = new Map(canon.map((b) => [b.id, b.order - 1]));
export async function mapPlaces(): Promise<MapPlace[]> {
  const { places } = await allPlaces();
  // the panes of public/atlas count places by their order in the whole list, so those with no known site stay in it
  return places.map((p) => { const [x, y] = p.x ? onMap(p.x) : [0, 0]; return [p.s, p.n, p.t, x, y, p.x ? p.c : 0, p.v.length, [...new Set(p.v.map((v) => order.get(atPlace(v).book)!))], p.now ?? ""]; });
}
/** What the Bible tells of a place (the sections that name it, by the Berean Bible's headings) and who is named with it. */
export async function insidePlace(me: Place, most = 14) {
  const { people, headings, events } = await world(), here = new Set(me.v);
  const who = people.map((p) => [p, p.v.reduce((n, v) => n + (here.has(v) ? 1 : 0), 0)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p]) => p);
  /* every section that names it; when there are too many, those where something is known to have happened there, then those that name it most */
  const at = (await allPlaces()).at.get(me.s), happened = events.filter((e) => at !== undefined && e.a?.includes(at)).flatMap((e) => e.v);
  const found: { title: string; first: number; n: number }[] = [];
  for (let i = 0, k = 0; i < headings.length; i++) {
    const from = headings[i][0], end = headings[i + 1]?.[0] ?? Infinity, was = k;
    while (k < me.v.length && me.v[k] < end) k++;
    if (k > was) found.push({ title: headings[i][1], first: me.v[was], n: k - was + (headings[i][1].includes(me.n) ? 3 : 0) + (happened.some((v) => v >= from && v < end) ? 6 : 0) });
  }
  const told = [...found].sort((a, b) => b.n - a.n).slice(0, most).sort((a, b) => a.first - b.first).map((f) => ({ title: f.title, ...firstPassage([f.first]) }));
  return { who, told };
}
export const HOW_SURE = ["Nobody knows where it stood.", "One suggestion among several.", "This is the likely site, though not certain.", "Most scholars agree on this site."];
