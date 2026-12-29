/** Links are deliberately outside TranslationId. They cannot be selected
 * for comparison, used by the chapter API or saved as offline Bibles. */
export type ReadingLink = {
  id: string;
  name: string;
  language: string;
  languageNative: string;
  publisher: string;
  scope: string;
  url: string;
  provider: string;
  abbrev: string;
  nameEn?: string;
};

export type WorldEdition = {
  id: string;
  iso: string;
  name: string;
  nameEn?: string;
  language: string;
  languageNative?: string;
  abbrev: string;
  scope: "Complete Bible" | "New Testament" | "Old Testament" | "Other collection";
  books: number;
  chapters: number;
  publisher: string;
  license: string;
  rtl?: boolean;
  origin?: string;
};

export type CatalogueEntry = Pick<WorldEdition, "id" | "name" | "language" | "languageNative" | "abbrev"> & {
  nameEn?: string;
  iso?: string;
  year?: string | number;
  publisher?: string;
  scope?: string;
};

export function editionPath(id: string, book?: string, chapter?: number) {
  const path = "/bible/editions/" + encodeURIComponent(id);
  return book ? path + "?book=" + encodeURIComponent(book) + (chapter ? "&chapter=" + chapter : "") : path;
}

const aliases: Record<string, string> = {
  "Twi (Asante)": "Akan Asante Twi",
  "Twi (Akuapem)": "Akan Akuapem Twi",
  Chichewa: "Nyanja",
  Gikuyu: "Kikuyu Gĩkũyũ",
  Tagalog: "Filipino",
  Chinese: "Mandarin Simplified Traditional",
  "Albanian (Tosk)": "Albanian Shqip",
  Persian: "Farsi",
  Odia: "Oriya",
  Urdu: "اردو Devanagari",
  Punjabi: "Panjabi Gurmukhi",
  Greek: "Modern Greek",
  "Fula (Pulaar)": "Fulani Pulaar",
  "Sorani Kurdish": "Central Kurdish",
  Zulu: "isiZulu",
};
function fold(value: string) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[.\s_–-]+/g, " ").trim();
}

/** Keep vowel marks in non-Latin scripts. Search across several fields,
 * so that "Hindi IRV" and an edition's native name work in both pickers. */
export function matchesEdition(t: CatalogueEntry, query: string): boolean {
  const q = fold(query);
  if (!q) return true;
  const terms = fold([t.name, t.abbrev, t.nameEn, t.id, t.language, t.languageNative,
    t.publisher, t.year, t.iso, t.scope, aliases[t.language]].filter(Boolean).join(" "));
  return q.split(" ").every((word) => terms.includes(word));
}
