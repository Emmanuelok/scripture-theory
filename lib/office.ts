import { canon } from "@/data/bible/canon";
import { collectFor, type Collect } from "@/data/collects";
import type { OfficeId } from "@/data/hours";
import { calendarDay, dayOfYearUTC } from "@/lib/date-helpers";

/* ──────────────────────────────────────────────────────────────────
   Daily prayer that changes with the day. Rules and tables, no AI:

     · all 150 psalms in 30 days, morning and evening (the old round of the
       prayer book), Psalm 119 eight verses at a time at midday, and a short
       night psalm;
     · the Old Testament in two years, in the morning;
     · the New Testament every year in the evening, the gospels twice, Luke's
       birth of Jesus at Christmas and Isaiah's songs of comfort in Advent;
     · a song from Scripture for the weekday;
     · the prayer of the week (data/collects.ts).
────────────────────────────────────────────────────────────────── */

export type Span = { book: string; chapter: number; from?: number; to?: number };
export const OFFICE_LENGTHS = [3, 8, 15] as const;
export type OfficeMinutes = (typeof OFFICE_LENGTHS)[number];

/** Day of the month: the psalms for morning | evening. "119:33-72" is part of a psalm. */
const ROUND = [
  "1-5|6-8", "9-11|12-14", "15-17|18", "19-21|22-23", "24-26|27-29", "30-31|32-34", "35-36|37", "38-40|41-43", "44-46|47-49", "50-52|53-55",
  "56-58|59-61", "62-64|65-67", "68|69-70", "71-72|73-74", "75-77|78", "79-81|82-85", "86-88|89", "90-92|93-94", "95-97|98-101", "102-103|104",
  "105|106", "107|108-109", "110-113|114-115", "116-118|119:1-32", "119:33-72|119:73-104", "119:105-144|119:145-176", "120-125|126-131", "132-135|136-138", "139-140|141-143", "144-146|147-150",
];
const psalms = (s: string): Span[] => {
  const [ch, verses] = s.split(":");
  if (verses) { const [from, to] = verses.split("-").map(Number); return [{ book: "psalms", chapter: Number(ch), from, to }]; }
  const [a, z = a] = ch.split("-").map(Number);
  return Array.from({ length: z - a + 1 }, (_, i) => ({ book: "psalms", chapter: a + i }));
};
const NIGHT: Span[] = [{ book: "psalms", chapter: 4 }, { book: "psalms", chapter: 91 }, { book: "psalms", chapter: 134 }, { book: "psalms", chapter: 31, from: 1, to: 5 }, { book: "psalms", chapter: 16 }, { book: "psalms", chapter: 121 }, { book: "psalms", chapter: 63, from: 1, to: 8 }];

/** The psalms of an hour. Verse numbers are the English ones. */
export function psalmsFor(id: OfficeId, date: Date): Span[] {
  const d = calendarDay(date);
  if (id === "night") return [NIGHT[d.getUTCDay()]];
  if (id === "midday") { const n = dayOfYearUTC(d) % 22; return [{ book: "psalms", chapter: 119, from: n * 8 + 1, to: n * 8 + 8 }]; }
  return psalms(ROUND[Math.min(30, d.getUTCDate()) - 1].split("|")[id === "morning" ? 0 : 1]);
}

const chaptersOf = (book: string, from = 1, to = canon.find((b) => b.id === book)!.chapters): Span[] => Array.from({ length: to - from + 1 }, (_, i) => ({ book, chapter: from + i }));

/** The New Testament year, from Dec 24. Every chapter once, the gospels a second time, and Isaiah 40 to 55 up to Dec 23. */
const NEW_YEAR: Span[] = [
  "luke", "acts", "romans", "1corinthians", "2corinthians", "mark", "galatians", "ephesians", "philippians", "colossians", "1thessalonians", "2thessalonians", "john", "1timothy", "2timothy", "titus", "philemon",
  "hebrews", "matthew", "james", "1peter", "2peter", "1john", "2john", "3john", "jude", "revelation", "mark", "luke", "john", "matthew",
].flatMap((b) => chaptersOf(b)).concat(chaptersOf("isaiah", 40, 55));

/**
 * Chapters no hour of prayer reads: lists of names, camps, borders and offerings, rules on skin and cloth, the
 * measurements of buildings, and two of violence (Judges 19, Ezekiel 23) that nobody should meet unprepared
 * beside a child. With them left out, two years hold the rest at a chapter a day.
 */
export const LEFT_OUT: Record<string, number[]> = {
  genesis: [36], exodus: [36, 37, 38, 39], leviticus: [13, 14, 15], numbers: [1, 2, 3, 4, 7, 26, 28, 29, 33, 34], joshua: [12, 13, 15, 16, 17, 18, 19, 21], judges: [19],
  "1chronicles": [1, 2, 3, 4, 5, 6, 7, 8, 9, 23, 24, 25, 26, 27], ezra: [2], nehemiah: [7, 11], ezekiel: [23, 40, 41, 42, 48],
};
/** The Old Testament without the psalms, a chapter a day for two years. */
const OLD_YEARS: Span[] = canon.filter((b) => b.testament === "OT" && b.id !== "psalms").flatMap((b) => chaptersOf(b.id)).filter((c) => !LEFT_OUT[c.book]?.includes(c.chapter));

/** Day of a year of 365: Feb 29 is given its own readings, so every other date keeps its place. */
function dayOf365(d: Date): number {
  const y = d.getUTCFullYear(), leap = new Date(Date.UTC(y, 1, 29)).getUTCMonth() === 1;
  const n = dayOfYearUTC(d);
  return leap && n > 60 ? n - 1 : n;
}
const isLeapDay = (d: Date) => d.getUTCMonth() === 1 && d.getUTCDate() === 29;

export function readingFor(id: OfficeId, date: Date): Span[] {
  const d = calendarDay(date), n = dayOf365(d);
  if (id === "morning") return isLeapDay(d) ? [{ book: "ecclesiastes", chapter: 3 }] : [OLD_YEARS[(d.getUTCFullYear() % 2) * 365 + n - 1]];
  if (id === "evening") return isLeapDay(d) ? [{ book: "1corinthians", chapter: 13 }] : [NEW_YEAR[(n - 358 + 365) % 365]];
  return [];
}

/** Songs from Scripture, by weekday from Sunday. */
const SONGS: Partial<Record<OfficeId, [string, Span][]>> = {
  morning: [
    ["The song of Zechariah", { book: "luke", chapter: 1, from: 68, to: 79 }], ["The first song of Isaiah", { book: "isaiah", chapter: 12, from: 2, to: 6 }], ["The song of Moses", { book: "exodus", chapter: 15, from: 1, to: 13 }],
    ["The song of Zechariah", { book: "luke", chapter: 1, from: 68, to: 79 }], ["The second song of Isaiah", { book: "isaiah", chapter: 55, from: 6, to: 11 }], ["The song of the servant", { book: "isaiah", chapter: 53, from: 3, to: 6 }], ["The third song of Isaiah", { book: "isaiah", chapter: 60, from: 1, to: 3 }],
  ],
  evening: [
    ["The song of Mary", { book: "luke", chapter: 1, from: 46, to: 55 }], ["The song of the Lamb", { book: "revelation", chapter: 15, from: 3, to: 4 }], ["The song of Mary", { book: "luke", chapter: 1, from: 46, to: 55 }],
    ["The song of Christ’s glory", { book: "philippians", chapter: 2, from: 6, to: 11 }], ["The song of Mary", { book: "luke", chapter: 1, from: 46, to: 55 }], ["The song of the redeemed", { book: "revelation", chapter: 5, from: 9, to: 13 }], ["The firstborn of all creation", { book: "colossians", chapter: 1, from: 15, to: 20 }],
  ],
  night: Array.from({ length: 7 }, () => ["The song of Simeon", { book: "luke", chapter: 2, from: 29, to: 32 }] as [string, Span]),
};
export const songFor = (id: OfficeId, date: Date): { name: string; span: Span } | null => {
  const s = SONGS[id]?.[calendarDay(date).getUTCDay()];
  return s ? { name: s[0], span: s[1] } : null;
};
export const prayerOfTheWeek = (date: Date): Collect => collectFor(calendarDay(date));

/** Words of Scripture each part may hold, at a reader's pace. */
export const OFFICE_ROOM: Record<OfficeMinutes, { psalm: number; reading: number; song: boolean; quiet: number; collect: boolean }> = {
  3: { psalm: 170, reading: 0, song: false, quiet: 0, collect: false },
  8: { psalm: 460, reading: 420, song: false, quiet: 30, collect: true },
  15: { psalm: 1000, reading: 900, song: true, quiet: 90, collect: true },
};

/** A calendar file with a daily entry for each hour chosen. Times float: they stay the reader's own wherever they are. */
export function hoursCalendar(times: { id: OfficeId; name: string; time: string }[], from: Date, url: string): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${from.getFullYear()}${pad(from.getMonth() + 1)}${pad(from.getDate())}`;
  const stamp = from.toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ScriptureID//Daily prayer//EN",
    ...times.flatMap((t) => [
      "BEGIN:VEVENT", `UID:${t.id}-prayer@scriptureid`, `DTSTAMP:${stamp}`, `DTSTART:${day}T${t.time.replace(":", "")}00`, "DURATION:PT10M", "RRULE:FREQ=DAILY",
      `SUMMARY:${t.name}`, `URL:${url}`, "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${t.name}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT",
    ]),
    "END:VCALENDAR", "",
  ].join("\r\n");
}
