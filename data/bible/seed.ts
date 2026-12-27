// The shape of a chapter as it travels to the reader, and the few short psalms
// that travel with the page itself (the Today card and the on-device search).
// The words are generated from our own files: node scripts/bible/seed.mjs.

import type { TranslationId } from "./translations";
import psalms from "./seed.json";

export type Verse = {
  v: number;
  t: string;
  /** the last verse, where an edition prints several verses as one */
  to?: number;
  /** the edition's own number for the verse, where that differs ("51:3") */
  n?: string;
};
export type ChapterText = {
  book: string;
  chapter: number;
  translation: TranslationId;
  verses: Verse[];
};

export const seed = psalms as ChapterText[];
