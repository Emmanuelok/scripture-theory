import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";
import type { Profile } from "@/lib/profile";

type Data = typeof import("@/lib/server/data/cloud-sync");
type DbModule = typeof import("@/lib/server/db");

// The browser library calls server actions; here they are stand-ins so its
// own logic (what it sends, how it handles failure) can be checked.
const actions = vi.hoisted(() => ({
  readCloudProfileAction: vi.fn(),
  pushCloudProfileAction: vi.fn(),
}));
vi.mock("@/lib/server/actions/cloud-sync", () => actions);

describe.skipIf(!hasTestDb)("Profile cloud sync on Postgres", () => {
  let url = "";
  let d: Data;
  let db: DbModule;
  let people: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("cloud_sync");
    people = await makeActors(url, ["ruth@example.test", "boaz@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/cloud-sync");
    db = await import("@/lib/server/db");
  }, 120_000);

  afterAll(closePools);

  const ruthProfile: Partial<Profile> = {
    name: "Ruth",
    stage: "growing",
    memory: [{ verseId: "ruth-1-16", startedAt: "2026-01-01", attempts: 2, level: "reading" }],
    nationsPrayed: [{ iso: "IL", date: "2026-02-01" }],
  };

  it("tells a visitor to sign in and writes nothing", async () => {
    expect(await d.readCloudProfile(null)).toEqual({ ok: false, error: "Please sign in first." });
    const push = await d.pushCloudProfile(null, { name: "Visitor" });
    expect(push.ok).toBe(false);
    expect(push.error).toBe("Please sign in first.");
    expect(await ownerQuery(url, "select 1 from public.profiles")).toHaveLength(0);
  });

  it("reports no cloud copy yet for someone who has never synced", async () => {
    expect(await d.readCloudProfile(people.ruth)).toEqual({ ok: true, cloud: null });
  });

  it("creates the row on first push and reads it back unchanged", async () => {
    expect(await d.pushCloudProfile(people.ruth, ruthProfile)).toEqual({ ok: true });
    const res = await d.readCloudProfile(people.ruth);
    expect(res.ok).toBe(true);
    if (!res.ok || !res.cloud) throw new Error("expected a cloud copy");
    expect(res.cloud.profile).toEqual(ruthProfile);
    expect(res.cloud.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

    const rows = await ownerQuery(url, "select user_id from public.profiles");
    expect(rows).toEqual([{ user_id: people.ruth.id }]);
  });

  it("replaces the whole copy on later pushes, keeping one row and moving updated_at forward", async () => {
    const before = await ownerQuery<{ updated_at: string | Date }>(
      url,
      "select updated_at from public.profiles where user_id = $1",
      [people.ruth.id]
    );
    const next = { name: "Ruth of Moab", sabbath: { day: 6 } } as unknown as Partial<Profile>;
    expect((await d.pushCloudProfile(people.ruth, next)).ok).toBe(true);

    const rows = await ownerQuery<{ data: unknown; updated_at: string | Date }>(
      url,
      "select data, updated_at from public.profiles where user_id = $1",
      [people.ruth.id]
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].data).toEqual(next);
    expect(new Date(rows[0].updated_at).getTime()).toBeGreaterThan(new Date(before[0].updated_at).getTime());

    // Restore for the privacy checks below.
    expect((await d.pushCloudProfile(people.ruth, ruthProfile)).ok).toBe(true);
  });

  it("gives each person only their own copy", async () => {
    expect(await d.readCloudProfile(people.boaz)).toEqual({ ok: true, cloud: null });
    expect((await d.pushCloudProfile(people.boaz, { name: "Boaz" })).ok).toBe(true);

    const boaz = await d.readCloudProfile(people.boaz);
    expect(boaz.ok && boaz.cloud?.profile).toEqual({ name: "Boaz" });
    const ruth = await d.readCloudProfile(people.ruth);
    expect(ruth.ok && ruth.cloud?.profile).toEqual(ruthProfile);
  });

  it("gives admins no special access to other people's profiles", async () => {
    expect(await d.readCloudProfile(people.admin)).toEqual({ ok: true, cloud: null });
    const seen = await db.asUser(people.admin, (q) => q("select user_id, data from public.profiles"));
    expect(seen).toEqual([]);
  });

  it("enforces row-level security in the database itself, not only in the queries", async () => {
    // Visitors and other people see no rows at all.
    expect(await db.asUser(null, (q) => q("select * from public.profiles"))).toEqual([]);
    const boazSees = await db.asUser(people.boaz, (q) => q<{ user_id: string }>("select user_id from public.profiles"));
    expect(boazSees.map((r) => r.user_id)).toEqual([people.boaz.id]);

    // Updating or deleting someone else's row touches nothing.
    await db.asUser(people.boaz, (q) =>
      q("update public.profiles set data = '{\"name\":\"taken\"}'::jsonb where user_id = $1", [people.ruth.id])
    );
    await db.asUser(people.boaz, (q) => q("delete from public.profiles where user_id = $1", [people.ruth.id]));
    await db.asUser(null, (q) => q("delete from public.profiles"));
    const ruthRow = await ownerQuery(url, "select data from public.profiles where user_id = $1", [people.ruth.id]);
    expect(ruthRow[0].data).toEqual(ruthProfile);

    // Writing a row for someone else, or as a visitor, is refused.
    await expect(
      db.asUser(people.boaz, (q) =>
        q("insert into public.profiles (user_id, data) values ($1, '{}'::jsonb)", [people.admin.id])
      )
    ).rejects.toThrow(/row-level security/);
    await expect(
      db.asUser(null, (q) => q("insert into public.profiles (user_id, data) values ($1, '{}'::jsonb)", [people.admin.id]))
    ).rejects.toThrow(/row-level security/);
    expect(await ownerQuery(url, "select 1 from public.profiles where user_id = $1", [people.admin.id])).toHaveLength(0);
  });

  it("never stores the Secret Place, even when a client sends it", async () => {
    const sent = { name: "Ruth", secretPlace: { entries: [{ id: "j1", body: "private" }] } } as unknown as Partial<Profile>;
    expect(await d.pushCloudProfile(people.ruth, sent)).toEqual({ ok: true });
    const rows = await ownerQuery<{ data: Record<string, unknown> }>(
      url,
      "select data from public.profiles where user_id = $1",
      [people.ruth.id]
    );
    expect(rows[0].data).toEqual({ name: "Ruth" });
    expect(rows[0].data).not.toHaveProperty("secretPlace");
    // The caller's object is left as it was.
    expect(sent).toHaveProperty("secretPlace");

    // Restore for the checks below.
    expect((await d.pushCloudProfile(people.ruth, ruthProfile)).ok).toBe(true);
  });

  it("stores only the keys sync may carry, and never hands back anything else", async () => {
    const sent = { name: "Ruth", courses: { foundations: {} }, lastActivity: { at: "x" }, injected: "<b>hi</b>" };
    expect(await d.pushCloudProfile(people.ruth, sent)).toEqual({ ok: true });
    const rows = await ownerQuery<{ data: Record<string, unknown> }>(
      url,
      "select data from public.profiles where user_id = $1",
      [people.ruth.id]
    );
    expect(rows[0].data).toEqual({ name: "Ruth" });

    // A row written before these rules (or by hand) still can't hand the
    // Secret Place back to a device.
    await ownerQuery(
      url,
      `update public.profiles set data = '{"name":"Ruth","secretPlace":{"entries":[{"id":"j1"}]},"extra":1}'::jsonb
       where user_id = $1`,
      [people.ruth.id]
    );
    const res = await d.readCloudProfile(people.ruth);
    expect(res.ok && res.cloud?.profile).toEqual({ name: "Ruth" });

    expect((await d.pushCloudProfile(people.ruth, ruthProfile)).ok).toBe(true);
  });

  it("clears the cloud copy when an empty profile is pushed", async () => {
    expect((await d.pushCloudProfile(people.boaz, {})).ok).toBe(true);
    const res = await d.readCloudProfile(people.boaz);
    expect(res.ok && res.cloud?.profile).toEqual({});
  });

  it("refuses payloads that are not a plain object, or are too large", async () => {
    const bad: unknown[] = [null, "text", 42, [1, 2], new Date(), new Map([["name", "x"]]), { name: BigInt(1) }];
    for (const payload of bad) {
      const res = await d.pushCloudProfile(people.boaz, payload);
      expect(res.ok, String(payload)).toBe(false);
      expect(res.error).toMatch(/still saved on this device/);
    }
    const huge = { sermons: [{ id: "s", notes: "x".repeat(4_100_000) }] };
    const res = await d.pushCloudProfile(people.boaz, huge);
    expect(res).toEqual({ ok: false, error: "Your profile is too large to sync. It's still saved on this device." });

    const boaz = await d.readCloudProfile(people.boaz);
    expect(boaz.ok && boaz.cloud?.profile).toEqual({});
  });

  it("returns a friendly failure instead of throwing when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      expect(await d.readCloudProfile(people.ruth)).toEqual({
        ok: false,
        error: "Cloud features aren't switched on yet.",
      });
      expect(await d.pushCloudProfile(people.ruth, { name: "x" })).toEqual({
        ok: false,
        error: "Cloud features aren't switched on yet.",
      });
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });

  it("removes the cloud copy when the account is deleted", async () => {
    await ownerQuery(url, 'delete from identity."user" where id = $1', [people.boaz.id]);
    expect(await ownerQuery(url, "select 1 from public.profiles where user_id = $1", [people.boaz.id])).toHaveLength(0);
  });
});

describe("Profile cloud sync in the browser library", () => {
  afterEach(() => {
    actions.readCloudProfileAction.mockReset();
    actions.pushCloudProfileAction.mockReset();
    vi.unstubAllGlobals();
  });

  it("sends only the syncable keys, keeping the Secret Place on the device by default", async () => {
    const lib = await import("@/lib/cloud-sync");
    actions.pushCloudProfileAction.mockResolvedValue({ ok: true });
    const profile = {
      name: "Ruth",
      secretPlace: { entries: [] },
      notAKey: 1,
    } as unknown as Profile;

    expect(await lib.pushCloudProfile(profile)).toEqual({ ok: true });
    expect(actions.pushCloudProfileAction).toHaveBeenCalledWith({ name: "Ruth" });
  });

  it("keeps the Secret Place on the device even where an older preference opted it in", async () => {
    // Earlier versions of /account could save includeSecretPlace: true. The
    // sync bridge runs on every page, so that leftover preference must not
    // send the Secret Place before the person next opens /account.
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
      },
    });
    const lib = await import("@/lib/cloud-sync");
    lib.saveSyncPrefs({ includeSecretPlace: true });
    expect(lib.loadSyncPrefs()).toEqual({ includeSecretPlace: true });
    expect(lib.syncableKeys()).not.toContain("secretPlace");
    expect(lib.syncableKeys({ includeSecretPlace: true })).not.toContain("secretPlace");
    expect(lib.syncableKeys()).toContain("prayingFor");

    actions.pushCloudProfileAction.mockResolvedValue({ ok: true });
    const profile = { name: "Ruth", secretPlace: { entries: [] } } as unknown as Profile;
    await lib.pushCloudProfile(profile);
    expect(actions.pushCloudProfileAction).toHaveBeenCalledWith({ name: "Ruth" });
  });

  it("never throws when the server can't be reached", async () => {
    const lib = await import("@/lib/cloud-sync");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    actions.readCloudProfileAction.mockRejectedValue(new Error("Failed to fetch"));
    actions.pushCloudProfileAction.mockRejectedValue(new Error("Failed to fetch"));

    const read = await lib.readCloudProfile();
    expect(read.ok).toBe(false);
    expect(await lib.pullCloudProfile()).toBeNull();
    const push = await lib.pushCloudProfile({ name: "Ruth" });
    expect(push.ok).toBe(false);
    expect(push.error).toMatch(/still saved on this device/);
    warn.mockRestore();
  });

  it("maps the server's answer onto pullCloudProfile's old shape", async () => {
    const lib = await import("@/lib/cloud-sync");
    const cloud = { profile: { name: "Ruth" }, updatedAt: "2026-12-13T10:00:00.000Z" };
    actions.readCloudProfileAction.mockResolvedValueOnce({ ok: true, cloud });
    expect(await lib.pullCloudProfile()).toEqual(cloud);
    actions.readCloudProfileAction.mockResolvedValueOnce({ ok: true, cloud: null });
    expect(await lib.pullCloudProfile()).toBeNull();
    actions.readCloudProfileAction.mockResolvedValueOnce({ ok: false, error: "Please sign in first." });
    expect(await lib.pullCloudProfile()).toBeNull();
  });

  it("keeps sync off until this account turns it on, and per account", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
      },
      dispatchEvent: () => true,
    });
    const lib = await import("@/lib/cloud-sync");
    expect(lib.isSyncOn("user-a")).toBe(false);
    expect(lib.isSyncOn(null)).toBe(false);

    lib.setSyncOn("user-a", true);
    expect(lib.isSyncOn("user-a")).toBe(true);
    // Someone else signing in on this device starts with sync off.
    expect(lib.isSyncOn("user-b")).toBe(false);

    lib.setSyncOn("user-a", false);
    expect(lib.isSyncOn("user-a")).toBe(false);

    // An old preference from before the switch existed doesn't turn it on.
    lib.saveSyncPrefs({ includeSecretPlace: true });
    expect(lib.isSyncOn("user-a")).toBe(false);
  });

  it("drops a scheduled push when sync is switched off", async () => {
    vi.useFakeTimers();
    try {
      const lib = await import("@/lib/cloud-sync");
      actions.pushCloudProfileAction.mockResolvedValue({ ok: true });
      lib.schedulePush({ name: "pending" }, 1000);
      lib.cancelScheduledPush();
      await vi.advanceTimersByTimeAsync(2000);
      expect(actions.pushCloudProfileAction).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("debounces pushes so only the latest profile is sent", async () => {
    vi.useFakeTimers();
    try {
      const lib = await import("@/lib/cloud-sync");
      actions.pushCloudProfileAction.mockResolvedValue({ ok: true });
      lib.schedulePush({ name: "first" }, 1000);
      lib.schedulePush({ name: "second" }, 1000);
      await vi.advanceTimersByTimeAsync(1000);
      expect(actions.pushCloudProfileAction).toHaveBeenCalledTimes(1);
      expect(actions.pushCloudProfileAction).toHaveBeenCalledWith({ name: "second" });
    } finally {
      vi.useRealTimers();
    }
  });
});
