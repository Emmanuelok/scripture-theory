import { NextResponse } from "next/server";
import { dayKey, verseOfTheDay } from "@/data/daily-verses";

/* ──────────────────────────────────────────────────────────────────
   GET /api/verse-of-the-day — today's verse as JSON.

   Read by the service worker when the browser wakes it for the daily
   verse notification, and by the page for the first-open fallback.
   The verse turns over at midnight UTC, so the cache stays short.
────────────────────────────────────────────────────────────────── */

export const dynamic = "force-dynamic";

export function GET() {
  const now = new Date();
  const v = verseOfTheDay(now);
  return NextResponse.json(
    {
      date: dayKey(now),
      id: v.id,
      ref: v.ref,
      text: v.text,
      translation: v.translation,
      theme: v.theme,
      url: `/memory?verse=${encodeURIComponent(v.id)}`,
    },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=600" } },
  );
}
