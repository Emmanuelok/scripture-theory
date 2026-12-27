/* How two people in the Bible are related, found by walking from one to the other through parents, children and marriages. */

/** One person as the family file sends them: address, name, "son of …", 1 for a woman, verses, book of first mention, father, mother, married to, role. */
export type Kin = [slug: string, name: string, line: string, female: 0 | 1, verses: number, book: number, father: number, mother: number, married: number[], role: string];
export type Step = { to: number; by: "child" | "parent" | "married" };

/** Children of everyone, from the parents. */
export function childrenOf(all: Kin[]): number[][] {
  const out: number[][] = all.map(() => []);
  all.forEach((p, i) => { for (const k of [p[6], p[7]]) if (k >= 0) out[k].push(i); });
  return out;
}

/** The nearest way from a to b. A marriage counts a little longer than a birth, so blood is shown where there is any. */
export function wayBetween(all: Kin[], kids: number[][], a: number, b: number): Step[] | null {
  if (a === b) return [];
  const far = new Float64Array(all.length).fill(Infinity), from = new Int32Array(all.length).fill(-1), by: Step["by"][] = [];
  const queue: number[][] = [[a]]; // buckets of cost × 5
  far[a] = 0;
  for (let d = 0; d < queue.length; d++) for (const i of queue[d] ?? []) {
    if (far[i] !== d) continue;
    if (i === b) { const out: Step[] = []; for (let at = b; at !== a; at = from[at]) out.unshift({ to: at, by: by[at] }); return out; }
    const go = (j: number, how: Step["by"], cost: number) => {
      if (j < 0 || far[j] <= d + cost) return;
      far[j] = d + cost; from[j] = i; by[j] = how; (queue[d + cost] ??= []).push(j);
    };
    go(all[i][6], "parent", 5); go(all[i][7], "parent", 5);
    for (const j of kids[i]) go(j, "child", 5);
    for (const j of all[i][8]) go(j, "married", 9);
  }
  return null;
}

/** What the one before is to the one after: "mother of". */
export function tie(all: Kin[], from: number, s: Step): string {
  const f = all[from][3];
  return s.by === "child" ? (f ? "mother of" : "father of") : s.by === "parent" ? (f ? "daughter of" : "son of") : f ? "wife of" : "husband of";
}

const greats = (n: number, word: string) => (n === 1 ? word : n === 2 ? `grand${word}` : n <= 5 ? `${"great-".repeat(n - 2)}grand${word}` : null);
/** One plain sentence for the whole way, or null when the steps have to say it. */
export function inShort(all: Kin[], a: number, way: Step[]): string | null {
  const A = all[a], B = all[way.length ? way[way.length - 1].to : a], f = A[3], name = (k: Kin) => k[1];
  if (!way.length) return null;
  const up = way.findIndex((s) => s.by !== "parent"), ups = up < 0 ? way.length : up, rest = way.slice(ups);
  if (rest.every((s) => s.by === "child")) {
    const downs = rest.length;
    if (!ups) return greats(downs, f ? "mother" : "father") ? `${name(A)} is the ${greats(downs, f ? "mother" : "father")} of ${name(B)}.` : `${name(A)} stands ${downs} generations before ${name(B)}.`;
    if (!downs) return greats(ups, f ? "daughter" : "son") ? `${name(A)} is the ${greats(ups, f ? "daughter" : "son")} of ${name(B)}.` : `${name(A)} stands ${ups} generations after ${name(B)}.`;
    const shared = name(all[way[ups - 1].to]);
    if (ups === 1 && downs === 1) return `${name(A)} is the ${f ? "sister" : "brother"} of ${name(B)}.`;
    if (ups === 1 && downs === 2) return `${name(A)} is the ${f ? "aunt" : "uncle"} of ${name(B)}.`;
    if (ups === 2 && downs === 1) return `${name(A)} is the ${f ? "niece" : "nephew"} of ${name(B)}.`;
    if (ups === 2 && downs === 2) return `${name(A)} and ${name(B)} are cousins.`;
    return `${name(A)} and ${name(B)} both come from ${shared}.`;
  }
  if (way.length === 1) return `${name(A)} is the ${f ? "wife" : "husband"} of ${name(B)}.`;
  return `${name(A)} and ${name(B)} are joined by marriage.`;
}
