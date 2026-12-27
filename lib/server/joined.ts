import "server-only";

import { asUser } from "@/lib/server/db";

/** One prayer: a nation (n:GH) or a situation in the news (s:SD-war). */
export const PRAYER = /^(n:[A-Z]{2}|s:[A-Z]{2}-[a-z]{3,12})$/;

/** How many joined in each prayer today. Nothing is known about who they are. */
export async function joinedIn(what: string[]): Promise<Record<string, number>> {
  const ask = [...new Set(what)].filter((w) => PRAYER.test(w)).slice(0, 100);
  if (!ask.length) return {};
  try {
    const rows = await asUser(null, (q) => q<{ what: string; n: number }>("select what, n from public.joined_in_prayer($1)", [ask]));
    return Object.fromEntries(rows.map((r) => [r.what, Number(r.n)]));
  } catch {
    return {};
  }
}
export async function join(what: string): Promise<number> {
  const [r] = await asUser(null, (q) => q<{ n: number }>("select public.join_prayer($1) as n", [what]));
  return Number(r?.n ?? 0);
}
