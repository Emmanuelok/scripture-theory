import "server-only";

import centres from "@/data/nation-centres.json";
import { categoryById, PRAYER_CATEGORIES } from "@/data/prayer-categories";
import { prayerOf } from "@/data/situation-prayers";
import { fetchWithTimeout } from "@/lib/fetch-timeout";
import { prayerFor } from "@/lib/prayer-intelligence";
import { parseRss } from "@/lib/rss";
import { SERVICE_AGENT } from "@/lib/site-url";
import { nations } from "@/data/nations";
import { gather, whereOf, type Extra, type Kind, type Report, type Situation } from "@/lib/world-news";

/* ──────────────────────────────────────────────────────────────────
   What the world is carrying now. Read from public news feeds, from the
   feeds of ministries that serve the persecuted Church, and from the
   disaster and health alerts of the United Nations and the European
   Commission. We keep nothing: each feed is asked again every ten minutes.
────────────────────────────────────────────────────────────────── */

const EVERY = 600;
type Feed = { source: string; url: string; church?: boolean; days?: number };
const FEEDS: Feed[] = [
  { source: "BBC", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { source: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml" },
  { source: "NPR", url: "https://feeds.npr.org/1004/rss.xml" },
  { source: "UN News", url: "https://news.un.org/feed/subscribe/en/news/all/rss.xml" },
  { source: "International Christian Concern", url: "https://www.persecution.org/feed/", church: true, days: 7 },
  { source: "Morning Star News", url: "https://morningstarnews.org/feed/", church: true, days: 7 },
];
const ask = (url: string, accept: string) => fetchWithTimeout(url, { timeoutMs: 8000, next: { revalidate: EVERY, tags: ["world-now"] }, headers: { "User-Agent": `Mozilla/5.0 (compatible; ${SERVICE_AGENT})`, Accept: accept } }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r; });
const brief = (s: string | null | undefined) => { const t = (s ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(); if (t.length <= 220) return t; const cut = t.slice(0, 220), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? ")); return end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`; };

async function reports(f: Feed): Promise<Report[]> {
  const xml = await ask(f.url, "application/rss+xml, application/xml, text/xml").then((r) => r.text());
  return parseRss(xml, f.source).flatMap((i) => { const at = Date.parse(i.publishedAt ?? ""); return at && /^https?:/.test(i.link) ? [{ title: i.title, link: i.link, source: f.source, at, say: brief(i.description), church: f.church, days: f.days }] : []; });
}

/** Disaster alerts, orange and red: GDACS, of the United Nations and the European Commission. */
const HAZARD: Record<string, string> = { EQ: "Earthquake", TC: "Tropical cyclone", FL: "Flood", VO: "Volcano", TS: "Tsunami", WF: "Wildfire", DR: "Drought" };
const MIDDLE = centres as unknown as Record<string, [number, number]>;
/** Their measures in plain words: "Magnitude 5.1M, Depth:10km" and "… agricultural drought in 860054 km2". */
export const size = (s: string) => {
  const quake = /magnitude ([\d.]+)M?,? *depth: *([\d.]+) *km/i.exec(s), dry = /drought in (\d+) *km2/i.exec(s), wind = /(\d+) *km\/h/i.exec(s);
  return quake ? `Magnitude ${quake[1]}, ${Math.round(+quake[2])} km deep. ` : dry ? `${Number(dry[1]).toLocaleString("en-US")} square kilometres of farmland are affected. ` : wind ? `Winds of up to ${wind[1]} km an hour. ` : "";
};
type Alert = { geometry?: { coordinates?: [number, number] }; properties?: { eventtype?: string; alertlevel?: string; name?: string; country?: string; eventname?: string; fromdate?: string; datemodified?: string; iscurrent?: string; url?: { report?: string }; affectedcountries?: { iso2?: string; countryname?: string }[]; severitydata?: { severitytext?: string } } };
async function alerts(): Promise<Extra[]> {
  const j = (await ask("https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH?alertlevel=orange;red", "application/json").then((r) => r.json())) as { features?: Alert[] };
  return (j.features ?? []).flatMap((f): Extra[] => {
    const p = f.properties ?? {}, xy = f.geometry?.coordinates, what = HAZARD[p.eventtype ?? ""], red = p.alertlevel === "Red";
    // of the countries it reaches, the one nearest its middle
    const far = (iso: string) => { const [x, y] = MIDDLE[iso] ?? [999, 0], dx = Math.abs(x - (xy?.[0] ?? 0)); return Math.hypot((dx > 180 ? 360 - dx : dx) * Math.cos((y * Math.PI) / 180), y - (xy?.[1] ?? 0)); };
    const reach = [...new Set((p.affectedcountries ?? []).map((c) => c.iso2 ?? "").filter((c) => MIDDLE[c]))].sort((a, b) => far(a) - far(b));
    const iso = reach[0] ?? whereOf(p.country ?? p.name ?? "")?.iso;
    if (!what || !xy || !iso || !(red || p.alertlevel === "Orange")) return [];
    const at = Date.parse(`${p.datemodified ?? p.fromdate ?? ""}Z`.replace(/ZZ$/, "Z")), many = Math.max(1, reach.length);
    return [{ iso, kind: p.eventtype === "DR" ? "famine" : "disaster", lat: xy[1], lng: xy[0], title: `${what}${p.eventname && p.eventtype === "TC" ? ` ${p.eventname}` : ""} in ${nations.find((n) => n.iso === iso)?.name ?? "the region"}${many > 1 ? ` and ${many - 1} other ${many === 2 ? "country" : "countries"}` : ""}`, say: `${size(p.severitydata?.severitytext ?? "")}${red ? "Red" : "Orange"} alert.`, source: "GDACS, United Nations and European Commission", link: p.url?.report?.startsWith("https://") ? p.url.report : "https://www.gdacs.org/", at: at || Date.now(), weight: red ? 5 : 2.2 }];
  });
}

/** Outbreaks: the World Health Organization's notices. */
async function outbreaks(): Promise<Report[]> {
  const j = (await ask("https://www.who.int/api/news/diseaseoutbreaknews?sf_culture=en&$orderby=PublicationDateAndTime%20desc&$top=12", "application/json").then((r) => r.json())) as { value?: { Title?: string; OverrideTitle?: string; PublicationDateAndTime?: string; PublicationDate?: string; UrlName?: string }[] };
  return (j.value ?? []).flatMap((v) => { const title = v.OverrideTitle || v.Title, at = Date.parse(v.PublicationDateAndTime ?? v.PublicationDate ?? ""); return title && at ? [{ title: /outbreak|epidemic|virus|fever|cholera|measles|polio/i.test(title) ? title : `Outbreak: ${title}`, link: v.UrlName ? `https://www.who.int/emergencies/disease-outbreak-news/item/${v.UrlName}` : "https://www.who.int/emergencies/disease-outbreak-news", source: "World Health Organization", at, days: 14 }] : []; });
}

export type SituationToPray = Situation & { label: string; why: string; verses: { ref: string; text: string }[]; points: string[]; prayer: string };
export type WorldNow = { at: number; situations: SituationToPray[]; heard: { source: string; n: number }[] };

export async function worldNow(): Promise<WorldNow> {
  const now = Date.now();
  const [news, danger, sick] = await Promise.all([Promise.allSettled(FEEDS.map(reports)), alerts().then((v) => ({ v }), () => ({ v: null })), outbreaks().then((v) => ({ v }), () => ({ v: null }))]);
  const heard = [...news.map((r, i) => ({ source: FEEDS[i].source, n: r.status === "fulfilled" ? r.value.length : -1 })), { source: "GDACS disaster alerts", n: danger.v?.length ?? -1 }, { source: "World Health Organization", n: sick.v?.length ?? -1 }];
  const list = gather([...news.flatMap((r) => (r.status === "fulfilled" ? r.value : [])), ...(sick.v ?? [])], danger.v ?? [], now);
  return {
    at: now, heard,
    situations: list.map((s) => {
      const c = categoryById(s.kind) ?? PRAYER_CATEGORIES[0], p = prayerFor(c, s.title, s.say);
      const [lng, lat] = (centres as unknown as Record<string, [number, number]>)[s.iso] ?? [0, 0];
      return { ...s, lat: s.lat ?? lat, lng: s.lng ?? lng, label: c.label, why: p.why, verses: p.anchors.slice(0, 2), points: p.prompts.slice(0, 4), prayer: prayerOf(s.kind, s.country, p.subId) };
    }),
  };
}
