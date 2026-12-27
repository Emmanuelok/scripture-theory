import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

describe.skipIf(!hasTestDb)("How many joined in a prayer", () => {
  let url = "", j: typeof import("@/lib/server/joined"), db: typeof import("@/lib/server/db"), people: Awaited<ReturnType<typeof makeActors>>;
  beforeAll(async () => {
    url = await freshDatabase("joined");
    people = await makeActors(url, ["ruth@example.test"]);
    j = await import("@/lib/server/joined"); db = await import("@/lib/server/db");
  }, 120_000);
  afterAll(closePools);

  it("counts, and knows nothing but the number", async () => {
    expect(await j.joinedIn(["n:GH", "s:SD-war"])).toEqual({});
    await j.join("n:GH"); expect(await j.join("n:GH")).toBe(2); await j.join("s:SD-war");
    expect(await j.joinedIn(["n:GH", "s:SD-war", "n:FR", "n:GH'; drop table x"])).toEqual({ "n:GH": 2, "s:SD-war": 1 });
    const cols = await ownerQuery<{ column_name: string }>(url, "select column_name from information_schema.columns where table_name = 'joined_prayer' order by 1");
    expect(cols.map((c) => c.column_name)).toEqual(["day", "n", "what"]);
  });
  it("cannot be read or changed any other way", async () => {
    for (const who of [null, people.ruth]) {
      await expect(db.asUser(who, (q) => q("select * from public.joined_prayer"))).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (q) => q("update public.joined_prayer set n = 1000"))).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (q) => q("select public.join_prayer('something else')"))).rejects.toThrow(/check constraint/);
    }
  });
  it("forgets after a month", async () => {
    await ownerQuery(url, "insert into public.joined_prayer values ('n:FR', current_date - 60, 5)");
    await j.join("n:FR");
    expect(await ownerQuery(url, "select n from public.joined_prayer where what = 'n:FR'")).toEqual([{ n: 1 }]);
  });
});
