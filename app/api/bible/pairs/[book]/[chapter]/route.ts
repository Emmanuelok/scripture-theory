import { isBundled } from "@/data/bible/translations";
import { answer, chapterFrom, refuse, tooMany, versionFrom, whole } from "@/lib/server/bible/http";
import { pairedChapter } from "@/lib/server/bible/pairs";

/**
 * GET /api/bible/pairs/john/3?with=TWIAS,BSB&from=16&to=18
 * Which words of two Bibles keep company across the whole text. Counted, not
 * translated: `both` is how many verses hold both words, `of` how many hold
 * the first.
 */
export async function GET(req: Request, { params }: { params: Promise<{ book: string; chapter: string }> }) {
  const p = await params;
  const at = chapterFrom(p.book, p.chapter);
  if (at instanceof Response) return at;
  const url = new URL(req.url);
  const [one, two, more] = (url.searchParams.get("with") ?? "").split(",").map((s) => versionFrom(s.trim(), "BSB"));
  if (!one || !two || more !== undefined || one === two || !isBundled(one) || !isBundled(two)) return refuse("Name two Bibles we hold");
  const busy = tooMany(req, "bible-pairs", 60);
  if (busy) return busy;
  const from = whole(url.searchParams.get("from"), 1, 1, 200), to = whole(url.searchParams.get("to"), 200, from, 200);
  return answer(req, [one, two], async () => ({ ok: true, one, two, verses: await pairedChapter(at.book.id, at.chapter, one, two, from, to) }), { tag: `w${from}-${to}` });
}
