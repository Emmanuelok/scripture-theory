import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";
import type { Place } from "@/lib/shared-reading";

describe.skipIf(!hasTestDb)("Every tongue at once on Postgres", () => {
  let url = "";
  let r: typeof import("@/lib/server/shared-reading");
  let db: typeof import("@/lib/server/db");
  let people: Awaited<ReturnType<typeof makeActors>>;
  const KEY = "a".repeat(48), OTHER = "b".repeat(48);
  const at = (v: number, m: Place["m"] = "read"): Place => ({ b: "psalms", c: 23, f: 1, t: 6, v, m });

  beforeAll(async () => {
    url = await freshDatabase("shared_reading");
    people = await makeActors(url, ["ruth@example.test"]);
    r = await import("@/lib/server/shared-reading");
    db = await import("@/lib/server/db");
  }, 120_000);
  afterAll(closePools);

  it("is moved and ended by the one who began it, and nobody else", async () => {
    const code = (await r.openReading(KEY, at(1, "gather")))!;
    expect(code).toMatch(/^[2-9A-Y]{5}$/);
    expect(await r.seeReading(code)).toEqual({ place: at(1, "gather"), turn: 1 });
    expect(await r.moveReading(code, KEY, at(2))).toBe(2);
    expect(await r.moveReading(code, OTHER, at(5))).toBeNull();
    expect(await r.endReading(code, OTHER)).toBe(false);
    expect(await r.seeReading(code)).toEqual({ place: at(2), turn: 2 });
    expect(await r.endReading(code, KEY)).toBe(true);
    expect(await r.seeReading(code)).toBeNull();
  });

  it("tells every phone at once when it moves, and when it ends", async () => {
    const code = (await r.openReading(KEY, at(1)))!;
    const heard: [string, unknown][] = [];
    let ended = false;
    const stop = await r.follow(code, { bible: "KJV", send: (e, d) => heard.push([e, d]), end: () => { ended = true; } });
    expect(typeof stop).toBe("function");
    await r.moveReading(code, KEY, at(4, "all"));
    await expect.poll(() => heard.some(([e, d]) => e === "place" && (d as { turn: number }).turn === 2)).toBe(true);
    await r.endReading(code, KEY);
    await expect.poll(() => ended, { timeout: 4000 }).toBe(true);
    expect(heard.some(([e]) => e === "over")).toBe(true);
    expect(await r.follow("22222", { bible: null, send: () => {}, end: () => {} })).toBe("none");
  });

  it("can't be read or written past its own doors", async () => {
    for (const who of [null, people.ruth]) {
      await expect(db.asUser(who, (q) => q("select * from public.shared_reading"))).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (q) => q("delete from public.shared_reading"))).rejects.toThrow(/permission denied/);
    }
  });

  it("has nowhere to put a name or a message", async () => {
    const open = (place: unknown) => db.asUser(null, (q) => q("select public.open_reading('22334', $1, $2)", [KEY, place]));
    for (const bad of [
      { ...at(1), note: "hello" },
      { ...at(1), b: "my name is Ruth" },
      { ...at(1), m: "chat" },
      { ...at(1), v: "one" },
      { ...at(1), v: 9 },
      { b: "psalms", c: 23, f: 1, t: 6, m: "read", who: 1 },
      [],
    ]) await expect(open(JSON.stringify(bad)), JSON.stringify(bad)).rejects.toThrow(/reading_place_ok|check constraint|invalid/);
    const columns = await ownerQuery(url, "select column_name from information_schema.columns where table_name = 'shared_reading' order by 1");
    expect(columns.map((c) => c.column_name)).toEqual(["code", "lead", "moved_at", "place", "turn"]);
  });

  it("is gone twelve hours after it last moved", async () => {
    const code = (await r.openReading(KEY, at(3)))!;
    await ownerQuery(url, "update public.shared_reading set moved_at = now() - interval '13 hours' where code = $1", [code]);
    expect(await r.seeReading(code)).toBeNull();
    await r.openReading(OTHER, at(1));
    expect(await ownerQuery(url, "select 1 from public.shared_reading where code = $1", [code])).toHaveLength(0);
  });
});
