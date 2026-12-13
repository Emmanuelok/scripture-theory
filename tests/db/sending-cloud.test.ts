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
const ADMIN_KEYS = [...WALL_KEYS, "device_id", "flagged_reason", "hidden"].sort();

const DEVICE_LYDIA = "11111111-aaaa-4aaa-8aaa-111111111111";
const DEVICE_SILAS = "22222222-bbbb-4bbb-8bbb-222222222222";
const DEVICE_QUIET = "33333333-cccc-4ccc-8ccc-333333333333";
const DEVICE_HIDDEN = "44444444-dddd-4ddd-8ddd-444444444444";

describe.skipIf(!hasTestDb)("Wall of Yeses on Postgres", () => {
  let url = "";
  let d: Data;
  let people: Awaited<ReturnType<typeof makeActors>>;
  // Arranged as the tests run.
  let lydiaId = "";
  let silasId = "";
  let privateId = "";
  let hiddenId = "";

  const total = async () => (await ownerQuery<{ n: number }>(url, "select count(*)::int as n from public.sending_covenant"))[0].n;
  const stored = async (id: string) =>
    (await ownerQuery(url, "select * from public.sending_covenant where id = $1", [id]))[0];

  beforeAll(async () => {
    url = await freshDatabase("sending_cloud");
    people = await makeActors(url, ["lydia@example.test", "silas@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/sending-cloud");
  }, 120_000);

  afterAll(closePools);

  it("lets a visitor say yes and hands back only the wall columns", async () => {
    const row = await d.sayYes(null, {
      firstName: "  Lydia ",
      region: "Philippi",
      prayer: "Here am I. Send me.",
      isPublic: true,
      deviceId: DEVICE_LYDIA,
    });
    expect(row).not.toBeNull();
    expect(Object.keys(row!).sort()).toEqual(WALL_KEYS);
    expect(row).toMatchObject({
      first_name: "Lydia",
      region: "Philippi",
      prayer: "Here am I. Send me.",
      public: true,
      souls_walking_with: 0,
      prayed_for_count: 0,
    });
    expect(row!.said_yes_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    lydiaId = row!.id;

    const s = await stored(lydiaId);
    expect(s.device_id).toBe(DEVICE_LYDIA);
    expect(s.user_id).toBeNull();
    expect(s.hidden).toBe(false);
    expect(s.flagged_reason).toBeNull();
  });

  it("treats a missing public flag as public and a blank prayer as none, and records no user id for a signed-in person", async () => {
    const row = await d.sayYes(people.silas, { firstName: "Silas", region: "Antioch", prayer: "   ", deviceId: DEVICE_SILAS });
    expect(row?.public).toBe(true);
    expect(row?.prayer).toBeNull();
    silasId = row!.id;
    // As before, the wall never records who said yes, only the device.
    expect((await stored(silasId)).user_id).toBeNull();
  });

  it("refuses entries that break the editorial limits, and drops a malformed device id", async () => {
    const before = await total();
    const ok = { firstName: "Tabitha", region: "Joppa" };
    expect(await d.sayYes(null, { ...ok, firstName: "   " })).toBeNull();
    expect(await d.sayYes(null, { ...ok, region: "" })).toBeNull();
    expect(await d.sayYes(null, { ...ok, firstName: "x".repeat(33) })).toBeNull();
    expect(await d.sayYes(null, { ...ok, region: "x".repeat(65) })).toBeNull();
    expect(await d.sayYes(null, { ...ok, prayer: "x".repeat(281) })).toBeNull();
    expect(await d.sayYes(null, { ...ok, prayer: 42 })).toBeNull();
    expect(await d.sayYes(null, { ...ok, firstName: ["Tabitha"] })).toBeNull();
    // A public flag that isn't a real boolean is refused, never guessed.
    expect(await d.sayYes(null, { ...ok, isPublic: "false" })).toBeNull();
    expect(await d.sayYes(null, null)).toBeNull();
    expect(await total()).toBe(before);

    const row = await d.sayYes(null, { ...ok, prayer: "x".repeat(280), deviceId: "x'); drop table public.sending_covenant; --" });
    expect(row).not.toBeNull();
    expect((await stored(row!.id)).device_id).toBeNull();
    await ownerQuery(url, "delete from public.sending_covenant where id = $1", [row!.id]);
  });

  it("stores only the fields a person may choose, whatever else the caller sends", async () => {
    // Server actions are public endpoints. Counters, dates, moderation
    // flags, user_id and id must take their defaults, never the caller's.
    const forgedId = "00000000-0000-4000-8000-0000000000ff";
    const forged = {
      firstName: "Rhoda",
      region: "Jerusalem",
      deviceId: DEVICE_QUIET,
      id: forgedId,
      hidden: true,
      flagged_reason: "planted",
      prayed_for_count: 999,
      souls_walking_with: 999,
      said_yes_at: "2000-01-01T00:00:00Z",
      user_id: people.lydia.id,
      user: people.lydia.id,
    } as Parameters<Data["sayYes"]>[1];
    for (const who of [null, people.lydia]) {
      const row = await d.sayYes(who, forged);
      expect(row).not.toBeNull();
      expect(Object.keys(row!).sort()).toEqual(WALL_KEYS);
      expect(row).toMatchObject({ first_name: "Rhoda", souls_walking_with: 0, prayed_for_count: 0, public: true });
      expect(row!.id).not.toBe(forgedId);
      const s = await stored(row!.id);
      expect(s).toMatchObject({ hidden: false, flagged_reason: null, user_id: null, device_id: DEVICE_QUIET });
      expect(Math.abs(Date.now() - new Date(s.said_yes_at).getTime())).toBeLessThan(60_000);
      await ownerQuery(url, "delete from public.sending_covenant where id = $1", [row!.id]);
    }
  });

  it("can't register a private yes for anyone but an admin, as under PostgREST", async () => {
    // The insert reads the row back, and the wall's read policy only shows
    // public entries, so Postgres refuses it and nothing is stored.
    const before = await total();
    expect(await d.sayYes(null, { firstName: "Quiet", region: "Rome", isPublic: false, deviceId: DEVICE_QUIET })).toBeNull();
    expect(await d.sayYes(people.lydia, { firstName: "Quiet", region: "Rome", isPublic: false })).toBeNull();
    expect(await total()).toBe(before);

    // An admin can read every entry, so theirs goes through, and only an
    // admin can read it back.
    const mine = await d.sayYes(people.admin, { firstName: "Quiet", region: "Rome", isPublic: false, deviceId: DEVICE_QUIET });
    expect(mine).toMatchObject({ first_name: "Quiet", public: false });
    expect(Object.keys(mine!).sort()).toEqual(WALL_KEYS);
    expect((await d.getMyYes(people.admin, mine!.id))?.id).toBe(mine!.id);
    expect(await d.getMyYes(null, mine!.id)).toBeNull();
    expect(await d.getMyYes(people.lydia, mine!.id)).toBeNull();
    expect((await d.listCloud(null, 60)).some((r) => r.id === mine!.id)).toBe(false);
    await ownerQuery(url, "delete from public.sending_covenant where id = $1", [mine!.id]);
    expect(await total()).toBe(before);
  });

  it("shows only public, unhidden entries on the wall, newest first, with no personal columns", async () => {
    // Arrange a private entry, a hidden one and a fixed order.
    const [priv] = await ownerQuery(
      url,
      `insert into public.sending_covenant (first_name, region, public, device_id, souls_walking_with, said_yes_at)
       values ('Quiet', 'Rome', false, $1, 100, now() - interval '1 hour') returning id`,
      [DEVICE_QUIET]
    );
    const [hid] = await ownerQuery(
      url,
      `insert into public.sending_covenant (first_name, region, device_id, hidden, flagged_reason, souls_walking_with, said_yes_at)
       values ('Hidden', 'Corinth', $1, true, 'Full name posted', 1000, now() - interval '2 hours') returning id`,
      [DEVICE_HIDDEN]
    );
    privateId = priv.id;
    hiddenId = hid.id;
    await ownerQuery(url, "update public.sending_covenant set said_yes_at = now() - interval '3 days', souls_walking_with = 3 where id = $1", [lydiaId]);
    await ownerQuery(url, "update public.sending_covenant set said_yes_at = now() - interval '1 day', souls_walking_with = 4 where id = $1", [silasId]);

    for (const who of [null, people.lydia, people.admin]) {
      const wall = await d.listCloud(who, 60);
      expect(wall.map((r) => r.id)).toEqual([silasId, lydiaId]);
      for (const r of wall) expect(Object.keys(r).sort()).toEqual(WALL_KEYS);
    }
    expect(await d.listCloud(null, 1)).toHaveLength(1);
    expect(await d.listCloud(null, -5)).toHaveLength(1);
    expect(await d.listCloud(null, "lots")).toHaveLength(2);
  });

  it("counts and sums only the entries the caller can see", async () => {
    expect(await d.getYesCount(null)).toBe(2);
    expect(await d.getTotalSouls(null)).toBe(7);
    expect(await d.getYesCount(people.silas)).toBe(2);
    expect(await d.getTotalSouls(people.silas)).toBe(7);
    // Admins see every entry, as their read policy allowed before.
    expect(await d.getYesCount(people.admin)).toBe(4);
    expect(await d.getTotalSouls(people.admin)).toBe(1107);
  });

  it("finds this device's own entry by id, but not a private or hidden one", async () => {
    const mine = await d.getMyYes(null, lydiaId);
    expect(mine?.id).toBe(lydiaId);
    expect(Object.keys(mine!).sort()).toEqual(WALL_KEYS);
    expect(await d.getMyYes(null, privateId)).toBeNull();
    expect(await d.getMyYes(null, hiddenId)).toBeNull();
    expect(await d.getMyYes(people.silas, hiddenId)).toBeNull();
    expect(await d.getMyYes(null, "not-a-uuid")).toBeNull();
    expect(await d.getMyYes(null, "00000000-0000-4000-8000-000000000000")).toBeNull();
  });

  it("lets only the device that said yes change its souls count", async () => {
    expect(await d.updateMySouls(null, lydiaId, DEVICE_SILAS, 5)).toBeNull();
    expect(await d.updateMySouls(people.silas, lydiaId, DEVICE_SILAS, 5)).toBeNull();
    expect((await stored(lydiaId)).souls_walking_with).toBe(3);

    const updated = await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, 12);
    expect(updated?.souls_walking_with).toBe(12);
    expect(Object.keys(updated!).sort()).toEqual(WALL_KEYS);

    expect((await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, 999_999))?.souls_walking_with).toBe(10_000);
    expect((await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, -3))?.souls_walking_with).toBe(0);
    expect((await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, Number.NaN))?.souls_walking_with).toBe(0);
    expect((await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, 6))?.souls_walking_with).toBe(6);

    // Hidden entries are frozen, and malformed input never reaches SQL.
    expect(await d.updateMySouls(null, hiddenId, DEVICE_HIDDEN, 1)).toBeNull();
    expect((await stored(hiddenId)).souls_walking_with).toBe(1000);
    expect(await d.updateMySouls(null, "nope", DEVICE_LYDIA, 1)).toBeNull();
    expect(await d.updateMySouls(null, lydiaId, "", 1)).toBeNull();
    expect(await d.updateMySouls(null, lydiaId, { id: DEVICE_LYDIA }, 1)).toBeNull();
    expect((await stored(lydiaId)).souls_walking_with).toBe(6);
  });

  it("lets anyone lift up a visible yes in prayer, but not a hidden one", async () => {
    expect(await d.prayForYes(null, lydiaId)).toEqual({ ok: true, count: 1 });
    expect(await d.prayForYes(people.silas, lydiaId)).toEqual({ ok: true, count: 2 });
    // pray_for_yes() returns 0 for a hidden or unknown entry, as before.
    expect(await d.prayForYes(null, hiddenId)).toEqual({ ok: true, count: 0 });
    expect((await stored(hiddenId)).prayed_for_count).toBe(0);
    expect((await d.prayForYes(null, "not-a-uuid")).ok).toBe(false);
  });

  it("gives the moderation queue, with device ids and reasons, to admins only", async () => {
    expect(await d.listYesesForAdmin(null, "visible", 200)).toEqual([]);
    // Signed-in people can read public rows, but not through this list.
    expect(await d.listYesesForAdmin(people.silas, "visible", 200)).toEqual([]);
    expect(await d.listYesesForAdmin(people.lydia, "hidden", 200)).toEqual([]);

    const visible = await d.listYesesForAdmin(people.admin, "visible", 200);
    expect(visible.map((r) => r.id)).toEqual([privateId, silasId, lydiaId]);
    for (const r of visible) expect(Object.keys(r).sort()).toEqual(ADMIN_KEYS);
    expect(visible.find((r) => r.id === lydiaId)?.device_id).toBe(DEVICE_LYDIA);

    const hidden = await d.listYesesForAdmin(people.admin, "hidden", 200);
    expect(hidden).toHaveLength(1);
    expect(hidden[0]).toMatchObject({ id: hiddenId, hidden: true, flagged_reason: "Full name posted", device_id: DEVICE_HIDDEN });

    expect(await d.listYesesForAdmin(people.admin, "visible", 1)).toHaveLength(1);
    // Anything other than "hidden" means the visible queue, as before.
    expect((await d.listYesesForAdmin(people.admin, "everything", 200)).map((r) => r.id)).toEqual([privateId, silasId, lydiaId]);
  });

  it("lets only admins hide, restore and delete", async () => {
    await d.setYesHidden(null, lydiaId, true, "spam");
    await d.setYesHidden(people.silas, lydiaId, true, "spam");
    await d.deleteYesAsAdmin(null, lydiaId);
    await d.deleteYesAsAdmin(people.silas, lydiaId);
    await d.setYesHidden(people.silas, hiddenId, false);
    expect(await stored(lydiaId)).toMatchObject({ hidden: false, flagged_reason: null });
    expect((await stored(hiddenId)).hidden).toBe(true);

    expect(await d.setYesHidden(people.admin, lydiaId, true, "  Surname included  ")).toEqual({ ok: true });
    expect(await stored(lydiaId)).toMatchObject({ hidden: true, flagged_reason: "Surname included" });
    expect((await d.listCloud(null, 60)).some((r) => r.id === lydiaId)).toBe(false);
    expect(await d.getYesCount(null)).toBe(1);

    await d.setYesHidden(people.admin, lydiaId, true, "x".repeat(400));
    expect((await stored(lydiaId)).flagged_reason).toHaveLength(280);

    expect(await d.setYesHidden(people.admin, lydiaId, false, "ignored")).toEqual({ ok: true });
    expect(await stored(lydiaId)).toMatchObject({ hidden: false, flagged_reason: null });
    expect((await d.listCloud(null, 60)).some((r) => r.id === lydiaId)).toBe(true);

    expect((await d.setYesHidden(people.admin, lydiaId, "yes", "x")).ok).toBe(false);
    expect((await d.setYesHidden(people.admin, "nope", true)).ok).toBe(false);
    expect((await d.deleteYesAsAdmin(people.admin, 7)).ok).toBe(false);

    expect(await d.deleteYesAsAdmin(people.admin, hiddenId)).toEqual({ ok: true });
    expect(await stored(hiddenId)).toBeUndefined();
  });

  it("works the same through the browser library and its server actions", async () => {
    // A stand-in for the browser's localStorage, where the library keeps
    // this device's id, its own entry's id and who it has prayed for.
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
      // Nothing is saved on this device yet.
      expect(await lib.getMyYes()).toBeNull();
      expect(await lib.updateMySouls(3)).toBeNull();
      // The browser checks the limits itself before sending anything.
      expect(await lib.sayYes({ firstName: "x".repeat(33), region: "Rome" })).toBeNull();

      const row = await lib.sayYes({ firstName: " Phoebe ", region: "Cenchreae", prayer: "Send me." });
      expect(row).toMatchObject({ first_name: "Phoebe", region: "Cenchreae", public: true });
      expect(Object.keys(row!).sort()).toEqual(WALL_KEYS);
      expect(lib.getLocalYesId()).toBe(row!.id);
      const device = lib.getOrCreateDeviceId();
      expect((await stored(row!.id)).device_id).toBe(device);

      expect((await lib.getMyYes())?.id).toBe(row!.id);
      expect((await lib.updateMySouls(4.7))?.souls_walking_with).toBe(4);
      expect((await lib.updateMySouls(50_000))?.souls_walking_with).toBe(10_000);
      expect(await lib.getYesCount()).toBe(await d.getYesCount(null));
      expect(await lib.getTotalSouls()).toBe(await d.getTotalSouls(null));
      const wall = await lib.listCloud(5);
      expect(wall[0].id).toBe(row!.id);
      for (const r of wall) expect(Object.keys(r).sort()).toEqual(WALL_KEYS);

      expect(await lib.prayForYes(row!.id)).toEqual({ ok: true, count: 1 });
      expect(lib.getLocalPrayedSet().has(row!.id)).toBe(true);
      expect(await lib.prayForYes(row!.id)).toEqual({ ok: false, error: "You've already prayed for this brother or sister." });
      expect((await stored(row!.id)).prayed_for_count).toBe(1);

      // The moderation queue and its actions do nothing for a non-admin.
      session.actor = people.silas;
      expect(await lib.listYesesForAdmin("visible")).toEqual([]);
      await lib.setYesHidden(row!.id, true, "Not mine to hide");
      await lib.deleteYesAsAdmin(row!.id);
      expect(await stored(row!.id)).toMatchObject({ hidden: false, flagged_reason: null });

      session.actor = people.admin;
      expect((await lib.listYesesForAdmin("visible")).find((r) => r.id === row!.id)?.device_id).toBe(device);
      expect(await lib.setYesHidden(row!.id, true, "Testing")).toEqual({ ok: true });
      expect((await lib.listYesesForAdmin("hidden")).map((r) => r.id)).toContain(row!.id);
      expect(await lib.deleteYesAsAdmin(row!.id)).toEqual({ ok: true });
      expect(await stored(row!.id)).toBeUndefined();

      // If the request itself fails, the library falls back instead of throwing.
      session.fail = true;
      expect(await lib.getYesCount()).toBe(0);
      expect(await lib.getTotalSouls()).toBe(0);
      expect(await lib.listCloud()).toEqual([]);
      expect(await lib.getMyYes()).toBeNull();
      expect(await lib.updateMySouls(1)).toBeNull();
      expect(await lib.sayYes({ firstName: "Apollos", region: "Alexandria" })).toBeNull();
      expect(await lib.prayForYes(silasId)).toEqual(unreachable);
      expect(lib.getLocalPrayedSet().has(silasId)).toBe(false);
      expect(await lib.listYesesForAdmin("visible")).toEqual([]);
      expect(await lib.setYesHidden(silasId, true)).toEqual(unreachable);
      expect(await lib.deleteYesAsAdmin(silasId)).toEqual(unreachable);
      expect((await stored(silasId)).hidden).toBe(false);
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
      expect(await d.sayYes(null, { firstName: "Offline", region: "Nowhere", deviceId: DEVICE_LYDIA })).toBeNull();
      expect(await d.getMyYes(null, lydiaId)).toBeNull();
      expect(await d.updateMySouls(null, lydiaId, DEVICE_LYDIA, 1)).toBeNull();
      expect(await d.prayForYes(null, lydiaId)).toEqual(off);
      expect(await d.listYesesForAdmin(people.admin, "visible", 200)).toEqual([]);
      expect(await d.setYesHidden(people.admin, lydiaId, true, "x")).toEqual(off);
      expect(await d.deleteYesAsAdmin(people.admin, lydiaId)).toEqual(off);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });
});
