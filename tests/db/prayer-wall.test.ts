import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

type Data = typeof import("@/lib/server/data/prayer-wall");

describe.skipIf(!hasTestDb)("Prayer Wall on Postgres", () => {
  let url = "";
  let d: Data;
  let people: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("prayer_wall");
    people = await makeActors(url, ["ruth@example.test", "boaz@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/prayer-wall");
  }, 120_000);

  afterAll(closePools);

  it("lets a signed-in person post, and shows the post on the public feed without their user id", async () => {
    const res = await d.submitRequest(people.ruth, { body: "Please pray for my mother's surgery.", alias: "Ruth", language: "en" });
    expect(res.ok).toBe(true);
    expect(res.request?.user_id).toBe(people.ruth.id);

    const feed = await d.listRequests(null, {});
    expect(feed).toHaveLength(1);
    expect(feed[0].body).toContain("surgery");
    expect(feed[0]).not.toHaveProperty("user_id");
    expect(typeof feed[0].created_at).toBe("string");
    expect(feed[0].created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("refuses posts from visitors and posts that are too short", async () => {
    expect((await d.submitRequest(null, { body: "Pray for me please" })).ok).toBe(false);
    expect((await d.submitRequest(people.ruth, { body: "hi" })).ok).toBe(false);
  });

  it("stores anonymous posts without a user id", async () => {
    const res = await d.submitRequest(people.boaz, { body: "An unspoken request.", anonymous: true });
    expect(res.ok).toBe(true);
    const rows = await ownerQuery(url, "select user_id from public.prayer_requests where id = $1", [res.request!.id]);
    expect(rows[0].user_id).toBeNull();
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
    expect(typeof mine[0].prayedAt).toBe("string");
  });

  it("lets only the poster delete or mark answered", async () => {
    const [req] = await d.listMyRequests(people.ruth);
    await d.markAnswered(people.boaz, req.id);
    await d.deleteRequest(people.boaz, req.id);
    let rows = await ownerQuery(url, "select status from public.prayer_requests where id = $1", [req.id]);
    expect(rows[0].status).toBe("open");

    expect((await d.markAnswered(people.ruth, req.id)).ok).toBe(true);
    rows = await ownerQuery(url, "select status from public.prayer_requests where id = $1", [req.id]);
    expect(rows[0].status).toBe("answered");
  });

  it("hides a request after three distinct flags and keeps it from the feed", async () => {
    const res = await d.submitRequest(people.ruth, { body: "Something that people will flag." });
    const id = res.request!.id;
    for (const who of [people.ruth, people.boaz, people.admin]) {
      expect((await d.flagRequest(who, id, "spam")).ok).toBe(true);
    }
    const rows = await ownerQuery(url, "select status, flagged_count from public.prayer_requests where id = $1", [id]);
    expect(rows[0].flagged_count).toBe(3);
    expect(rows[0].status).toBe("hidden");
    expect((await d.listRequests(null, {})).some((r) => r.id === id)).toBe(false);
  });

  it("gives the admin queue only to admins", async () => {
    expect(await d.adminListPrayerRequests(people.ruth, "all", 50)).toEqual([]);
    const all = await d.adminListPrayerRequests(people.admin, "all", 50);
    expect(all.length).toBeGreaterThanOrEqual(3);
    const hidden = all.find((r) => r.status === "hidden")!;
    const reasons = await d.adminListFlagReasons(people.admin, hidden.id);
    expect(reasons).toHaveLength(3);
    expect(await d.adminListFlagReasons(people.boaz, hidden.id)).toEqual([]);
    expect((await d.adminSetRequestStatus(people.admin, hidden.id, "open")).ok).toBe(true);
  });

  it("rejects malformed ids before they reach SQL", async () => {
    expect((await d.prayFor(people.ruth, "not-a-uuid")).ok).toBe(false);
    expect((await d.deleteRequest(people.ruth, { id: 1 })).ok).toBe(false);
  });
});
