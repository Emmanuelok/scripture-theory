import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

type Data = typeof import("@/lib/server/data/first-batch");

describe.skipIf(!hasTestDb)("Invitations, feedback and the admin overview", () => {
  let url = "";
  let d: Data;
  let people: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("first_batch");
    people = await makeActors(url, ["lydia@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/first-batch");
  }, 120_000);

  afterAll(closePools);

  it("lets a visitor ask for an invitation once, without reading the list", async () => {
    expect((await d.requestInvite(null, "Seeker@Example.test", "A friend told me")).ok).toBe(true);
    expect((await d.requestInvite(null, "seeker@example.test", "again")).ok).toBe(true);
    expect((await d.requestInvite(null, "not an email", "")).ok).toBe(false);
    const rows = await ownerQuery(url, "select email, note from public.beta_requests");
    expect(rows).toEqual([{ email: "seeker@example.test", note: "A friend told me" }]);
    expect(await d.listInviteRequests(people.lydia)).toEqual([]);
  });

  it("takes feedback from anyone and shows it only to admins", async () => {
    expect((await d.submitFeedback(null, { kind: "idea", body: "Add a dark mode please", page: "/today" })).ok).toBe(true);
    expect((await d.submitFeedback(people.lydia, { kind: "problem", body: "The audio stops", contact: "lydia@example.test" })).ok).toBe(true);
    expect((await d.submitFeedback(null, { body: "x" })).ok).toBe(false);
    expect((await d.submitFeedback(null, { body: "fine", contact: "nope" })).ok).toBe(false);

    expect(await d.listFeedback(people.lydia, "all", 50)).toEqual([]);
    const all = await d.listFeedback(people.admin, "all", 50);
    expect(all).toHaveLength(2);
    expect(all.find((f) => f.kind === "problem")?.from_member).toBe(true);
    expect(all.find((f) => f.kind === "idea")?.from_member).toBe(false);
    expect(all[0]).not.toHaveProperty("user_id");

    const id = all[0].id;
    await d.setFeedbackStatus(people.lydia, id, "done");
    expect((await ownerQuery(url, "select status from public.feedback where id = $1", [id]))[0].status).toBe("new");
    expect((await d.setFeedbackStatus(people.admin, id, "done")).ok).toBe(true);
    expect(await d.listFeedback(people.admin, "done", 50)).toHaveLength(1);
    expect((await d.deleteFeedback(people.admin, id)).ok).toBe(true);
    expect(await d.listFeedback(people.admin, "all", 50)).toHaveLength(1);
  });

  it("lets only admins manage invitations, and clears a matching request", async () => {
    const denied = await d.addInvites(people.lydia, "friend@example.test", null, false);
    expect(denied.ok).toBe(false);
    expect(await ownerQuery(url, "select * from public.beta_invites")).toHaveLength(0);

    const res = await d.addInvites(people.admin, "Seeker@example.test, friend@example.test bad-address", "first batch", false);
    expect(res.ok).toBe(true);
    expect(res.added).toBe(2);
    expect(res.skipped).toEqual(["bad-address"]);
    expect(await d.listInviteRequests(people.admin)).toEqual([]);

    const again = await d.addInvites(people.admin, ["friend@example.test"], null, false);
    expect(again.added).toBe(0);

    const invites = await d.listInvites(people.admin);
    expect(invites.map((i) => i.email).sort()).toEqual(["friend@example.test", "seeker@example.test"]);
    expect(await d.listInvites(people.lydia)).toEqual([]);

    expect((await d.removeInvite(people.admin, "friend@example.test")).ok).toBe(true);
    expect(await d.listInvites(people.admin)).toHaveLength(1);
  });

  it("gives counts only, and only to admins", async () => {
    expect(await d.isAdmin(people.lydia)).toBe(false);
    expect(await d.isAdmin(people.admin)).toBe(true);
    expect(await d.adminOverview(people.lydia)).toBeNull();
    expect(await d.adminOverview(null)).toBeNull();
    const o = await d.adminOverview(people.admin);
    expect(o?.people.total).toBe(2);
    expect(o?.people.joinedThisWeek).toBe(2);
    expect(o?.invites.pending).toBe(1);
    expect(o?.feedback.total).toBe(1);
    expect(typeof o?.prayer.open).toBe("number");
  });
});
