import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Actor } from "@/lib/server/db";
import type { Profile } from "@/lib/profile";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

// The browser library calls the real server actions; only the sign-in lookup
// is replaced, so a test can choose who is asking, or cut the connection.
const session = vi.hoisted(() => ({ actor: null as Actor, offline: false }));
vi.mock("@/lib/server/session", () => ({
  currentActor: async () => {
    if (session.offline) throw new Error("Failed to fetch");
    return session.actor;
  },
}));

type Data = typeof import("@/lib/server/data/cloud-sync");
type Lib = typeof import("@/lib/cloud-sync");
type ProfileLib = typeof import("@/lib/profile");

const AT = "2026-12-27T10:00:00.000Z";

describe.skipIf(!hasTestDb)("Profile cloud sync on Postgres", () => {
  let url = "";
  let d: Data;
  let db: typeof import("@/lib/server/db");
  let keys: typeof import("@/lib/sync-keys");
  let people: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("cloud_sync");
    people = await makeActors(url, ["ruth@example.test", "boaz@example.test", "naomi@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/cloud-sync");
    db = await import("@/lib/server/db");
    keys = await import("@/lib/sync-keys");
  }, 120_000);
  afterAll(closePools);

  const all = () => ({ list: [...keys.SYNC_KEYS], at: AT });
  const ordinary = () => ({ list: [...keys.ORDINARY_KINDS], at: AT });
  const doc = (profile: object, rev: number | null, more: object = {}) => ({ rev, profile, marks: {}, kinds: ordinary(), locked: {}, ...more });
  const row = async (who: Actor) => (await ownerQuery(url, "select * from public.profiles where user_id = $1", [who!.id]))[0];
  const sealed = { iv: "A".repeat(16), ct: "B".repeat(40) };

  it("tells a visitor to sign in and writes nothing", async () => {
    expect(await d.readCloudProfile(null)).toEqual({ ok: false, error: "Please sign in first." });
    expect(await d.pushCloudProfile(null, doc({ name: "Visitor" }, null))).toEqual({ ok: false, error: "Please sign in first." });
    expect((await d.clearCloudProfile(null)).ok).toBe(false);
    expect((await d.readLockedKey(null)).ok).toBe(false);
    expect((await d.saveLockedKey(null, "x")).ok).toBe(false);
    expect(await ownerQuery(url, "select 1 from public.profiles")).toHaveLength(0);
  });

  it("creates the copy on the first save and reads it back unchanged", async () => {
    expect(await d.readCloudProfile(people.ruth)).toEqual({ ok: true, cloud: null });
    const profile = { name: "Ruth", stage: "growing", nationsPrayed: [{ iso: "IL", date: "2026-02-01" }] };
    const marks = { nationsPrayed: { "KE::2026-01-01": `-${AT}` } };
    expect(await d.pushCloudProfile(people.ruth, doc(profile, null, { marks }))).toEqual({ ok: true, rev: 1 });
    const res = await d.readCloudProfile(people.ruth);
    expect(res.ok && res.cloud).toMatchObject({ profile, marks, kinds: ordinary(), locked: {}, lockedKey: null, rev: 1 });
  });

  it("refuses a save built on an old version instead of overwriting", async () => {
    expect(await d.pushCloudProfile(people.ruth, doc({ name: "Ruth of Moab" }, 1))).toEqual({ ok: true, rev: 2 });
    for (const rev of [1, null, 0]) {
      expect(await d.pushCloudProfile(people.ruth, doc({ name: "Late" }, rev))).toMatchObject({ ok: false, conflict: true });
    }
    expect((await row(people.ruth)).data).toEqual({ name: "Ruth of Moab" });
  });

  it("never keeps the Secret Place, or a private kind in plain text, whatever a client sends", async () => {
    const sent = {
      name: "Ruth",
      secretPlace: { entries: [{ id: "j1", body: "SECRET" }] },
      forgiveness: [{ id: "f1", who: "J.M.", wound: "SECRET" }],
      parenting: { children: ["SECRET"] },
      lastActivity: { at: "x" },
      injected: "<b>hi</b>",
    };
    const marks = { forgiveness: { SECRET: `+${AT}` }, secretPlace: { SECRET: `+${AT}` } };
    const locked = { forgiveness: sealed, secretPlace: sealed, name: sealed, healing: { iv: "short", ct: "SECRET" }, examens: "SECRET" };
    expect((await d.pushCloudProfile(people.ruth, doc(sent, 2, { kinds: all(), marks, locked }))).ok).toBe(true);
    const r = await row(people.ruth);
    expect(r.data).toEqual({ name: "Ruth" });
    expect(r.marks).toEqual({});
    expect(r.locked).toEqual({ forgiveness: sealed });
    expect(JSON.stringify(r)).not.toContain("SECRET");
    expect(sent).toHaveProperty("secretPlace"); // the caller's object is left as it was
  });

  it("keeps only the kinds the person chose, and drops one they stop carrying", async () => {
    const choice = { list: ["name", "healing"], at: "2026-12-27T11:00:00.000Z" };
    const sent = doc({ name: "Ruth", fasts: [{ id: "a" }] }, 3, { kinds: choice, locked: { healing: sealed, forgiveness: sealed } });
    expect((await d.pushCloudProfile(people.ruth, sent)).ok).toBe(true);
    expect(await row(people.ruth)).toMatchObject({ data: { name: "Ruth" }, locked: { healing: sealed }, kinds: choice });
  });

  it("hands back private records saved in plain text by an earlier version, once, and never the Secret Place", async () => {
    await ownerQuery(
      url,
      `insert into public.profiles (user_id, data) values ($1, '{"name":"Naomi","examens":[{"id":"e1"}],"secretPlace":{"entries":[{"id":"j1"}]},"extra":1}'::jsonb)`,
      [people.naomi.id]
    );
    const res = await d.readCloudProfile(people.naomi);
    expect(res.ok && res.cloud).toMatchObject({ profile: { name: "Naomi" }, unlocked: { examens: [{ id: "e1" }] }, kinds: null, rev: 0 });
    expect(JSON.stringify(res)).not.toContain("j1");
    expect((await d.pushCloudProfile(people.naomi, doc({ name: "Naomi" }, 0))).ok).toBe(true);
    expect((await row(people.naomi)).data).toEqual({ name: "Naomi" });
    await ownerQuery(url, "delete from public.profiles where user_id = $1", [people.naomi.id]);
  });

  it("gives each person only their own copy, in the queries and in the database itself", async () => {
    expect(await d.readCloudProfile(people.boaz)).toEqual({ ok: true, cloud: null });
    expect((await d.pushCloudProfile(people.boaz, doc({ name: "Boaz" }, null))).ok).toBe(true);
    // Admins get no special access.
    expect(await d.readCloudProfile(people.admin)).toEqual({ ok: true, cloud: null });
    expect(await db.asUser(people.admin, (q) => q("select user_id, data, locked from public.profiles"))).toEqual([]);
    expect(await db.asUser(people.admin, (q) => q("select * from public.sync_keys"))).toEqual([]);
    const seen = await db.asUser(people.boaz, (q) => q<{ user_id: string }>("select user_id from public.profiles"));
    expect(seen.map((r) => r.user_id)).toEqual([people.boaz.id]);
    await expect(db.asUser(null, (q) => q("select * from public.profiles"))).rejects.toThrow(/permission denied/);

    const before = await row(people.ruth);
    await db.asUser(people.boaz, (q) => q("update public.profiles set data = '{}' where user_id = $1", [people.ruth.id]));
    await db.asUser(people.boaz, (q) => q("delete from public.profiles where user_id = $1", [people.ruth.id]));
    expect(await row(people.ruth)).toEqual(before);
    await expect(
      db.asUser(people.boaz, (q) => q("insert into public.profiles (user_id, data) values ($1, '{}'::jsonb)", [people.admin.id]))
    ).rejects.toThrow(/row-level security/);
  });

  it("keeps each person's locked key to themselves, and replaces it only when asked", async () => {
    const wrapped = (c: string) => `v1.${c.repeat(16)}.${c.repeat(64)}`;
    expect(await d.saveLockedKey(people.ruth, wrapped("a"))).toEqual({ ok: true, wrapped: wrapped("a") });
    // A second device setting up at the same time ends with the first one's key.
    expect(await d.saveLockedKey(people.ruth, wrapped("b"))).toEqual({ ok: true, wrapped: wrapped("a") });
    expect(await d.saveLockedKey(people.ruth, wrapped("c"), wrapped("z"))).toEqual({ ok: true, wrapped: wrapped("a") });
    expect(await d.saveLockedKey(people.ruth, wrapped("c"), wrapped("a"))).toEqual({ ok: true, wrapped: wrapped("c") });
    expect((await d.saveLockedKey(people.ruth, "plain-key")).ok).toBe(false);
    expect(await d.readLockedKey(people.boaz)).toEqual({ ok: true, wrapped: null });
    expect(await d.readLockedKey(people.ruth)).toEqual({ ok: true, wrapped: wrapped("c") });
  });

  it("clears everything sync saved, and tells other devices to stop", async () => {
    expect(await d.clearCloudProfile(people.ruth)).toEqual({ ok: true });
    expect(await row(people.ruth)).toMatchObject({ data: {}, marks: {}, locked: {} });
    const res = await d.readCloudProfile(people.ruth);
    expect(res.ok && res.cloud).toMatchObject({ profile: {}, locked: {}, lockedKey: null, kinds: { list: [] } });
  });

  it("refuses payloads that are not what a device sends, or are too large", async () => {
    const rev = (await row(people.boaz)).rev as number;
    const bad: unknown[] = [null, "text", 42, [1, 2], {}, { profile: { name: "x" } }, doc({}, 1.5 as number), doc({}, rev, { kinds: "all" }), doc({ name: BigInt(1) }, rev)];
    for (const payload of bad) expect(await d.pushCloudProfile(people.boaz, payload)).toMatchObject({ ok: false, error: expect.stringMatching(/still saved on this device/) });
    const huge = doc({ sermons: [{ id: "s", notes: "x".repeat(4_100_000) }] }, rev);
    expect(await d.pushCloudProfile(people.boaz, huge)).toEqual({ ok: false, error: "Your profile is too large to sync. It's still saved on this device." });
    expect((await row(people.boaz)).data).toEqual({ name: "Boaz" });
  });

  it("returns a friendly failure instead of throwing when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const off = { ok: false, error: "Cloud features aren't switched on yet." };
      expect(await d.readCloudProfile(people.ruth)).toEqual(off);
      expect(await d.pushCloudProfile(people.ruth, doc({ name: "x" }, null))).toEqual(off);
      expect(await d.clearCloudProfile(people.ruth)).toEqual(off);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });

  it("removes the cloud copy when the account is deleted", async () => {
    await ownerQuery(url, 'delete from identity."user" where id = $1', [people.boaz.id]);
    expect(await row(people.boaz)).toBeUndefined();
  });

  // ── Two phones, one account ─────────────────────────────────

  describe("between two devices", () => {
    let lib: Lib;
    let prof: ProfileLib;
    let recovery: typeof import("@/lib/recovery-key");
    let recoveryKey = "";
    const phone = new Map<string, string>();
    const laptop = new Map<string, string>();
    const id = () => people.naomi.id;

    /** Make `store` the browser everything below runs in. */
    function use(store: Map<string, string>) {
      const events = new EventTarget();
      vi.stubGlobal("window", {
        localStorage: {
          get length() {
            return store.size;
          },
          key: (i: number) => [...store.keys()][i] ?? null,
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => void store.set(k, String(v)),
          removeItem: (k: string) => void store.delete(k),
        },
        addEventListener: events.addEventListener.bind(events),
        removeEventListener: events.removeEventListener.bind(events),
        dispatchEvent: events.dispatchEvent.bind(events),
      });
      session.actor = people.naomi;
    }
    const change = (patch: Partial<Profile>) => prof.saveProfile({ ...prof.loadProfile(), ...patch });
    const sync = async () => {
      const s = await lib.syncNow(id());
      expect(s).toMatchObject({ ok: true });
      return s;
    };
    const fast = (n: string) => ({ id: n, type: "full", startedAt: AT }) as unknown as NonNullable<Profile["fasts"]>[number];
    const names = (l?: { id: string }[]) => (l ?? []).map((x) => x.id).sort();

    beforeAll(async () => {
      lib = await import("@/lib/cloud-sync");
      prof = await import("@/lib/profile");
      recovery = await import("@/lib/recovery-key");
      recoveryKey = recovery.newRecoveryKey();
    });
    beforeEach(() => {
      session.offline = false;
    });
    afterAll(() => vi.unstubAllGlobals());

    it("sends nothing until sync is turned on, and never the Secret Place or a private kind", async () => {
      use(phone);
      change({
        name: "Naomi",
        fasts: [fast("a"), fast("b")],
        secretPlace: { entries: [{ id: "s1", body: "SECRET", kind: "reflection", date: AT }] } as unknown as Profile["secretPlace"],
        forgiveness: [{ id: "f1", who: "SECRET", wound: "SECRET", notes: "", createdAt: AT }] as unknown as Profile["forgiveness"],
      });
      expect(lib.isSyncOn(id())).toBe(false);
      await lib.syncNow(id());
      expect(await row(people.naomi)).toBeUndefined();

      expect((await lib.turnSyncOn(id())).ok).toBe(true);
      const r = await row(people.naomi);
      expect(r.data).toMatchObject({ name: "Naomi", fasts: [{ id: "a" }, { id: "b" }] });
      expect(JSON.stringify(r)).not.toMatch(/SECRET|secretPlace|forgiveness/);
      // Someone else signing in on this phone starts with sync off.
      expect(lib.isSyncOn(people.ruth.id)).toBe(false);
    });

    it("makes a deletion on one device stick on the other", async () => {
      use(laptop);
      change({ fasts: [fast("c")] });
      await lib.turnSyncOn(id());
      expect(names(prof.loadProfile().fasts)).toEqual(["a", "b", "c"]);
      // Deleted on the laptop while the phone still has it.
      change({ fasts: prof.loadProfile().fasts!.filter((f) => f.id !== "a") });
      await sync();

      use(phone);
      change({ fasts: [...prof.loadProfile().fasts!, fast("d")] });
      await sync();
      expect(names(prof.loadProfile().fasts)).toEqual(["b", "c", "d"]);
      use(laptop);
      await sync();
      expect(names(prof.loadProfile().fasts)).toEqual(["b", "c", "d"]);
      expect(names((await row(people.naomi)).data.fasts)).toEqual(["b", "c", "d"]);
    });

    it("keeps the later change when both devices edited the same thing", async () => {
      use(phone);
      change({ name: "Naomi of Bethlehem" });
      await new Promise((r) => setTimeout(r, 5));
      use(laptop);
      change({ name: "Mara" });
      await sync();
      use(phone);
      await sync();
      expect(prof.loadProfile().name).toBe("Mara");
    });

    it("carries a private kind only when chosen, only as ciphertext, and opens it with the recovery key", async () => {
      use(phone);
      expect(await lib.openVault(id(), recoveryKey)).toEqual({ ok: true });
      lib.chooseKinds([...lib.chosenKinds().list, "forgiveness"]);
      await sync();
      const r = await row(people.naomi);
      expect(Object.keys(r.locked)).toEqual(["forgiveness"]);
      const kept = JSON.stringify([r, await ownerQuery(url, "select * from public.sync_keys")]);
      expect(kept).not.toMatch(/SECRET|"who"|wound/);
      expect(kept).not.toContain(recoveryKey);
      expect(kept).not.toContain(recovery.normalizeRecoveryKey(recoveryKey)!);
      expect(kept).not.toContain(phone.get(`scripture-theory-sync-vault:${id()}`)!);

      // The laptop learns of the choice but can't open it yet, says so, and leaves it alone.
      use(laptop);
      expect((await sync()).waiting).toEqual(["forgiveness"]);
      expect(prof.loadProfile().forgiveness).toBeUndefined();
      change({ fasts: [] });
      await sync();
      expect((await row(people.naomi)).locked).toEqual(r.locked);

      expect((await lib.openVault(id(), recovery.newRecoveryKey())).ok).toBe(false);
      expect(await lib.openVault(id(), recoveryKey)).toEqual({ ok: true });
      expect((await sync()).waiting).toEqual([]);
      expect(prof.loadProfile().forgiveness).toMatchObject([{ id: "f1", who: "SECRET" }]);
      // Deletions of locked records stick as well.
      change({ forgiveness: [] });
      await sync();
      use(phone);
      await sync();
      expect(prof.loadProfile().forgiveness).toEqual([]);
      expect(prof.loadProfile().fasts).toEqual([]);
    });

    it("moves the lock to a new recovery key", async () => {
      use(phone);
      change({ forgiveness: [{ id: "f2", who: "SECRET", wound: "", notes: "", createdAt: AT }] as unknown as Profile["forgiveness"] });
      await sync();
      const next = recovery.newRecoveryKey();
      expect(await lib.relockVault(id(), recoveryKey, next)).toBe(true);
      const tablet = new Map<string, string>();
      use(tablet);
      await lib.turnSyncOn(id());
      expect((await lib.openVault(id(), recoveryKey)).ok).toBe(false);
      expect(await lib.openVault(id(), next)).toEqual({ ok: true });
      await sync();
      expect(names(prof.loadProfile().forgiveness as { id: string }[])).toEqual(["f2"]);
    });

    it("drops an unticked kind from the account, keeps it on the device, and other devices follow", async () => {
      use(phone);
      lib.chooseKinds(["name"]);
      await sync();
      expect(await row(people.naomi)).toMatchObject({ data: { name: "Mara" }, locked: {} });
      expect(names(prof.loadProfile().forgiveness as { id: string }[])).toEqual(["f2"]);
      use(laptop);
      change({ fasts: [fast("z")] });
      await sync();
      expect(lib.chosenKinds().list).toEqual(["name"]);
      expect((await row(people.naomi)).data).toEqual({ name: "Mara" });
    });

    it("says so and keeps everything when the server can't be reached", async () => {
      use(phone);
      session.offline = true;
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const before = prof.loadProfile();
      const s = await lib.syncNow(id());
      expect(s.ok).toBe(false);
      expect(s.error).toMatch(/still saved on this device/);
      expect(prof.loadProfile()).toEqual(before);
      expect(await lib.pullCloudProfile()).toBeNull();
      expect((await lib.openVault(id(), recoveryKey)).ok).toBe(false);
      warn.mockRestore();
    });

    it("clears the account's copy without touching the device, and the other device sends nothing back", async () => {
      use(phone);
      expect(await lib.clearCloudCopy(id())).toEqual({ ok: true });
      expect(lib.isSyncOn(id())).toBe(false);
      expect(lib.hasVaultKey(id())).toBe(false);
      expect(prof.loadProfile().name).toBe("Mara");
      use(laptop);
      change({ name: "Naomi" });
      await sync();
      expect((await row(people.naomi)).data).toEqual({});
      expect(await ownerQuery(url, "select 1 from public.sync_keys where user_id = $1", [id()])).toHaveLength(0);
    });

    it("notices when someone else on the same device already syncs with this account", async () => {
      const shared = new Map<string, string>();
      use(shared);
      expect(lib.otherSlotSyncing(id())).toBeNull();
      lib.setSyncOn(id(), true);
      shared.set("scripture-theory-active-slot", "s_child");
      expect(lib.isSyncOn(id())).toBe(false);
      expect(lib.otherSlotSyncing(id())).toBe("default");
    });
  });
});
