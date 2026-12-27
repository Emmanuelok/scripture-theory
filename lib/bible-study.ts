import type { Parallel, RichChapter, versionLine } from "@/lib/server/bible/chapter";
import type { occurrences, wordsInChapter } from "@/lib/server/bible/words";
import type { CrossRef } from "@/lib/server/bible/xrefs";
import type { TranslationId } from "@/data/bible/translations";
import type { HumanReading } from "@/lib/tts/recordings";
import type { ChapterRecording } from "@/lib/tts/bible-audio";

/* ──────────────────────────────────────────────────────────────────
   The Bible routes, for a page to call. One function to a route, typed by
   what the server sends. Each gives null when the answer cannot be had
   (offline, for one), so a page goes on with what it already shows.
────────────────────────────────────────────────────────────────── */

type Credit = { text: string; link?: string };
type Version = ReturnType<typeof versionLine>;

async function ask<T>(path: string, signal?: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(path, { signal });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}
const query = (o: Record<string, string | number | undefined>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== "") q.set(k, String(v));
  return q.size ? `?${q}` : "";
};

/** A chapter as a page: paragraphs, poetry, headings, footnotes, words of Jesus, who speaks. */
export const richChapter = (id: TranslationId, book: string, chapter: number, signal?: AbortSignal) =>
  ask<RichChapter & { ok: true; version: Version }>(`/api/bible/rich/${id}/${book}/${chapter}`, signal);

/** Up to six Bibles side by side. */
export const parallel = (ids: TranslationId[], book: string, chapter: number, opts: { from?: number; to?: number } = {}, signal?: AbortSignal) =>
  ask<Parallel & { ok: true; versionInfo: Version[] }>(`/api/bible/parallel/${book}/${chapter}${query({ with: ids.join(","), ...opts })}`, signal);

/** The Greek or Hebrew behind the words of a BSB chapter: which letters of each verse stand for which word. */
export const wordsOf = (book: string, chapter: number, signal?: AbortSignal) =>
  ask<{ ok: true; credit: Credit } & Awaited<ReturnType<typeof wordsInChapter>>>(`/api/bible/words/${book}/${chapter}`, signal);

/** One Greek or Hebrew word and the verses where it stands. */
export const originalWord = (strongs: string, opts: { limit?: number; offset?: number; book?: string } = {}, signal?: AbortSignal) =>
  ask<{ ok: true; credit: Credit } & NonNullable<Awaited<ReturnType<typeof occurrences>>>>(`/api/bible/word/${strongs}${query(opts)}`, signal);

/** The cross-references of one verse: ours first, then the ones most readers agreed on. */
export const crossReferencesOf = (
  book: string, chapter: number, verse: number,
  opts: { limit?: number; offset?: number; version?: TranslationId } = {}, signal?: AbortSignal,
) => ask<{ ok: true; credit: Credit; total: number; refs: CrossRef[] }>(`/api/bible/xrefs/${book}/${chapter}${query({ verse, ...opts })}`, signal);

/** Who reads this chapter aloud, and whether that is a person. */
export const readingsOf = (id: TranslationId, book: string, chapter: number, signal?: AbortSignal) =>
  ask<{ ok: true; play: ChapterRecording | null; people: HumanReading[] }>(`/api/bible/audio/${id}/${book}/${chapter}`, signal);
