import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

type Data = typeof import("@/lib/server/data/prayer-wall");

describe.skipIf(!hasTestDb)("Prayer Wall on Postgres", () => {
  let url = "";
  let d: Data;
  let db: typeof import("@/lib/server/db");
  let people: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("prayer_wall");
    people = await makeActors(url, [
      "ruth@example.test",
      "boaz@example.test",
      "orpah@example.test",
      "naomi@example.test",
      "admin@example.test",
    ]);
    d = await import("@/lib/server/data/prayer-wall");
    db = await import("@/lib/server/db");
  }, 120_000);

  afterAll(closePools);

  // The limit of five requests a day has its own test below.
  beforeEach(() => ownerQuery(url, "delete from public.daily_use"));

  const row = async (id: string) => (await ownerQuery(url, "select * from public.prayer_requests where id = $1", [id]))[0];
  const post = async (who: keyof typeof people, body: string, extra: Record<string, unknown> = {}) => {
    const r = await d.submitRequest(people[who], { body, ...extra });
    expect(r.error).toBeUndefined();
    return r.request!;
  };
  const show = (id: string) => d.adminSetRequestStatus(people.admin, id, "open");

  it("keeps a new request waiting until a moderator has read it", async () => {
    const r = await post("ruth", "Please pray for my mother's surgery.", { alias: "Ruth", language: "en" });
    expect(r).toMatchObject({ review: "waiting", anonymous: false, alias: "Ruth" });
    expect(await d.listRequests(null, {})).toEqual([]);
    expect(await d.listRequests(people.boaz, {})).toEqual([]);
    expect((await d.listMyRequests(people.ruth)).map((x) => x.id)).toEqual([r.id]);
    expect((await d.prayFor(people.boaz, r.id)).count ?? 0).toBe(0);

    expect(await show(r.id)).toEqual({ ok: true });
    for (const who of [null, people.boaz]) {
      const feed = await d.listRequests(who, {});
      expect(feed).toHaveLength(1);
      expect(feed[0].body).toContain("surgery");
      expect(Object.keys(feed[0]).sort()).toEqual(
        ["alias", "body", "created_at", "id", "language", "prayer_count", "status", "updated_at"].sort()
      );
      expect(feed[0].created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    }
  });

  it("refuses posts from visitors, from people who haven't said they are 16, and posts that are too short", async () => {
    expect((await d.submitRequest(null, { body: "Pray for me please" })).ok).toBe(false);
    expect((await d.submitRequest(people.ruth, { body: "hi" })).ok).toBe(false);
    await expect(
      db.asUser(null, (q) => q("insert into public.prayer_requests (body) values ('Straight into the table')"))
    ).rejects.toThrow(/permission denied/);

    await ownerQuery(url, "delete from identity.age_confirmation where user_id = $1", [people.orpah.id]);
    const young = await d.submitRequest(people.orpah, { body: "Please pray for my exams." });
    expect(young).toMatchObject({ ok: false });
    expect(young.error).toMatch(/16/);
    await ownerQuery(url, "insert into identity.age_confirmation (user_id) values ($1)", [people.orpah.id]);
  });

  it("lets the author of a nameless request find, change and delete it, and lets nobody learn whose it is", async () => {
    const r = await post("boaz", "An unspoken request.", { anonymous: true, alias: "Boaz" });
    expect(r).toMatchObject({ anonymous: true, alias: null });
    expect((await row(r.id)).user_id).toBe(people.boaz.id);
    expect((await row(r.id)).alias).toBeNull();
    await show(r.id);
    expect((await d.listMyRequests(people.boaz)).map((x) => x.id)).toEqual([r.id]);

    // Everything anyone else can be sent about it.
    const safety = await import("@/lib/server/data/safety");
    const sent = JSON.stringify([
      await d.listRequests(null, {}),
      await d.listRequests(people.ruth, {}),
      await d.listRequests(people.admin, {}),
      await d.listMyRequests(people.ruth),
      await d.adminListPrayerRequests(people.admin, "all", 100),
      await safety.moderationQueue(people.admin, "all", "all", 100),
      await safety.moderationLog(people.admin, 100),
    ]);
    expect(sent).toContain("An unspoken request.");
    expect(sent).not.toContain(people.boaz.id);
    expect(sent).not.toMatch(/boaz/i);
    // Nor by asking the table, whoever they are.
    for (const who of [null, people.ruth, people.admin]) {
      await expect(db.asUser(who, (q) => q("select user_id from public.prayer_requests"))).rejects.toThrow(/permission denied/);
      await expect(
        db.asUser(who, (q) => q("select id from public.prayer_requests where user_id = $1", [people.boaz.id]))
      ).rejects.toThrow(/permission denied/);
    }

    // Changing it to a name and back, and deleting it, are the author's alone.
    expect((await d.editRequest(people.ruth, r.id, { body: "Not mine to change." })).ok).toBe(false);
    expect((await d.deleteRequest(people.ruth, r.id)).ok).toBe(false);
    expect((await d.editRequest(null, r.id, { body: "Not mine to change." })).ok).toBe(false);
    const edited = await d.editRequest(people.boaz, r.id, { body: "An unspoken request, now with a word.", anonymous: true });
    expect(edited.request?.edited_at).toMatch(/^\d{4}/);
    expect((await d.deleteRequest(people.boaz, r.id)).ok).toBe(true);
    expect(await row(r.id)).toBeUndefined();
  });

  it("ignores whatever else a caller sends with a request", async () => {
    await expect(
      db.asUser(people.ruth, (q) =>
        q("insert into public.prayer_requests (body, user_id) values ('Under another name', $1)", [people.boaz.id])
      )
    ).rejects.toThrow(/permission denied/);
    await expect(
      db.asUser(people.ruth, (q) => q("insert into public.prayer_requests (body, review) values ('Straight to the wall', 'shown')"))
    ).rejects.toThrow(/permission denied/);
    const [mine] = await d.listMyRequests(people.ruth);
    await expect(
      db.asUser(people.ruth, (q) => q("update public.prayer_requests set prayer_count = 999 where id = $1", [mine.id]))
    ).rejects.toThrow(/permission denied/);
  });

  it("counts each intercessor once", async () => {
    const [req] = await d.listMyRequests(people.ruth);
    expect((await d.prayFor(people.boaz, req.id)).count).toBe(1);
    expect((await d.prayFor(people.boaz, req.id)).count).toBe(1);
    expect((await d.prayFor(people.admin, req.id)).count).toBe(2);
    expect(await d.listPrayedIds(people.boaz)).toEqual([req.id]);
    const mine = await d.listMyIntercessions(people.boaz);
    expect(mine).toHaveLength(1);
    expect(mine[0].request.id).toBe(req.id);
    expect(mine[0].request).not.toHaveProperty("user_id");
    expect(typeof mine[0].prayedAt).toBe("string");
  });

  it("lets only the poster mark a request answered, and open it again", async () => {
    const [req] = await d.listMyRequests(people.ruth);
    expect((await d.markAnswered(people.boaz, req.id)).ok).toBe(false);
    expect((await row(req.id)).status).toBe("open");
    expect((await d.markAnswered(people.ruth, req.id)).ok).toBe(true);
    expect(await row(req.id)).toMatchObject({ status: "answered", review: "shown" });
    expect((await d.markAnswered(people.ruth, req.id, false)).ok).toBe(true);
    expect((await row(req.id)).status).toBe("open");
  });

  it("shows a person's clear requests at once after three have been approved, and holds back the rest", async () => {
    for (let i = 0; i < 2; i++) await show((await post("ruth", `Please pray for my work, week ${i + 1}.`)).id);
    const clear = await post("ruth", "Thank God with me, the surgery went well.");
    expect(clear.review).toBe("shown");
    expect((await d.listRequests(null, {})).map((x) => x.id)).toContain(clear.id);

    for (const body of [
      "Call me on +233 24 412 3456 and we can pray.",
      "Write to ruth@example.test please, I am alone.",
      "Read my story at www.example.com and pray.",
      "Please send money for the hospital by MoMo.",
      "I don't want to live anymore. Please pray.",
      "My husband beats me and I am afraid.",
    ]) {
      await ownerQuery(url, "delete from public.daily_use");
      const r = await post("ruth", body);
      expect([body, r.review]).toEqual([body, "waiting"]);
      expect((await row(r.id)).review_reasons.length).toBeGreaterThan(0);
    }
    // The other person hasn't had three approved.
    expect((await post("naomi", "Please pray for my son.")).review).toBe("waiting");
  });

  it("checks an edited request again before it shows", async () => {
    const r = await post("ruth", "Please pray for a safe journey.");
    expect(r.review).toBe("shown");
    const changed = await d.editRequest(people.ruth, r.id, { body: "Please pray, and call 0244 123 4567 to help." });
    expect(changed.request?.review).toBe("waiting");
    expect((await d.listRequests(null, {})).some((x) => x.id === r.id)).toBe(false);
  });

  it("hides a request after three people report it, and nothing its author does brings it back", async () => {
    const r = await post("ruth", "Something that people will report.");
    expect(r.review).toBe("shown");
    // The author can't report it, and one person counts once.
    expect((await d.flagRequest(people.ruth, r.id, "spam")).ok).toBe(false);
    for (const who of [people.orpah, people.orpah, people.naomi]) expect((await d.flagRequest(who, r.id, "spam")).ok).toBe(true);
    expect(await row(r.id)).toMatchObject({ review: "shown", flagged_count: 2 });
    expect((await d.flagRequest(people.boaz, r.id, "spam")).ok).toBe(true);
    expect(await row(r.id)).toMatchObject({ review: "hidden", flagged_count: 3 });
    expect((await d.listRequests(null, {})).some((x) => x.id === r.id)).toBe(false);

    expect((await d.markAnswered(people.ruth, r.id)).ok).toBe(true);
    expect((await d.editRequest(people.ruth, r.id, { body: "Perfectly ordinary words now." })).ok).toBe(true);
    expect((await d.markAnswered(people.ruth, r.id, false)).ok).toBe(true);
    expect((await row(r.id)).review).toBe("hidden");
    for (const status of ["open", "answered"]) {
      expect((await d.listRequests(null, { status })).some((x) => x.id === r.id)).toBe(false);
    }
    expect((await d.listMyRequests(people.ruth)).find((x) => x.id === r.id)?.review).toBe("hidden");

    // A moderator can. The same three people can't take it down again.
    expect((await show(r.id)).ok).toBe(true);
    for (const who of [people.orpah, people.naomi, people.boaz]) await d.flagRequest(who, r.id, "again");
    expect((await row(r.id)).review).toBe("shown");
  });

  it("gives the moderators' list only to moderators", async () => {
    expect(await d.adminListPrayerRequests(people.ruth, "all", 50)).toEqual([]);
    expect(await d.adminListPrayerRequests(null, "all", 50)).toEqual([]);
    const all = await d.adminListPrayerRequests(people.admin, "all", 50);
    expect(all.length).toBeGreaterThanOrEqual(3);
    for (const r of all) expect(r).not.toHaveProperty("user_id");
    for (const who of [null, people.ruth, people.boaz]) {
      expect((await d.adminSetRequestStatus(who, all[0].id, "hidden")).ok).toBe(false);
      expect((await d.adminDeleteRequest(who, all[0].id)).ok).toBe(false);
      expect(await d.adminListFlagReasons(who, all[0].id)).toEqual([]);
    }
    expect((await d.adminDeleteRequest(people.admin, all[0].id)).ok).toBe(true);
  });

  it("limits how many requests one account can post in a day", async () => {
    for (let i = 0; i < 5; i++) await post("naomi", `Please pray for my family, ${i}.`);
    const sixth = await d.submitRequest(people.naomi, { body: "Please pray for my family once more." });
    expect(sixth.ok).toBe(false);
    expect(sixth.error).toMatch(/today/);
  });

  it("deletes what an account posted when the account goes", async () => {
    const r = await post("orpah", "Please pray for my move.", { anonymous: true });
    await ownerQuery(url, 'delete from identity."user" where id = $1', [people.orpah.id]);
    expect(await row(r.id)).toBeUndefined();
  });

  it("rejects malformed ids before they reach SQL", async () => {
    expect((await d.prayFor(people.ruth, "not-a-uuid")).ok).toBe(false);
    expect((await d.deleteRequest(people.ruth, { id: 1 })).ok).toBe(false);
    expect((await d.editRequest(people.ruth, "x' or 1=1 --", { body: "Hello there" })).ok).toBe(false);
  });
});
