/* One plain English word or two for a Hebrew or Greek one: the way the Berean Bible most often says it. */

const SMALL = new Set("a an and any are as at be been being but by did do does for from had has have he her him his i in into is it its let may me my no nor not of on one or our out own shall she so some such than that the their them then there these they this those to up upon us was we were what when which who whom will with would you your yours".split(" "));

/** The ways English says it, with "his", "of" and "the" set aside: [["loving devotion", 160], ["kindness", 40], …] */
export function waysOfSaying(renderings: [string, number][]): [string, number][] {
  const sums = new Map<string, number>();
  for (const [said, n] of renderings) {
    const w = said.toLowerCase().replace(/[^\p{L}\s’'-]/gu, "").split(/\s+/).filter(Boolean);
    while (w.length && SMALL.has(w[0])) w.shift();
    while (w.length && SMALL.has(w[w.length - 1])) w.pop();
    if (w.length && w.length < 4) sums.set(w.join(" "), (sums.get(w.join(" ")) ?? 0) + n);
  }
  return [...sums].sort((a, b) => b[1] - a[1]);
}
/** The commonest of them, or the dictionary's own word where English has none. */
export const inEnglish = (meaning: string, renderings: [string, number][]): string => waysOfSaying(renderings)[0]?.[0] ?? tidyMeaning(meaning);
/** The dictionary's short meaning without its notes: "brother: male-sibling" is brother. */
export const tidyMeaning = (g: string) => g.split(/[:/(]/)[0].trim() || g;
