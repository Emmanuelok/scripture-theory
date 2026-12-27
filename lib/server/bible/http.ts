import "server-only";

import { NextResponse } from "next/server";
import { isBundled, isTranslationId, translations, type TranslationId } from "@/data/bible/translations";
import { getBook, type BookMeta } from "@/data/bible/canon";
import { isRuntimeFetchable } from "@/lib/bible-fetch";
import { rateLimit } from "@/lib/rate-limit";
import { bibleHash } from "./store";

/* ──────────────────────────────────────────────────────────────────
   How the Bible routes answer: one set of caching rules.

   Text we hold changes only when its file does, so its tag is made from
   the file's hash: a browser that has it asks "still the same?" and gets
   an empty 304. Text read live from its publisher is never kept.
   `X-May-Keep: 1` tells the service worker what a reader's device may
   store for reading offline.
────────────────────────────────────────────────────────────────── */

/** Change this when the shape of an answer changes. */
const SHAPE = "1";

export const HELD = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";
export const LIVE = "public, max-age=0, s-maxage=3600";

export function tagFor(versions: TranslationId[], extra = ""): string | null {
  if (!versions.every(isBundled)) return null;
  return `W/"${SHAPE}-${versions.map((v) => `${v}.${bibleHash(v as never)}`).join("-")}${extra ? `-${extra}` : ""}"`;
}

/** An answer about these Bibles, or 304 when the asker already has it. */
export async function answer(req: Request, versions: TranslationId[], make: () => Promise<unknown>, opts: { tag?: string; cache?: string } = {}): Promise<Response> {
  const etag = tagFor(versions, opts.tag);
  const keep = versions.every((v) => translations[v].mayKeep);
  const headers: Record<string, string> = {
    "Cache-Control": opts.cache ?? (etag ? HELD : LIVE),
    "X-May-Keep": keep ? "1" : "0",
    ...(etag ? { ETag: etag } : {}),
  };
  const have = req.headers.get("if-none-match");
  if (etag && have && have.split(",").some((t) => t.trim() === etag || t.trim() === "*")) return new Response(null, { status: 304, headers });
  const body = await make();
  if (body === null || body === undefined) return refuse("Not available just now", 404);
  return NextResponse.json(body, { headers });
}

/** Errors are never kept by a cache: a passing fault must not stick. */
export function refuse(error: string, status = 400): Response {
  return NextResponse.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store", "X-May-Keep": "0" } });
}

/** The version named in a request, or null when there is no such Bible. */
export function versionFrom(value: string | null | undefined, fallback: TranslationId = "BSB"): TranslationId | null {
  if (!value) return fallback;
  const id = value.toUpperCase();
  return isTranslationId(id) ? id : null;
}
export const canRead = (id: TranslationId) => isBundled(id) || isRuntimeFetchable(id);
export const whyNot = (id: TranslationId) =>
  translations[id].requiresKey ? `${translations[id].name} needs its publisher’s key on the server.` : `${translations[id].name} cannot be read just now.`;

export function chapterFrom(book: string, chapter: string): { book: BookMeta; chapter: number } | Response {
  const b = getBook(book);
  if (!b) return refuse("Unknown book", 404);
  const n = Number(chapter);
  // a real chapter only, so nobody can make up addresses and fill a cache with them
  if (!Number.isInteger(n) || n < 1 || n > b.chapters) return refuse("Invalid chapter");
  return { book: b, chapter: n };
}

export function whole(v: string | null, fallback: number, min: number, max: number): number {
  const n = v === null || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(Math.max(Math.trunc(n), min), max) : fallback;
}

export function tooMany(req: Request, name: string, limit: number): Response | null {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "anon";
  const rl = rateLimit(`${name}:${ip}`, limit, 60_000);
  return rl.ok ? null : NextResponse.json(
    { ok: false, error: "Too many requests. Try again in a moment." },
    { status: 429, headers: { "Retry-After": String(rl.retryAfterSec), "Cache-Control": "no-store", "X-May-Keep": "0" } },
  );
}
