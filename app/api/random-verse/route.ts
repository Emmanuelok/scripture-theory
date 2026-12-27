import { NextResponse } from "next/server";
import { getBook } from "@/data/bible/canon";
import { DEFAULT_TRANSLATION, isBundled } from "@/data/bible/translations";
import { DAILY_VERSES } from "@/data/daily-verses";
import { parseReference } from "@/lib/reference";
import { heldChapter } from "@/lib/bible-corpus";
import { refuse, versionFrom } from "@/lib/server/bible/http";

/* GET /api/random-verse — a well-loved verse, for the "Encourage me" button.
   ?version=NENO gives it in that Bible. */

export const dynamic = "force-dynamic";

const PSALMS: [number, number[]][] = [[1, [1, 2, 3, 6]], [23, [1, 2, 3, 4, 5, 6]], [100, [1, 3, 5]], [117, [1, 2]], [150, [6]]];
/** The psalms this button began with, and every single verse chosen for the year. */
const FAVORITES = [
  ...PSALMS.flatMap(([chapter, list]) => list.map((verse) => ({ book: "psalms", chapter, verse }))),
  ...DAILY_VERSES.flatMap((d) => {
    const r = /\d[-–]\d/.test(d.ref) ? null : parseReference(d.ref);
    return r?.verse ? [{ book: r.bookId, chapter: r.chapter, verse: r.verse }] : [];
  }),
];

export async function GET(req: Request) {
  const id = versionFrom(new URL(req.url).searchParams.get("version"), DEFAULT_TRANSLATION);
  if (!id || !isBundled(id)) return refuse("Unknown translation");
  const pick = FAVORITES[Math.floor(Math.random() * FAVORITES.length)];
  const row = heldChapter(pick.book, pick.chapter, id)?.verses.find((v) => v.v <= pick.verse && (v.to ?? v.v) >= pick.verse);
  if (!row) return refuse("Not available just now", 500);
  return NextResponse.json(
    { ok: true, book: pick.book, bookName: getBook(pick.book)!.name, chapter: pick.chapter, verse: row.v, text: row.t, translation: id },
    { headers: { "Cache-Control": "no-store" } },
  );
}
