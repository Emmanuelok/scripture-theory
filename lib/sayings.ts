import type { Saying } from "@/data/sayings";
import { near, stemsOf } from "@/lib/remember";

/** The well-known saying somebody typed, if it is one: nearly all its words there, and little else. */
export function sayingFor(typed: string, sayings: Saying[]): Saying | null {
  const mine = stemsOf(typed); if (mine.length < 2) return null;
  let best: Saying | null = null, most = 0;
  for (const s of sayings) if (!s.unless?.test(typed)) for (const w of [s.say, ...(s.also ?? [])]) {
    const has = [...new Set(stemsOf(w))], typedSet = [...new Set(mine)], hit = has.filter((x) => typedSet.some((y) => x === y || (x.length > 4 && near(x, y)))).length;
    const score = (2 * hit) / (has.length + typedSet.length);
    if (score > most) { most = score; best = s; }
  }
  return most >= 0.8 ? best : null;
}
export type Verdict = "yes" | "close" | "unsure";
/** How sure the words are Scripture, from how much of them stands in one verse. */
export const verdict = (share: number, words: number): Verdict => (share >= (words < 5 ? 0.93 : 0.86) ? "yes" : share >= 0.62 ? "close" : "unsure");
