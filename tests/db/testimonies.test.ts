import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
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

type Data = typeof import("@/lib/server/data/testimonies");
type Db = typeof import("@/lib/server/db");

const PRIVATE_COLUMNS = ["contact", "city", "place", "device_id", "user_id", "status"];

const story = (firstName: string, extra: Record<string, unknown> = {}) => ({
  firstName,
  before: "I was far from God and angry at everyone.",
  encounter: "A friend read me John 3 and I could not stop crying.",
  now: "I follow Jesus and serve at my local church.",
  ...extra,
});

describe.skipIf(!hasTestDb)("Testimonies on Postgres", () => {
  let url = "";
  let d: Data;
  let db: Db;
  let people: Awaited<ReturnType<typeof makeActors>>;

  async function stored(firstName: string) {
    const rows = await ownerQuery(url, "select * from public.testimonies where first_name = $1", [firstName]);
    return rows[0];
  }

  /** Arrange a published testimony directly, as an editor would have left it. */
  async function published(firstName: string, createdAt: string, publishedAt: string | null) {
    const rows = await ownerQuery<{ id: string }>(
      url,
      `insert into public.testimonies
         (first_name, before_text, encounter, now_text, contact, device_id, status, created_at, published_at)
       values ($1, 'before text here', 'encounter text here', 'now text here', $2, 'dev-x', 'published', $3, $4)
       returning id`,
      [firstName, `${firstName.toLowerCase()}@example.test`, createdAt, publishedAt]
    );
    return rows[0].id;
  }

  beforeAll(async () => {
    url = await freshDatabase("testimonies");
    people = await makeActors(url, ["ruth@example.test", "boaz@example.test", "lydia@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/testimonies");
    db = await import("@/lib/server/db");
  }, 120_000);

  afterAll(closePools);

  // The limit of three stories a day has its own test below.
  beforeEach(() => ownerQuery(url, "delete from public.daily_use"));

  it("needs an account, and keeps a new story pending with its private details", async () => {
    expect((await d.submitTestimony(null, story("Lydia"))).ok).toBe(false);
    const res = await d.submitTestimony(
      people.lydia,
      story("Lydia", { city: " Thyatira ", country: "Türkiye", verse: " Acts 16:14 ", contact: "lydia@example.test" })
    );
    expect(res).toEqual({ ok: true });

    const row = await stored("Lydia");
    expect(row).toMatchObject({
      status: "pending",
      city: "Thyatira",
      country: "Türkiye",
      place: null,
      verse: "Acts 16:14",
      contact: "lydia@example.test",
      device_id: null,
      user_id: people.lydia.id,
      published_at: null,
      initials_only: false,
    });
    for (const who of [null, people.ruth, people.lydia, people.admin]) expect(await d.listPublishedTestimonies(who, 60)).toEqual([]);
  });

  it("gives an author their own story back, and nobody else's", async () => {
    const [mine] = await d.listMyTestimonies(people.lydia);
    expect(mine).toMatchObject({ first_name: "Lydia", city: "Thyatira", contact: "lydia@example.test", status: "pending" });
    expect(await d.listMyTestimonies(people.ruth)).toEqual([]);
    expect(await d.listMyTestimonies(null)).toEqual([]);
    for (const who of [null, people.ruth]) {
      expect((await d.editTestimony(who, mine.id, story("Taken"))).ok).toBe(false);
      expect((await d.deleteTestimony(who, mine.id)).ok).toBe(false);
    }
    expect((await stored("Lydia")).status).toBe("pending");
  });

  it("refuses submissions that break the editorial limits", async () => {
    const send = (s: ReturnType<typeof story> | null) => d.submitTestimony(people.ruth, s);
    expect(await send(story("  "))).toEqual({ ok: false, error: "First name (or initials) is required." });
    expect((await send(story("x".repeat(65)))).ok).toBe(false);
    expect(await send(story("Short", { before: "too short" }))).toEqual({ ok: false, error: "Before: at least 10 characters." });
    expect((await send(story("Long", { now: "y".repeat(2001) }))).error).toBe("Now: at most 2000 characters.");
    expect((await send(story("Verse", { verse: "v".repeat(65) }))).error).toBe("Verse max 64 characters.");
    expect((await send(story("Contact", { contact: "c".repeat(257) }))).error).toBe("Contact max 256 characters.");
    expect((await send(story("Typed", { encounter: 12345678901 }))).ok).toBe(false);
    expect((await send(story("Flag", { initialsOnly: "yes" }))).ok).toBe(false);
    expect((await send(null)).ok).toBe(false);
    // The country box shows on the wall, so a city typed into it is refused.
    expect((await send(story("Place", { country: "Accra, Ghana" }))).error).toMatch(/^Country/);
    expect(
      await ownerQuery(url, "select 1 from public.testimonies where first_name in ('Short','Long','Verse','Contact','Typed','Flag','Place')")
    ).toEqual([]);
  });

  it("never lets the city, the contact or a full name behind initials leave the server", async () => {
    for (const col of ["city", "place", "contact", "device_id", "user_id", "first_name", "*"]) {
      for (const who of [null, people.ruth, people.admin]) {
        await expect(db.asUser(who, (q) => q(`select ${col} from public.testimonies`))).rejects.toThrow(/permission denied/);
      }
    }
    // Nor by asking whether it matches a guess.
    await expect(
      db.asUser(people.ruth, (q) => q("select id from public.testimonies where city ilike 'thy%'"))
    ).rejects.toThrow(/permission denied/);

    expect(await d.submitTestimony(people.ruth, story("Mary Magdalene", { initialsOnly: true, city: "Magdala", country: "Israel" }))).toEqual({
      ok: true,
    });
    const id = (await stored("Mary Magdalene")).id as string;
    await d.setTestimonyStatus(people.admin, id, "published");
    const safety = await import("@/lib/server/data/safety");
    for (const who of [null, people.boaz, people.ruth, people.admin]) {
      const wall = await d.listPublishedTestimonies(who, 60);
      expect(wall.find((t) => t.id === id)).toMatchObject({ first_name: "M. M.", country: "Israel" });
      expect(JSON.stringify(wall)).not.toMatch(/Magdal|Thyatira/);
    }
    expect(JSON.stringify(await safety.moderationQueue(people.admin, "all", "testimony", 50))).not.toMatch(/Magdal|Thyatira/);
    // The author and an administrator still see all of it.
    expect((await d.listMyTestimonies(people.ruth))[0]).toMatchObject({ first_name: "Mary Magdalene", city: "Magdala" });
    expect((await d.listTestimoniesByStatus(people.admin, "published", 50))[0]).toMatchObject({ first_name: "Mary Magdalene", city: "Magdala" });
    expect((await d.deleteTestimony(people.ruth, id)).ok).toBe(true);
  });

  it("shows only published testimonies, through the public columns, to visitors and signed-in people", async () => {
    // Submitted in the order Older, Newer; published in the order Newer, Older.
    const olderId = await published("Older", "2026-01-01T00:00:00Z", "2026-03-01T00:00:00Z");
    const newerId = await published("Newer", "2026-02-01T00:00:00Z", "2026-02-15T00:00:00Z");
    const unstampedId = await published("Unstamped", "2026-02-10T00:00:00Z", null);
    await ownerQuery(
      url,
      `insert into public.testimonies (first_name, before_text, encounter, now_text, status)
       values ('Hidden', 'before text here', 'encounter text here', 'now text here', 'hidden')`
    );

    const visitor = await d.listPublishedTestimonies(null, 60);
    expect(visitor.map((t) => t.id)).toEqual([olderId, newerId, unstampedId]);
    for (const t of visitor) {
      for (const col of PRIVATE_COLUMNS) expect(t).not.toHaveProperty(col);
      expect(t.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }

    const member = await d.listPublishedTestimonies(people.boaz, 60);
    expect(member.map((t) => t.id)).toEqual([olderId, newerId, unstampedId]);
    expect(member[0].published_at).toBe("2026-03-01T00:00:00.000Z");
    expect(member[2].published_at).toBeNull();
    for (const t of member) for (const col of PRIVATE_COLUMNS) expect(t).not.toHaveProperty(col);
    expect(Object.keys(member[0]).sort()).toEqual(
      ["id", "first_name", "initials_only", "country", "before_text", "encounter", "now_text", "verse", "published_at", "created_at"].sort()
    );

    expect(await d.listPublishedTestimonies(null, 1)).toHaveLength(1);
    expect(await d.listPublishedTestimonies(null, "lots")).toHaveLength(3);
  });

  it("knows who is an admin", async () => {
    expect(await d.checkIsAdmin(null)).toBe(false);
    expect(await d.checkIsAdmin(people.ruth)).toBe(false);
    expect(await d.checkIsAdmin(people.admin)).toBe(true);
  });

  it("gives the editorial queue, with contact details, to admins only", async () => {
    const pending = await d.listTestimoniesByStatus(people.admin, "pending", 100);
    expect(pending.map((t) => t.first_name)).toEqual(["Lydia"]);
    const lydia = pending.find((t) => t.first_name === "Lydia")!;
    expect(lydia.contact).toBe("lydia@example.test");
    expect(lydia.status).toBe("pending");
    expect(lydia).not.toHaveProperty("device_id");
    expect(lydia).not.toHaveProperty("user_id");

    expect((await d.listTestimoniesByStatus(people.admin, "published", 100)).map((t) => t.first_name).sort()).toEqual([
      "Newer",
      "Older",
      "Unstamped",
    ]);
    expect((await d.listTestimoniesByStatus(people.admin, "hidden", 100)).map((t) => t.first_name)).toEqual(["Hidden"]);
    expect(await d.listTestimoniesByStatus(people.admin, "pending", 1)).toHaveLength(1);

    // A signed-in non-admin can read published rows under RLS, but must not
    // get their contact details through the queue.
    expect(await d.listTestimoniesByStatus(people.ruth, "published", 100)).toEqual([]);
    expect(await d.listTestimoniesByStatus(people.ruth, "pending", 100)).toEqual([]);
    expect(await d.listTestimoniesByStatus(null, "published", 100)).toEqual([]);
    expect(await d.listTestimoniesByStatus(people.admin, "all", 100)).toEqual([]);
  });

  it("lets only admins publish, hide or return a testimony to pending", async () => {
    const lydiaId = (await stored("Lydia")).id as string;

    for (const who of [null, people.ruth, people.boaz]) {
      expect((await d.setTestimonyStatus(who, lydiaId, "published")).ok).toBe(false);
    }
    expect((await stored("Lydia")).status).toBe("pending");
    expect((await d.listPublishedTestimonies(null, 60)).some((t) => t.id === lydiaId)).toBe(false);

    expect(await d.setTestimonyStatus(people.admin, lydiaId, "published")).toEqual({ ok: true });
    let row = await stored("Lydia");
    expect(row.status).toBe("published");
    expect(row.published_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const wall = await d.listPublishedTestimonies(null, 60);
    const shown = wall.find((t) => t.id === lydiaId)!;
    expect(shown.first_name).toBe("Lydia");
    expect(shown).not.toHaveProperty("contact");
    expect((await d.listPublishedTestimonies(people.ruth, 60))[0].id).toBe(lydiaId);

    // A non-admin can't take it down again either.
    expect((await d.setTestimonyStatus(people.ruth, lydiaId, "hidden")).ok).toBe(false);
    expect((await stored("Lydia")).status).toBe("published");

    // Its author can change it, and then it is read again before it shows.
    expect(await d.editTestimony(people.lydia, lydiaId, story("Lydia", { country: "Greece" }))).toEqual({ ok: true });
    expect(await stored("Lydia")).toMatchObject({ status: "pending", country: "Greece", published_at: null });
    expect((await d.listPublishedTestimonies(null, 60)).some((t) => t.id === lydiaId)).toBe(false);
    expect(await d.setTestimonyStatus(people.admin, lydiaId, "published")).toEqual({ ok: true });

    expect(await d.setTestimonyStatus(people.admin, lydiaId, "hidden")).toEqual({ ok: true });
    row = await stored("Lydia");
    expect(row.status).toBe("hidden");
    expect(row.published_at).toBeNull();
    expect((await d.listPublishedTestimonies(null, 60)).some((t) => t.id === lydiaId)).toBe(false);

    // Hidden, it stays hidden whatever its author changes.
    await d.editTestimony(people.lydia, lydiaId, story("Lydia", { country: "Greece", verse: "Acts 16:15" }));
    expect((await stored("Lydia")).status).toBe("hidden");

    expect(await d.setTestimonyStatus(people.admin, lydiaId, "pending")).toEqual({ ok: true });
    expect((await stored("Lydia")).status).toBe("pending");
  });

  it("rejects malformed ids and statuses before they reach SQL", async () => {
    const lydiaId = (await stored("Lydia")).id as string;
    expect((await d.setTestimonyStatus(people.admin, "not-a-uuid", "published")).ok).toBe(false);
    expect((await d.setTestimonyStatus(people.admin, { id: lydiaId }, "published")).ok).toBe(false);
    expect((await d.setTestimonyStatus(people.admin, lydiaId, "deleted")).ok).toBe(false);
    expect((await d.setTestimonyStatus(people.admin, lydiaId, "published'; --")).ok).toBe(false);
    expect((await stored("Lydia")).status).toBe("pending");
  });

  it("ignores server-controlled fields a caller tries to set when submitting", async () => {
    const forgedId = "11111111-1111-4111-8111-111111111111";
    const res = await d.submitTestimony(
      people.boaz,
      story("Forger", {
        id: forgedId,
        status: "published",
        published_at: "2020-01-01T00:00:00Z",
        created_at: "2000-01-01T00:00:00Z",
        user_id: people.ruth.id,
        device_id: "forged-device",
      })
    );
    expect(res).toEqual({ ok: true });
    const row = await stored("Forger");
    expect(row.id).not.toBe(forgedId);
    expect(row.status).toBe("pending");
    expect(row.published_at).toBeNull();
    expect(row.user_id).toBe(people.boaz.id);
    expect(row.device_id).toBeNull();
    expect(new Date(row.created_at).getFullYear()).toBeGreaterThan(2000);
    expect((await d.listPublishedTestimonies(null, 60)).some((t) => t.first_name === "Forger")).toBe(false);
    await ownerQuery(url, "delete from public.testimonies where first_name = 'Forger'");
  });

  it("shows an admin only published testimonies on the wall, without private columns", async () => {
    // Admins can read every row, so the wall's own status filter is what keeps
    // pending and hidden stories off it.
    const wall = await d.listPublishedTestimonies(people.admin, 60);
    expect(wall.map((t) => t.first_name).sort()).toEqual(["Newer", "Older", "Unstamped"]);
    for (const t of wall) for (const col of PRIVATE_COLUMNS) expect(t).not.toHaveProperty(col);
  });

  it("answers with a safe message, not the database's own, when Postgres rejects a submission", async () => {
    // Five emoji are ten UTF-16 units, enough for the length check in
    // JavaScript, but only five characters for the check constraint in 0006.
    const res = await d.submitTestimony(people.boaz, story("Emoji", { before: "🙏".repeat(5) }));
    expect(res).toEqual({
      ok: false,
      error: "We couldn't save your testimony. Please try again, or send it by email instead.",
    });
    expect(await ownerQuery(url, "select 1 from public.testimonies where first_name = 'Emoji'")).toEqual([]);
  });

  it("works the same through the browser library and its server actions", async () => {
    const lib = await import("@/lib/testimonies-cloud");
    expect(lib.isTestimonyCloudConfigured()).toBe(true);
    expect(lib.displayName({ first_name: "Mary Anne", initials_only: true })).toBe("M. A.");
    expect(lib.displayName({ first_name: "Mary Anne", initials_only: false })).toBe("Mary Anne");

    session.actor = null;
    // The browser checks the limits itself before sending anything.
    expect(lib.validateTestimony({ ...story("Priscilla"), verse: "v".repeat(65) })).toEqual({
      ok: false,
      error: "Verse max 64 characters.",
    });
    expect(await lib.submitTestimony({ ...story("Priscilla"), before: "too short" })).toEqual({
      ok: false,
      error: "Before: at least 10 characters.",
    });
    expect((await lib.submitTestimony({ ...story("Priscilla"), city: "Corinth", country: "Greece" })).ok).toBe(false);
    session.actor = people.ruth;
    expect(await lib.submitTestimony({ ...story("Priscilla"), city: "Corinth", country: "Greece" })).toEqual({ ok: true });
    expect(await stored("Priscilla")).toMatchObject({ city: "Corinth", country: "Greece" });
    expect((await lib.listMyTestimonies()).map((t) => t.city)).toEqual(["Corinth"]);
    session.actor = null;
    expect(await lib.checkIsAdmin()).toBe(false);
    expect(await lib.listTestimoniesByStatus("pending")).toEqual([]);
    const wall = await lib.listPublishedTestimonies();
    expect(wall.length).toBeGreaterThan(0);
    for (const t of wall) for (const col of PRIVATE_COLUMNS) expect(t).not.toHaveProperty(col);

    session.actor = people.boaz;
    expect(await lib.checkIsAdmin()).toBe(false);
    expect(await lib.listTestimoniesByStatus("published")).toEqual([]);

    session.actor = people.admin;
    expect(await lib.checkIsAdmin()).toBe(true);
    const priscilla = (await lib.listTestimoniesByStatus("pending")).find((t) => t.first_name === "Priscilla")!;
    expect(priscilla.status).toBe("pending");
    expect(await lib.setTestimonyStatus(priscilla.id, "published")).toEqual({ ok: true });
    expect((await lib.listPublishedTestimonies(60))[0].id).toBe(priscilla.id);

    // If the request itself fails, the library falls back instead of throwing.
    session.fail = true;
    try {
      expect(await lib.listPublishedTestimonies()).toEqual([]);
      expect(await lib.checkIsAdmin()).toBe(false);
      expect(await lib.listTestimoniesByStatus("pending")).toEqual([]);
      expect(await lib.submitTestimony(story("Apollos"))).toEqual({
        ok: false,
        error: "We couldn't reach the server. Please try again in a moment.",
      });
      expect((await lib.setTestimonyStatus(priscilla.id, "hidden")).ok).toBe(false);
    } finally {
      session.fail = false;
      session.actor = null;
    }
    expect((await stored("Priscilla")).status).toBe("published");
  });

  it("limits how many stories one account can send in a day", async () => {
    for (let i = 0; i < 3; i++) expect((await d.submitTestimony(people.boaz, story(`Boaz ${i}`))).ok).toBe(true);
    const fourth = await d.submitTestimony(people.boaz, story("Boaz 4"));
    expect(fourth.ok).toBe(false);
    expect(fourth.error).toMatch(/today/);
  });

  it("returns empty results instead of throwing when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const lydiaId = "00000000-0000-4000-8000-000000000000";
      expect(await d.listPublishedTestimonies(null, 60)).toEqual([]);
      expect(await d.checkIsAdmin(people.admin)).toBe(false);
      expect(await d.listTestimoniesByStatus(people.admin, "pending", 100)).toEqual([]);
      expect(await d.setTestimonyStatus(people.admin, lydiaId, "published")).toEqual({
        ok: false,
        error: "Cloud features aren't switched on yet.",
      });
      const res = await d.submitTestimony(null, story("Offline"));
      expect(res.ok).toBe(false);
      expect(res.error).toMatch(/can't save testimonies yet/);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });
});
