import { getBook } from "@/data/bible/canon";
import { answer, refuse, tooMany, whole } from "@/lib/server/bible/http";
import { occurrences, parseStrongs, WORDS_CREDIT } from "@/lib/server/bible/words";

/** GET /api/bible/word/G26?limit=20&offset=0&book=john — one original word and every verse where it occurs. */
export async function GET(req: Request, { params }: { params: Promise<{ strongs: string }> }) {
  const { strongs } = await params;
  const key = parseStrongs(strongs);
  if (!key) return refuse("Unknown word");
  const url = new URL(req.url);
  const book = url.searchParams.get("book") ?? undefined;
  if (book && !getBook(book)) return refuse("Unknown book");
  const busy = tooMany(req, "bible-word", 120);
  if (busy) return busy;
  const limit = whole(url.searchParams.get("limit"), 20, 1, 50), offset = whole(url.searchParams.get("offset"), 0, 0, 40_000);
  const found = await occurrences(key.join(""), { limit, offset, book });
  if (!found) return refuse("Unknown word", 404);
  return answer(req, ["BSB"], async () => ({ ok: true, translation: "BSB", credit: WORDS_CREDIT, ...found }), { tag: `w${key.join("")}-${book ?? ""}-${offset}-${limit}` });
}
