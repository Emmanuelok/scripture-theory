import { canon, getBook, type BookMeta } from "@/data/bible/canon";
import type { ChapterText } from "@/data/bible/seed";
import {
  DEFAULT_TRANSLATION, translations, translationOrder, type TranslationId, type TranslationMeta,
} from "@/data/bible/translations";
import { isRuntimeFetchable } from "@/lib/bible-fetch";

/* What can be read. The text itself comes from lib/server/bible (server only). */

/** Every Bible a reader can choose on this server: all we hold, and the live ones that can be reached. */
export function availableTranslations(): TranslationId[] {
  const out = [...translationOrder];
  if (isRuntimeFetchable("ESV")) out.splice(out.indexOf("BBE") + 1, 0, "ESV");
  return out;
}

export function loadedChaptersOf(bookId: string): number[] {
  return Array.from({ length: getBook(bookId)?.chapters ?? 0 }, (_, i) => i + 1);
}

export { canon, getBook, translations, translationOrder, DEFAULT_TRANSLATION };
export type { BookMeta, ChapterText, TranslationId, TranslationMeta };
