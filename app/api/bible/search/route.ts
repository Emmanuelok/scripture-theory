import { NextResponse } from "next/server";
import { getBook } from "@/data/bible/canon";
import { webIndex, webVerse } from "@/lib/bible-corpus";
import { MAX_QUERY_LENGTH, searchBible } from "@/lib/bible-search";
import { parseReference } from "@/lib/reference";
import { rateLimit } from "@/lib/rate-limit";

/**
 * GET /api/bible/search?q=…&limit=20&offset=0&book=john&testament=NT
 *
 * Searches every verse of the World English Bible (see lib/bible-search.ts
 * for the matching rules). Responses are deterministic per URL, so they are
 * CDN-cached; the limiter only guards against a single client hammering
 * uncached query permutations.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json({ ok: false, error: "Missing query" }, { status: 400 });
  }
  if (q.length > MAX_QUERY_LENGTH) {
    return NextResponse.json({ ok: false, error: "Query too long" }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "anon";
  const rl = rateLimit(`bible-search:${ip}`, 120, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many searches — try again in a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  const limitRaw = Number(url.searchParams.get("limit") ?? 20);
  const offsetRaw = Number(url.searchParams.get("offset") ?? 0);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(Math.trunc(limitRaw), 1), 50) : 20;
  const offset = Number.isFinite(offsetRaw) ? Math.min(Math.max(Math.trunc(offsetRaw), 0), 40_000) : 0;

  const bookParam = url.searchParams.get("book") ?? undefined;
  if (bookParam && !getBook(bookParam)) {
    return NextResponse.json({ ok: false, error: "Unknown book" }, { status: 400 });
  }
  const testamentParam = url.searchParams.get("testament");
  const testament = testamentParam === "OT" || testamentParam === "NT" ? testamentParam : undefined;

  const result = searchBible(webIndex(), q, { limit, offset, book: bookParam, testament });

  // "John 3:16" typed into search is a reference, not a word hunt — hand the
  // caller the verse itself so it can offer a direct jump.
  const ref = parseReference(q);
  const reference = ref
    ? {
        book: ref.bookId,
        bookName: ref.bookName,
        chapter: ref.chapter,
        verse: ref.verse ?? null,
        text: ref.verse ? (webVerse(ref.bookId, ref.chapter, ref.verse) ?? null) : null,
        href: ref.verse
          ? `/verse/${ref.bookId}/${ref.chapter}/${ref.verse}`
          : `/bible/${ref.bookId}/${ref.chapter}`,
      }
    : null;

  return NextResponse.json(
    { ok: true, translation: "WEB", reference, ...result },
    { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
