import { easterSunday, feastsInYear } from "@/lib/calendar";

/* ──────────────────────────────────────────────────────────────────
   One Church, more than one calendar. The Western year is in lib/calendar.ts.
   Here are the Eastern dates (Easter by the Julian reckoning, kept by nearly
   every Orthodox church) and the Ethiopian and Coptic calendar. Every Date is
   noon UTC-safe: read it with getUTC*.
────────────────────────────────────────────────────────────────── */

export type Tradition = "western" | "orthodox" | "ethiopian";
const DAY = 86_400_000;
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));
const plus = (d: Date, n: number) => new Date(d.getTime() + n * DAY);

/** Days the Julian calendar runs behind: 13 until the year 2100, then 14. */
const behind = (year: number, month = 3) => { const y = month < 3 ? year - 1 : year; return Math.floor(y / 100) - Math.floor(y / 400) - 2; };
/** A Julian date on the calendar the world uses. */
export const fromJulian = (y: number, m: number, d: number) => plus(utc(y, m, d), behind(y, m));

/** Orthodox Easter (Meeus, Julian computus). */
export function pascha(year: number): Date {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
  const n = d + e + 114;
  return fromJulian(year, Math.floor(n / 31), (n % 31) + 1);
}

export const ETHIOPIAN_MONTHS = ["Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit", "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"];
/** Days from the epoch to Meskerem 1 of a year. Every fourth year ends with a sixth day of Pagume. */
const start = (year: number) => 365 * (year - 1) + Math.floor(year / 4);
// counted back from a day everyone agrees on: the Ethiopian year 2000 began on September 12, 2007
const EPOCH = Date.UTC(2007, 8, 12) - start(2000) * DAY;

export function toEthiopian(date: Date): { year: number; month: number; day: number } {
  const n = Math.floor((date.getTime() - EPOCH) / DAY);
  let year = Math.floor(n / 365.25) + 1;
  while (start(year + 1) <= n) year++;
  while (start(year) > n) year--;
  const left = n - start(year);
  return { year, month: Math.floor(left / 30) + 1, day: (left % 30) + 1 };
}
export const fromEthiopian = (year: number, month: number, day: number) => new Date(EPOCH + (start(year) + (month - 1) * 30 + day - 1) * DAY);

export type YearFeast = { name: string; date: Date; what: string };

/** The great days of one tradition that fall in a year of the common calendar, in order. */
export function feastsOf(tradition: Tradition, year: number): YearFeast[] {
  if (tradition === "western") return feastsInYear(year).map((f) => ({ name: f.feast.name, date: f.date, what: f.feast.tagline }));
  const easter = pascha(year);
  const movable: YearFeast[] = [
    { name: "The Great Fast begins", date: plus(easter, tradition === "orthodox" ? -48 : -55), what: tradition === "orthodox" ? "Forty days of prayer and fasting, and then Holy Week." : "Hudade, fifty-five days without meat or milk." },
    { name: tradition === "orthodox" ? "Palm Sunday" : "Hosanna", date: plus(easter, -7), what: "Jesus rides into Jerusalem." },
    { name: tradition === "orthodox" ? "Great Friday" : "Siklet", date: plus(easter, -2), what: "The crucifixion of Jesus." },
    { name: tradition === "orthodox" ? "Pascha" : "Fasika", date: easter, what: "Christ is risen." },
    { name: tradition === "orthodox" ? "The Ascension" : "Erget", date: plus(easter, 39), what: "Jesus returns to the Father." },
    { name: tradition === "orthodox" ? "Pentecost" : "Peraklitos", date: plus(easter, 49), what: "The Holy Spirit is given." },
  ];
  const near = (make: (y: number) => Date) => [year - 1, year, year + 1].map(make).filter((d) => d.getUTCFullYear() === year);
  const fixed: YearFeast[] = tradition === "orthodox"
    ? [
      ...near((y) => fromJulian(y, 12, 25)).map((date) => ({ name: "The Nativity, by the old calendar", date, what: "Christmas in Russia, Serbia, Georgia, Jerusalem and more. Many other Orthodox churches keep December 25." })),
      ...near((y) => fromJulian(y, 1, 6)).map((date) => ({ name: "Theophany, by the old calendar", date, what: "The baptism of Jesus in the Jordan." })),
      ...near((y) => fromJulian(y, 8, 6)).map((date) => ({ name: "The Transfiguration, by the old calendar", date, what: "The glory of Jesus on the mountain." })),
    ]
    : [
      ...near((y) => fromEthiopian(y - 7, 1, 1)).map((date) => ({ name: "Enkutatash", date, what: "The Ethiopian new year, when the rains end and the yellow daisies open." })),
      ...near((y) => fromEthiopian(y - 7, 1, 17)).map((date) => ({ name: "Meskel", date, what: "The finding of the true cross, with great fires the evening before." })),
      ...near((y) => fromEthiopian(y - 8, 4, y % 4 === 0 ? 28 : 29)).map((date) => ({ name: "Genna", date, what: "The birth of Jesus." })),
      ...near((y) => fromEthiopian(y - 8, 5, 11)).map((date) => ({ name: "Timkat", date, what: "The baptism of Jesus, with processions to the water." })),
    ];
  return [...movable, ...fixed].sort((a, b) => a.date.getTime() - b.date.getTime());
}

/** The next great day of a tradition, today included. */
export function nextOf(tradition: Tradition, today: Date): YearFeast & { in: number } {
  const day = utc(today.getUTCFullYear(), today.getUTCMonth() + 1, today.getUTCDate()).getTime();
  const all = [0, 1].flatMap((n) => feastsOf(tradition, today.getUTCFullYear() + n));
  const f = all.find((x) => x.date.getTime() >= day)!;
  return { ...f, in: Math.round((f.date.getTime() - day) / DAY) };
}

/** In some years the two Easters are the same Sunday. */
export const eastersMeet = (year: number) => easterSunday(year).getTime() === pascha(year).getTime();

/** A calendar file of whole-day feasts, for two years from now. */
export function feastsCalendar(traditions: Tradition[], from: Date): string {
  const key = (d: Date) => d.toISOString().slice(0, 10).replaceAll("-", "");
  const clean = (s: string) => s.replace(/([\\;,])/g, "\\$1");
  // lines longer than 75 bytes are folded, as calendars expect
  const fold = (l: string) => { const out: string[] = []; let line = "", n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(line); line = " "; n = 1; } line += ch; n += b; } return [...out, line].join("\r\n"); };
  const seen = new Set<string>();
  const events = traditions.flatMap((t) => [0, 1].flatMap((n) => feastsOf(t, from.getUTCFullYear() + n).map((f) => ({ t, f })))).filter(({ f }) => { const k = `${f.name}${key(f.date)}`; return f.date.getTime() >= from.getTime() - DAY && !seen.has(k) && seen.add(k); });
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ScriptureID//The Church year//EN",
    ...events.flatMap(({ t, f }) => ["BEGIN:VEVENT", `UID:${t}-${key(f.date)}-${f.name.toLowerCase().replace(/[^a-z]+/g, "-")}@scriptureid`, `DTSTAMP:${key(from)}T000000Z`, `DTSTART;VALUE=DATE:${key(f.date)}`, `DTEND;VALUE=DATE:${key(plus(f.date, 1))}`, `SUMMARY:${clean(f.name)}`, `DESCRIPTION:${clean(f.what)}`, "TRANSP:TRANSPARENT", "END:VEVENT"]),
    "END:VCALENDAR", ""].map(fold).join("\r\n");
}
