import "server-only";
import inventory from "@/data/bibles/world.json";
import type { WorldEdition } from "@/lib/bible-catalogue";

// IDs are case-sensitive and are the only permitted keys for upstream files.
export const worldEditions = inventory as WorldEdition[];
const byId = new Map(worldEditions.map(entry => [entry.id, entry]));
export function worldEdition(id: string) {
  return byId.get(id);
}
