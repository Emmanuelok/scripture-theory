import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Actor } from "@/lib/server/db";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

// The browser library calls the real server actions; only the sign-in
// lookup is replaced, so a test can choose who is asking (or make the
// request itself fail).
const session = vi.hoisted(() => ({ actor: null as Actor, fail: false }));
vi.mock("@/lib/server/session", () => ({
  currentActor: async () => {
    if (session.fail) throw new Error("network down");
    return session.actor;
  },
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.9" }) }));

type Data = typeof import("@/lib/server/data/sending-cloud");

// What the public wall may show. device_id, user_id, hidden and
// flagged_reason must never appear here (see 0009).
const WALL_KEYS = [
  "first_name",
  "id",
  "prayed_for_count",
  "prayer",
  "public",
  "region",
  "said_yes_at",
  "souls_walking_with",
].sort();
const ADMIN_KEYS = [...WALL_KEYS, "device_id", "flagged_reason", "hidden", "review"].sort();
const MY_KEYS = [...WALL_KEYS, "review"].sort();

const OLD_DEVICE = "11111111-aaaa-4aaa-8aaa-111111111111";

describe.skipIf(!hasTestDb)("Wall of Yeses on Postgres", () => {
  let url = "";
  let d: Data;
  let db: typeof import("@/lib/server/db");
  let people: Awaited<ReturnType<typeof makeActors>>;
  // Arranged as the tests run.
  let lydiaId = "";
  let silasId = "";
  let oldId = "";
  let hiddenId = "";

  const total = async () => (await ownerQuery<{ n: number }>(url, "select count(*)::int as n from public.sending_covenant"))[0].n;
  const stored = async (id: string) =>
    (await ownerQuery(url, "select * from public.sending_covenant where id = $1", [id]))[0];
  const newDay = () => ownerQuery(url, "delete from public.daily_use");

  beforeAll(async () => {
    url = await freshDatabase("sending_cloud");
    people = await makeActors(url, [
      "lydia@example.test",
      "silas@example.test",
      "rhoda@example.test",
      "quiet@example.test",
      "admin@example.test",
    ]);
    d = await import("@/lib/server/data/sending-cloud");
    db = await import("@/lib/server/db");
  }, 120_000);

  afterAll(closePools);

  it("counts a private yes and stores nothing at all about the person", async () => {
    // Every table in the database, as text, before and after.
    const everything = async () => {
      const tables = await ownerQuery<{ t: string }>(
        url,
        `select format('%I.%I', schemaname, tablename) as t from pg_tables
          where schemaname in ('public', 'auth', 'identity', 'ops') order by 1`
      );
      const out: Record<string, string[]> = {};
      for (const { t } of tables) out[t] = (await ownerQuery<{ r: string }>(url, `select x::text as r from ${t} x`)).map((r) => r.r).sort();
      return out;
    };
    const before = await everything();
    const typed = { firstName: "Quiet", region: "Pyongyang", prayer: "Here am I.", deviceId: OLD_DEVICE, isPublic: false };
    expect(await d.sayYes(null, typed)).toEqual({ ok: true, private: true });
    expect(await d.sayYes(people.quiet, typed)).toEqual({ ok: true, private: true });
    const after = await everything();
    // One number went up by two. Nothing else in the database moved.
    expect(before["public.yes_tally"]).toEqual(["(t,0)"]);
    expect(after["public.yes_tally"]).toEqual(["(t,2)"]);
    delete before["public.yes_tally"];
    delete after["public.yes_tally"];
    expect(after).toEqual(before);
    expect(JSON.stringify(after)).not.toMatch(/Pyongyang|Here am I/);

    expect(await d.getYesCount(null)).toBe(2);
    expect(await d.listCloud(null, 60)).toEqual([]);
    expect(await d.listYesesForAdmin(people.admin, "visible", 200)).toEqual([]);
    expect(await d.getMyAccountYes(people.quiet)).toBeNull();
    // The number itself can't be set from outside.
    for (const who of [null, people.silas, people.admin]) {
      await expect(db.asUser(who, (q) => q("select * from public.yes_tally"))).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (q) => q("update public.yes_tally set private_yeses = 0"))).rejects.toThrow(/permission denied/);
    }
  });

  it("needs an account for the wall, and never guesses whether a yes is public", async () => {
    const before = await total();
    const ok = { firstName: "Tabitha", region: "Joppa" };
    expect((await d.sayYes(null, { ...ok, isPublic: true })).ok).toBe(false);
    for (const isPublic of [undefined, "false", 0, null]) expect((await d.sayYes(people.lydia, { ...ok, isPublic })).ok).toBe(false);
    expect((await d.sayYes(people.lydia, null)).ok).toBe(false);
    expect(await total()).toBe(before);
    expect(await d.getYesCount(null)).toBe(2);
  });

  it("refuses entries that break the editorial limits", async () => {
    const ok = { firstName: "Tabitha", region: "Joppa", isPublic: true };
    for (const bad of [
      { firstName: "   " },
      { region: "" },
      { firstName: "x".repeat(33) },
      { region: "x".repeat(65) },
      { prayer: "x".repeat(281) },
      { prayer: 42 },
      { firstName: ["Tabitha"] },
    ]) {
      expect((await d.sayYes(people.lydia, { ...ok, ...bad })).ok).toBe(false);
    }
    expect(await total()).toBe(0);
  });

  it("holds a public yes until a moderator has read it, and shows its author where it stands", async () => {
    const r = await d.sayYes(people.lydia, { firstName: "  Lydia ", region: "Philippi", prayer: "Here am I. Send me.", isPublic: true });
    if (!r.ok || r.private) throw new Error("expected a public yes");
    expect(Object.keys(r.yes).sort()).toEqual(MY_KEYS);
    expect(r.yes).toMatchObject({ first_name: "Lydia", region: "Philippi", public: true, review: "waiting", souls_walking_with: 0 });
    lydiaId = r.yes.id;
    expect(await stored(lydiaId)).toMatchObject({ user_id: people.lydia.id, device_id: null, hidden: false });

    // It counts, but only its author and the moderators can read it.
    expect(await d.getYesCount(null)).toBe(3);
    for (const who of [null, people.silas]) {
      expect(await d.listCloud(who, 60)).toEqual([]);
      expect(await d.getMyYes(who, lydiaId)).toBeNull();
    }
    expect((await d.getMyAccountYes(people.lydia))?.id).toBe(lydiaId);
    expect(await d.getMyAccountYes(people.silas)).toBeNull();

    expect(await d.setYesHidden(people.admin, lydiaId, false)).toEqual({ ok: true });
    for (const who of [null, people.silas, people.lydia, people.admin]) {
      const wall = await d.listCloud(who, 60);
      expect(wall.map((x) => x.id)).toEqual([lydiaId]);
      expect(Object.keys(wall[0]).sort()).toEqual(WALL_KEYS);
    }
  });

  it("keeps whose entry it is from everyone else", async () => {
    const sent = JSON.stringify([
      await d.listCloud(people.silas, 60),
      await d.getMyYes(people.silas, lydiaId),
      await d.listYesesForAdmin(people.admin, "visible", 200),
    ]);
    expect(sent).not.toContain(people.lydia.id);
    for (const who of [null, people.silas, people.admin]) {
      await expect(db.asUser(who, (q) => q("select user_id from public.sending_covenant"))).rejects.toThrow(/permission denied/);
    }
    for (const who of [null, people.silas]) {
      await expect(db.asUser(who, (q) => q("select device_id from public.sending_covenant"))).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (q) => q("select flagged_reason from public.sending_covenant"))).rejects.toThrow(/permission denied/);
    }
  });

  it("allows one entry for each account", async () => {
    const again = await d.sayYes(people.lydia, { firstName: "Lydia", region: "Philippi", isPublic: true });
    expect(again).toMatchObject({ ok: false });
    expect(await total()).toBe(1);
  });

  it("stores only the fields a person may choose, whatever else the caller sends", async () => {
    const forgedId = "00000000-0000-4000-8000-0000000000ff";
    const r = await d.sayYes(people.rhoda, {
      firstName: "Rhoda",
      region: "Jerusalem",
      isPublic: true,
      deviceId: OLD_DEVICE,
      id: forgedId,
      review: "shown",
      hidden: true,
      flagged_reason: "planted",
      prayed_for_count: 999,
      souls_walking_with: 999,
      said_yes_at: "2000-01-01T00:00:00Z",
      user_id: people.lydia.id,
    } as Parameters<Data["sayYes"]>[1]);
    if (!r.ok || r.private) throw new Error("expected a public yes");
    expect(r.yes.id).not.toBe(forgedId);
    const s = await stored(r.yes.id);
    expect(s).toMatchObject({
      hidden: false,
      review: "waiting",
      flagged_reason: null,
      user_id: people.rhoda.id,
      device_id: null,
      souls_walking_with: 0,
      prayed_for_count: 0,
    });
    expect(Math.abs(Date.now() - new Date(s.said_yes_at).getTime())).toBeLessThan(60_000);
    await expect(
      db.asUser(people.silas, (q) =>
        q("insert into public.sending_covenant (first_name, region, review) values ('Silas', 'Antioch', 'shown')")
      )
    ).rejects.toThrow(/permission denied/);
    expect(await d.removeMyYes(people.rhoda, false)).toEqual({ ok: true });
  });

  it("lets only its author change an entry, and reads it again first", async () => {
    expect((await d.editMyYes(null, { firstName: "Lydia", region: "Rome" })).ok).toBe(false);
    expect((await d.editMyYes(people.silas, { firstName: "Lydia", region: "Rome" })).ok).toBe(false);
    const changed = await d.editMyYes(people.lydia, { firstName: "Lydia", region: "Thyatira", prayer: "Send me." });
    expect(changed.yes).toMatchObject({ region: "Thyatira", review: "waiting" });
    expect(await d.listCloud(null, 60)).toEqual([]);
    expect(await d.setYesHidden(people.admin, lydiaId, false)).toEqual({ ok: true });
    expect((await d.listCloud(null, 60))[0].region).toBe("Thyatira");
  });

  it("keeps entries made before accounts, and shows only public, unhidden ones, newest first", async () => {
    const silas = await d.sayYes(people.silas, { firstName: "Silas", region: "Antioch", prayer: "   ", isPublic: true });
    if (!silas.ok || silas.private) throw new Error("expected a public yes");
    expect(silas.yes.prayer).toBeNull();
    silasId = silas.yes.id;
    await d.setYesHidden(people.admin, silasId, false);

    const old = async (name: string, more = "", values = "") =>
      (
        await ownerQuery<{ id: string }>(
          url,
          `insert into public.sending_covenant (first_name, region, device_id, review, said_yes_at, souls_walking_with ${more})
           values ($1, 'Corinth', $2, 'shown', now() - interval '9 days', 5 ${values}) returning id`,
          [name, OLD_DEVICE]
        )
      )[0].id;
    oldId = await old("Aquila");
    hiddenId = await old("Hidden", ", hidden, flagged_reason", ", true, 'Full name posted'");
    await ownerQuery(url, "update public.sending_covenant set review = 'hidden' where id = $1", [hiddenId]);
    await ownerQuery(url, "update public.sending_covenant set said_yes_at = now() - interval '3 days', souls_walking_with = 3 where id = $1", [lydiaId]);
    await ownerQuery(url, "update public.sending_covenant set said_yes_at = now() - interval '1 day', souls_walking_with = 4 where id = $1", [silasId]);

    for (const who of [null, people.lydia, people.admin]) {
      const wall = await d.listCloud(who, 60);
      expect(wall.map((r) => r.id)).toEqual([silasId, lydiaId, oldId]);
      for (const r of wall) expect(Object.keys(r).sort()).toEqual(WALL_KEYS);
    }
    expect(await d.listCloud(null, 1)).toHaveLength(1);
    expect(await d.listCloud(null, -5)).toHaveLength(1);
    expect(await d.listCloud(null, "lots")).toHaveLength(3);
    // Three on the wall and two private. Everyone gets the same number.
    for (const who of [null, people.silas, people.admin]) {
      expect(await d.getYesCount(who)).toBe(5);
      expect(await d.getTotalSouls(who)).toBe(12);
    }
  });

  it("lets only the account that said yes, or the device of an older entry, change its souls count", async () => {
    expect(await d.updateMySouls(null, lydiaId, OLD_DEVICE, 5)).toBeNull();
    expect(await d.updateMySouls(people.silas, lydiaId, "", 5)).toBeNull();
    expect((await stored(lydiaId)).souls_walking_with).toBe(3);

    const updated = await d.updateMySouls(people.lydia, lydiaId, "", 12);
    expect(updated?.souls_walking_with).toBe(12);
    expect(Object.keys(updated!).sort()).toEqual(WALL_KEYS);
    expect((await d.updateMySouls(people.lydia, lydiaId, "", 999_999))?.souls_walking_with).toBe(10_000);
    expect((await d.updateMySouls(people.lydia, lydiaId, "", -3))?.souls_walking_with).toBe(0);
    expect((await d.updateMySouls(people.lydia, lydiaId, "", Number.NaN))?.souls_walking_with).toBe(0);

    expect((await d.updateMySouls(null, oldId, OLD_DEVICE, 6))?.souls_walking_with).toBe(6);
    expect(await d.updateMySouls(null, oldId, "another-device", 7)).toBeNull();

    // Hidden entries are frozen, and malformed input never reaches SQL.
    expect(await d.updateMySouls(null, hiddenId, OLD_DEVICE, 1)).toBeNull();
    expect(await d.updateMySouls(people.lydia, "nope", "", 1)).toBeNull();
    expect(await d.updateMySouls(null, oldId, "", 1)).toBeNull();
    expect(await d.updateMySouls(null, oldId, { id: OLD_DEVICE }, 1)).toBeNull();
    expect((await stored(oldId)).souls_walking_with).toBe(6);
  });

  it("lets anyone lift up a visible yes in prayer, but not a hidden one", async () => {
    expect(await d.prayForYes(null, lydiaId)).toEqual({ ok: true, count: 1 });
    expect(await d.prayForYes(people.silas, lydiaId)).toEqual({ ok: true, count: 2 });
    // pray_for_yes() returns 0 for a hidden or unknown entry, as before.
    expect(await d.prayForYes(null, hiddenId)).toEqual({ ok: true, count: 0 });
    expect((await stored(hiddenId)).prayed_for_count).toBe(0);
    expect((await d.prayForYes(null, "not-a-uuid")).ok).toBe(false);
  });

  it("gives the moderation list, with device ids and reasons, to moderators only", async () => {
    for (const who of [null, people.silas, people.lydia]) {
      expect(await d.listYesesForAdmin(who, "visible", 200)).toEqual([]);
      expect(await d.listYesesForAdmin(who, "hidden", 200)).toEqual([]);
    }
    const visible = await d.listYesesForAdmin(people.admin, "visible", 200);
    expect(visible.map((r) => r.id).sort()).toEqual([silasId, lydiaId, oldId].sort());
    for (const r of visible) expect(Object.keys(r).sort()).toEqual(ADMIN_KEYS);
    const hidden = await d.listYesesForAdmin(people.admin, "hidden", 200);
    expect(hidden).toHaveLength(1);
    expect(hidden[0]).toMatchObject({ id: hiddenId, hidden: true, flagged_reason: "Full name posted", device_id: OLD_DEVICE });
    expect(await d.listYesesForAdmin(people.admin, "visible", 1)).toHaveLength(1);
  });

  it("lets only moderators hide, restore and delete", async () => {
    for (const who of [null, people.silas, people.lydia]) {
      expect((await d.setYesHidden(who, oldId, true, "spam")).ok).toBe(false);
      expect((await d.setYesHidden(who, hiddenId, false)).ok).toBe(false);
      expect((await d.deleteYesAsAdmin(who, oldId)).ok).toBe(false);
    }
    expect(await stored(oldId)).toMatchObject({ hidden: false, flagged_reason: null });
    expect((await stored(hiddenId)).hidden).toBe(true);

    expect(await d.setYesHidden(people.admin, lydiaId, true, "  Surname included  ")).toEqual({ ok: true });
    expect(await stored(lydiaId)).toMatchObject({ hidden: true, review: "hidden", flagged_reason: "Surname included" });
    expect((await d.listCloud(null, 60)).some((r) => r.id === lydiaId)).toBe(false);
    // Its author can't bring it back by changing it.
    await newDay();
    await d.editMyYes(people.lydia, { firstName: "Lydia", region: "Thyatira" });
    expect(await stored(lydiaId)).toMatchObject({ hidden: true, review: "hidden" });

    await d.setYesHidden(people.admin, lydiaId, true, "x".repeat(400));
    expect((await stored(lydiaId)).flagged_reason).toHaveLength(280);
    expect(await d.setYesHidden(people.admin, lydiaId, false, "ignored")).toEqual({ ok: true });
    expect(await stored(lydiaId)).toMatchObject({ hidden: false, review: "shown", flagged_reason: null });

    expect((await d.setYesHidden(people.admin, lydiaId, "yes", "x")).ok).toBe(false);
    expect((await d.setYesHidden(people.admin, "nope", true)).ok).toBe(false);
    expect((await d.deleteYesAsAdmin(people.admin, 7)).ok).toBe(false);
    expect(await d.deleteYesAsAdmin(people.admin, hiddenId)).toEqual({ ok: true });
    expect(await stored(hiddenId)).toBeUndefined();
  });

  it("lets a person take their entry down and leave only the count, or nothing", async () => {
    const before = await d.getYesCount(null);
    expect(await d.removeMyYes(people.lydia, true)).toEqual({ ok: true });
    expect(await stored(lydiaId)).toBeUndefined();
    expect(await d.getYesCount(null)).toBe(before);
    expect((await d.removeMyYes(people.lydia, true)).ok).toBe(false);
    expect(await d.getYesCount(null)).toBe(before);
    expect(await d.removeMyYes(people.silas, false)).toEqual({ ok: true });
    expect(await d.getYesCount(null)).toBe(before - 1);
    expect((await d.removeMyYes(null, false)).ok).toBe(false);
  });

  it("works the same through the browser library and its server actions", async () => {
    await newDay();
    // A stand-in for the browser's localStorage.
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, String(v)),
        removeItem: (k: string) => void store.delete(k),
      },
    });
    const unreachable = { ok: false, error: "We couldn't reach the server. Please try again in a moment." };
    try {
      const lib = await import("@/lib/sending-cloud");
      session.actor = null;
      expect(lib.isCloudConfigured()).toBe(true);
      expect(lib.validateYes({ firstName: " ", region: "Rome" })).toEqual({ ok: false, error: "Please enter your first name." });
      expect(await lib.getMyYes()).toBeNull();

      // A private yes leaves nothing on the device either.
      const count = await lib.getYesCount();
      expect(await lib.sayYes({ firstName: "Mary", region: "Tehran", prayer: "Send me.", isPublic: false })).toEqual({ ok: true, private: true });
      expect(store.size).toBe(0);
      expect(await lib.getYesCount()).toBe(count + 1);
      expect(await total()).toBe(1);

      session.actor = people.rhoda;
      expect((await lib.sayYes({ firstName: "x".repeat(33), region: "Rome", isPublic: true })).ok).toBe(false);
      const r = await lib.sayYes({ firstName: " Phoebe ", region: "Cenchreae", prayer: "Send me.", isPublic: true });
      if (!r.ok || r.private) throw new Error("expected a public yes");
      expect(r.yes).toMatchObject({ first_name: "Phoebe", region: "Cenchreae", review: "waiting" });
      expect((await lib.getMyYes())?.id).toBe(r.yes.id);
      expect((await lib.updateMySouls(r.yes.id, 4.7))?.souls_walking_with).toBe(4);
      expect(await lib.editMyYes({ firstName: "Phoebe", region: "Greece" })).toMatchObject({ ok: true });

      // The moderation list and its actions do nothing for anyone else.
      session.actor = people.silas;
      expect(await lib.listYesesForAdmin("visible")).toEqual([]);
      expect((await lib.setYesHidden(r.yes.id, false)).ok).toBe(false);
      expect((await lib.deleteYesAsAdmin(r.yes.id)).ok).toBe(false);
      session.actor = people.admin;
      expect(await lib.setYesHidden(r.yes.id, false)).toEqual({ ok: true });

      session.actor = null;
      expect((await lib.listCloud(5))[0].id).toBe(r.yes.id);
      expect(await lib.prayForYes(r.yes.id)).toEqual({ ok: true, count: 1 });
      expect(lib.getLocalPrayedSet().has(r.yes.id)).toBe(true);
      expect(await lib.prayForYes(r.yes.id)).toEqual({ ok: false, error: "You've already prayed for this brother or sister." });
      expect((await stored(r.yes.id)).prayed_for_count).toBe(1);

      session.actor = people.rhoda;
      expect(await lib.removeMyYes(true)).toEqual({ ok: true });
      expect(await stored(r.yes.id)).toBeUndefined();

      // If the request itself fails, the library falls back instead of throwing.
      session.fail = true;
      expect(await lib.getYesCount()).toBe(0);
      expect(await lib.getTotalSouls()).toBe(0);
      expect(await lib.listCloud()).toEqual([]);
      expect(await lib.getMyYes()).toBeNull();
      expect(await lib.sayYes({ firstName: "Apollos", region: "Alexandria", isPublic: true })).toEqual(unreachable);
      expect(await lib.prayForYes(oldId)).toEqual(unreachable);
      expect(lib.getLocalPrayedSet().has(oldId)).toBe(false);
      expect(await lib.listYesesForAdmin("visible")).toEqual([]);
      expect(await lib.setYesHidden(oldId, true)).toEqual(unreachable);
      expect(await lib.deleteYesAsAdmin(oldId)).toEqual(unreachable);
      expect((await stored(oldId)).hidden).toBe(false);
    } finally {
      session.fail = false;
      session.actor = null;
      vi.unstubAllGlobals();
    }
  });

  it("returns empty results instead of throwing when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const off = { ok: false, error: "Cloud features aren't switched on yet." };
      expect(await d.getYesCount(null)).toBe(0);
      expect(await d.getTotalSouls(null)).toBe(0);
      expect(await d.listCloud(null, 60)).toEqual([]);
      expect(await d.sayYes(people.silas, { firstName: "Offline", region: "Nowhere", isPublic: true })).toEqual(off);
      expect(await d.sayYes(null, { isPublic: false })).toEqual(off);
      expect(await d.getMyYes(null, oldId)).toBeNull();
      expect(await d.updateMySouls(null, oldId, OLD_DEVICE, 1)).toBeNull();
      expect(await d.prayForYes(null, oldId)).toEqual(off);
      expect(await d.listYesesForAdmin(people.admin, "visible", 200)).toEqual([]);
      expect(await d.setYesHidden(people.admin, oldId, true, "x")).toEqual(off);
      expect(await d.deleteYesAsAdmin(people.admin, oldId)).toEqual(off);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });
});
