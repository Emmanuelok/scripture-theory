import counted from "@/data/facts.json";

/* Numbers a page may say about the site. They are counted from the data by
   scripts/facts.mjs, and tests/facts.test.ts counts them again, so a page
   never claims more than is there. */
export const FACTS = counted;

export const BIBLES_HELD = `${FACTS.editions.toLocaleString("en-US")} Scripture editions in ${FACTS.editionLanguages.toLocaleString("en-US")} languages, including ${FACTS.bibles} complete Bibles`;

/** How many Christians face high levels of persecution, in millions, and who counted. A new list appears each January. */
export const PERSECUTED = { million: 388, source: "Open Doors, World Watch List 2026" };
