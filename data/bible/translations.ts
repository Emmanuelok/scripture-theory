// The Bibles this site serves.
//
// data/bibles/versions.json is the one list: name, language, year, the people
// who made it, its licence and the exact words to show with it. The text of
// each one is held on our own server (data/bibles/<ID>), laid out by
// scripts/bible/build.mjs and proved against its source by
// scripts/bible/check.mjs.
//
// Two more can be read but are not held: the Bible in Basic English, which is
// in the public domain in the United States and unsettled elsewhere, and the
// ESV, which its publisher serves to sites that hold a key.
//
// Editorial standard for any translation we serve:
//   - Real, named, published by a recognised publisher or translation committee.
//   - Not a paraphrase, and not a sectarian edition the wider Church rejects.
//   - Never made by a machine. Scripture comes from named human translators.
//   - Its licence can be shown in the source itself.

import versionList from "@/data/bibles/versions.json";

export const BUNDLED_IDS = [
  // English
  "BSB", "WEB", "KJV", "ASV", "YLT", "DARBY", "DRA",
  // Europe
  "RVR1909", "VBL", "ALMEIDA", "NBV", "LSG", "LUT1912", "SYNODAL", "VULGATE",
  // Asia and the Arab world
  "CUV", "CUVT", "SVD", "HCV", "BENGALI", "TAMIL", "PCB", "VIET", "ADB1905",
  // Africa
  "TWIAS", "TWIAK", "EWE", "HAUSA", "YORUBA", "IGBO", "NENO", "LINGALA", "LUGANDA", "CHICHEWA",
  "SHONA", "NDEBELE", "GIKUYU", "DHOLUO", "OROMO", "MG1865",
  // Additional checked editions, stored as book packs
  "WEBBE", "BPM", "RCCV", "VIE1934", "BES", "VAMVAS", "FJND",
  "ELB1905", "WEBSTER", "ROTH", "NHEB", "RV1865", "FBV", "IRVHIN",
  "IRVASM", "IRVBEN", "IRVPAN", "IRVTAM", "IRVTEL", "IRVORI", "IRVURD",
] as const;
export type BundledId = (typeof BUNDLED_IDS)[number];
/** Read live from their own services; never stored here or on the reader's device. */
export type LiveId = "BBE" | "ESV";
export type TranslationId = BundledId | LiveId;

/** How a Bible numbers its verses. Everything is laid out on the English numbering; labels keep the rest. */
export type Numbering = "english" | "hebrew" | "vulgate" | "russian";

export type Licence = { id: string; name: string; url: string | null };

export type TranslationMeta = {
  id: TranslationId;
  /** The Bible's own name for itself, in its own script. */
  name: string;
  /** The name an English reader would look for. */
  nameEn: string;
  abbrev: string;
  language: string;
  languageNative: string;
  /** Language tag for `lang` attributes and voices. */
  iso: string;
  script: string;
  dir: "ltr" | "rtl";
  year: number | string;
  publisher: string;
  license: string;
  licence: Licence;
  source?: string;
  numbering: Numbering;
  note?: string;
  /** True when the whole Bible is held on our own server. */
  bundled: boolean;
  /** True when a reader may keep it on their own device. */
  mayKeep: boolean;
  /** True for licensed services that need a key on the server. */
  requiresKey?: boolean;
  /** The words to show with this Bible. */
  attribution: string;
};

type Listed = {
  id: string; name: string; nameEn: string; abbrev: string; language: string; languageNative: string;
  iso: string; script: string; dir: string; year: number | string; maker: string; licence: Licence;
  attribution: string; source: string; numbering: string; note?: string;
};

const held = (versionList as Listed[]).map((v): TranslationMeta => ({
  id: v.id as BundledId,
  name: v.name,
  nameEn: v.nameEn,
  abbrev: v.abbrev,
  language: v.language,
  languageNative: v.languageNative,
  iso: v.iso,
  script: v.script,
  dir: v.dir === "rtl" ? "rtl" : "ltr",
  year: v.year,
  publisher: v.maker,
  license: v.licence.name,
  licence: v.licence,
  source: v.source,
  numbering: v.numbering as Numbering,
  note: v.note,
  bundled: true,
  mayKeep: true,
  attribution: v.attribution,
}));

const live: TranslationMeta[] = [
  {
    id: "BBE", name: "Bible in Basic English", nameEn: "Bible in Basic English", abbrev: "BBE",
    language: "English", languageNative: "English", iso: "en", script: "Latin", dir: "ltr", year: 1949,
    publisher: "Samuel Henry Hooke; Cambridge University Press",
    license: "Public domain in the United States; unsettled elsewhere",
    licence: { id: "PD-US", name: "Public domain in the United States; unsettled elsewhere", url: null },
    source: "https://bible-api.com", numbering: "english", bundled: false, mayKeep: false,
    note: "Plain English from a small vocabulary. Read live from bible-api.com, because its rights outside the United States are not settled.",
    attribution: "Bible in Basic English, read live from bible-api.com.",
  },
  {
    id: "ESV", name: "English Standard Version", nameEn: "English Standard Version", abbrev: "ESV",
    language: "English", languageNative: "English", iso: "en", script: "Latin", dir: "ltr", year: 2001,
    publisher: "Crossway",
    license: "Licensed by Crossway",
    licence: { id: "Licensed", name: "Licensed by Crossway", url: "https://api.esv.org/" },
    source: "https://api.esv.org", numbering: "english", bundled: false, mayKeep: false, requiresKey: true,
    attribution:
      "Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), copyright © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved.",
    note: "Read live from Crossway. Under its terms it is not stored.",
  },
];

export const translations = Object.fromEntries(
  [...held, ...live].map((t) => [t.id, t]),
) as Record<TranslationId, TranslationMeta>;

/** The Bible a new reader opens. */
export const DEFAULT_TRANSLATION: TranslationId = "BSB";

export const bundledTranslations: BundledId[] = [...BUNDLED_IDS];

/**
 * Every Bible a reader can choose, in the order the lists show them. The ESV is
 * left out: it can only be read where the server holds Crossway's key, so
 * availableTranslations() (lib/bible.ts) adds it there and nowhere else.
 */
export const translationOrder: TranslationId[] = [
  ...BUNDLED_IDS.slice(0, 7), "BBE", ...BUNDLED_IDS.slice(7),
];

export const englishTranslations: TranslationId[] = translationOrder.filter((id) => translations[id].language === "English");

/** The languages held, in the order of the list, each with its Bibles. */
export const bibleLanguages: { language: string; native: string; iso: string; ids: TranslationId[] }[] = (() => {
  const out: { language: string; native: string; iso: string; ids: TranslationId[] }[] = [];
  for (const id of translationOrder) {
    const t = translations[id];
    const row = out.find((l) => l.language === t.language);
    if (row) row.ids.push(id);
    else out.push({ language: t.language, native: t.languageNative, iso: t.iso, ids: [id] });
  }
  return out;
})();

/** The Bible to quote from for a page in this language ("sw" -> NENO). */
export function bibleForLanguage(iso: string): BundledId {
  const want = iso.toLowerCase();
  // The Almeida we hold is printed in the spelling of 1911, which today's readers would take for mistakes.
  if (want.split("-")[0] === "pt") return "NBV";
  const hit =
    held.find((t) => t.iso.toLowerCase() === want) ??
    held.find((t) => t.iso.toLowerCase().split("-")[0] === want.split("-")[0]);
  return (hit?.id as BundledId) ?? "BSB";
}

export function isTranslationId(id: string): id is TranslationId {
  return Object.prototype.hasOwnProperty.call(translations, id);
}
export function isBundled(id: string): id is BundledId {
  return isTranslationId(id) && translations[id].bundled;
}

// Why this list is what it is (shown on /bible/translations).
export const EDITORIAL_NOTE =
  "Each Bible here is a published translation made by human translators, and none is made by a machine. Every one we hold is either in the public domain or openly licensed by the people who made it, and we show whose work it is. We do not carry paraphrases, sectarian editions, or any Bible whose licence we cannot show you.";
