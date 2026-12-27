import { NextResponse } from "next/server";
import { chapterFrom, HELD, refuse, versionFrom } from "@/lib/server/bible/http";
import { chapterRecording } from "@/lib/tts/bible-audio";
import { humanReadings } from "@/lib/tts/recordings";

/**
 * GET /api/bible/audio/BSB/john/3 — who reads this chapter aloud. `play` is
 * the recording this site serves (with "human" or "computer" in `kind`), or
 * null; `people` are the readers who gave a recording of this Bible away.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ translation: string; book: string; chapter: string }> }) {
  const p = await params;
  const id = versionFrom(p.translation);
  if (!id) return refuse("Unknown translation");
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  return NextResponse.json(
    {
      ok: true, translation: id, book: at.book.id, chapter: at.chapter,
      play: chapterRecording(id, at.book.id, at.chapter),
      people: humanReadings(id, at.book.id, at.chapter),
    },
    { headers: { "Cache-Control": HELD } },
  );
}
