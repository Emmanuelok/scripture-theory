import "server-only";
import { FACTS } from "@/lib/facts";
import inventory from "@/data/bibles/world.json";
import type { WorldEdition } from "@/lib/bible-catalogue";

// IDs are case-sensitive and are the only permitted keys for upstream files.
export const worldEditions = inventory as WorldEdition[];
const byId = new Map(worldEditions.map(entry => [entry.id, entry]));
export function worldEdition(id: string) {
  return byId.get(id);
}

export function editionTotals(ids: readonly string[]) {
  const extra = ids.includes("ESV") ? 1 : 0;
  return {
    editions: FACTS.editions + extra, languages: FACTS.editionLanguages,
    bibles: FACTS.bibles + extra, bibleLanguages: FACTS.bibleLanguages,
    english: FACTS.englishEditions + extra, offline: FACTS.offline,
    newTestaments: FACTS.newTestaments, oldTestaments: FACTS.oldTestaments, collections: FACTS.collections,
  };
}
