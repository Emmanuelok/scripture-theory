/** What a place is, in everyday words. */
const KINDS: Record<string, string> = { settlement: "town", "body of water": "water", "natural area": "stretch of country", "mountain range": "range of hills", "district in settlement": "quarter of a town", "people group": "people", campsite: "camp", special: "place", structure: "building", mountain: "mountain" };
export const kindOf = (t: string) => KINDS[t] ?? t;
export const aKind = (t: string) => { const k = kindOf(t); return `${/^[aeiou]/.test(k) ? "An" : "A"} ${k}`; };
