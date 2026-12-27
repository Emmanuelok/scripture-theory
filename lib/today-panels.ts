import { slotKey } from "@/lib/slots";

/** What Today can show under its three windows. Everything is on until someone turns it off. */
export const PANELS = [
  ["next", "Where to next"],
  ["carry", "What are you carrying?"],
  ["verse", "Verse of the day"],
  ["home", "At home tonight"],
  ["persecuted", "The persecuted Church"],
  ["sent", "Sent today"],
  ["devotional", "Today’s devotional"],
  ["hours", "The hours of prayer"],
  ["season", "The Church’s season"],
  ["people", "People you’re praying for"],
  ["paths", "Old paths"],
] as const;
export type PanelId = (typeof PANELS)[number][0];

const KEY = "scripture-theory-today-hidden";
const ids = new Set<string>(PANELS.map(([id]) => id));

export function loadHidden(): PanelId[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(slotKey(KEY)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is PanelId => ids.has(x as string)) : [];
  } catch {
    return [];
  }
}
export function saveHidden(hidden: PanelId[]) {
  try { localStorage.setItem(slotKey(KEY), JSON.stringify(hidden)); } catch {}
}
