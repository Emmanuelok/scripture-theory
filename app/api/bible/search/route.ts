import { NextResponse } from "next/server";
import { getBook } from "@/data/bible/canon";
import { translations } from "@/data/bible/translations";
import { MAX_QUERY_LENGTH } from "@/lib/bible-search";
import { answer, refuse, tooMany, whole } from "@/lib/server/bible/http";
import { findBook } from "@/lib/server/bible/names";
import { parsePassages, readSpan } from "@/lib/server/bible/passage";
import { searchable, searchVersion, versionForQuery } from "@/lib/server/bible/search";
import { bookName } from "@/lib/server/bible/store";
import { speaksIn } from "@/lib/server/bible/voices";

/**
 * GET /api/bible/search?q=…&version=BSB&limit=20&offset=0&book=john&testament=NT&said=jesus&also=KJV,WEB
 *
 * Searches every verse of one Bible in its own language (see lib/bible-search.ts
 * for the matching rules). With no version, the one in the script the words are
 * typed in is used. `said` keeps to the verses
 * where one person speaks. `also` counts the matches in up to three more Bibles.
 * Answers depend only on the address, so they are cached; the limiter only
 * guards against one client hammering uncached queries.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) return refuse("Missing query");
  if (q.length > MAX_QUERY_LENGTH) return refuse("Query too long");
  const asked = (url.searchParams.get("version") ?? url.searchParams.get("translation"))?.toUpperCase();
  if (asked && !searchable(asked)) return refuse("Unknown translation, or one that cannot be searched");
  const bookParam = url.searchParams.get("book") ?? undefined;
  if (bookParam && !getBook(bookParam)) return refuse("Unknown book");
  const busy = tooMany(req, "bible-search", 120);
  if (busy) return busy;

  const id = searchable(asked) ? asked : versionForQuery(q);
  const limit = whole(url.searchParams.get("limit"), 20, 1, 50), offset = whole(url.searchParams.get("offset"), 0, 0, 40_000);
  const t = url.searchParams.get("testament");
  const testament = t === "OT" || t === "NT" ? t : undefined;
  const said = url.searchParams.get("said"), only = said ? await speaksIn(said.slice(0, 60)) : undefined;
  if (only === null) return refuse("Nobody by that name speaks in the Bible");
  const result = await searchVersion(id, q, { limit, offset, book: bookParam, testament, only });

  // "John 3:16" typed into search is a reference, not a word hunt — hand the
  // caller the verse itself so it can offer a direct jump.
  const [span] = parsePassages(q, id).spans;
  let reference = null;
  if (span) {
    const p = span.whole ? null : await readSpan(span, id, 12);
    const at = p?.verses[0] ? { chapter: p.verses[0].c, verse: p.verses[0].v } : span.from;
    reference = {
      book: span.book,
      bookName: bookName(id, span.book),
      chapter: at.chapter,
      verse: span.whole ? null : at.verse,
      reference: p?.localReference ?? null,
      text: p ? p.verses.map((v) => v.t).join(" ") : null,
      href: span.whole ? `/bible/${span.book}/${span.from.chapter}` : `/verse/${span.book}/${at.chapter}/${at.verse}`,
    };
  } else if (!/\d/.test(q)) {
    // a book's name by itself opens the book
    const named = findBook(q, id, true);
    if (named && [...q].length > 2) reference = { book: named.book, bookName: bookName(id, named.book), chapter: null, verse: null, reference: null, text: null, href: `/bible/${named.book}` };
  }

  const also: { translation: string; name: string; total: number }[] = [];
  for (const other of (url.searchParams.get("also") ?? "").toUpperCase().split(",").slice(0, 3)) {
    if (!searchable(other) || other === result.translation) continue;
    const r = await searchVersion(other, q, { limit: 1, book: bookParam, testament });
    also.push({ translation: other, name: translations[other].name, total: r.total });
  }
  return answer(req, [result.translation], async () => ({
    ok: true, lang: translations[result.translation].iso, dir: translations[result.translation].dir, reference, also, ...result,
  }), { tag: `s${Buffer.from(url.search).toString("base64url").slice(0, 400)}` });
}

export function HEAD() {
  return new NextResponse(null, { status: 204 });
}
