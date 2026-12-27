import counted from "@/data/facts.json";

/* Numbers a page may say about the site. They are counted from the data by
   scripts/facts.mjs, and tests/facts.test.ts counts them again, so a page
   never claims more than is there. */
export const FACTS: { bibles: number; bibleLanguages: number; nations: number; siteLanguages: number } = counted;

/** "… Bible translations in … languages" */
export const BIBLES_HELD = `${FACTS.bibles} Bible translations in ${FACTS.bibleLanguages} languages`;

/** How many Christians face high levels of persecution, in millions, and who counted. A new list appears each January. */
export const PERSECUTED = { million: 388, source: "Open Doors, World Watch List 2026" };
