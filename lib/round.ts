/* One country a day, until every country has been prayed for. Then the round starts again.
   Small and on its own, so a page can count days without loading all the countries. */

const DAY = 86_400_000;
/** The first day of the first round. */
const BEGAN = Date.UTC(2024, 0, 1) / DAY;

/** Whole days since the first round began. */
export const roundDays = (d: Date) => Math.floor(d.getTime() / DAY) - BEGAN;

export type Round = { /** 1 for the first day of this round */ day: number; of: number; began: Date; ends: Date; /** which round this is, from 1 */ number: number };
export function roundOn(d: Date, of: number): Round {
  const days = roundDays(d), at = ((days % of) + of) % of, start = days - at;
  return { day: at + 1, of, began: new Date((BEGAN + start) * DAY), ends: new Date((BEGAN + start + of - 1) * DAY), number: Math.floor(days / of) + 1 };
}
/** The next day for the country at this place in the round: today, or the day it comes again. */
export function nextDay(place: number, d: Date, of: number): { date: Date; in: number } {
  const { day } = roundOn(d, of), wait = (place - (day - 1) + of) % of;
  return { date: new Date((BEGAN + roundDays(d) + wait) * DAY), in: wait };
}

/** One country's day, as a calendar file. */
export function dayFile(name: string, iso: string, date: Date, site: string): string {
  const d = (x: Date) => x.toISOString().slice(0, 10).replace(/-/g, "");
  const text = (s: string) => s.replace(/([\\,;])/g, "\\$1");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ScriptureID//A country a day//EN", "BEGIN:VEVENT", `UID:country-${iso.toLowerCase()}-${d(date)}@scriptureid`, `DTSTAMP:${d(new Date())}T000000Z`, `DTSTART;VALUE=DATE:${d(date)}`, `DTEND;VALUE=DATE:${d(new Date(date.getTime() + DAY))}`, `SUMMARY:${text(`Pray for ${name}`)}`, `URL:${site}/pray/nations/${iso.toLowerCase()}`, "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
}
