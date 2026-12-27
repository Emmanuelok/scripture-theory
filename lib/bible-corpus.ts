import "server-only";

import type { ChapterText } from "@/data/bible/seed";
import { DEFAULT_TRANSLATION, type BundledId, type TranslationId } from "@/data/bible/translations";
import { readChapter, readChapterSync } from "@/lib/server/bible/chapter";

/* The two lookups pages use most. Everything else about the text — whole
   pages, Bibles side by side, passages, search — is in lib/server/bible. */

/** A chapter in any Bible a reader can choose; from our own files for all but BBE and ESV. */
export function getChapterServer(bookId: string, chapter: number, translation: TranslationId = DEFAULT_TRANSLATION): Promise<ChapterText | undefined> {
  return readChapter(bookId, chapter, translation);
}

/** A chapter of a Bible we hold, without waiting. */
export function heldChapter(bookId: string, chapter: number, id: BundledId = "BSB"): ChapterText | undefined {
  return readChapterSync(bookId, chapter, id);
}
