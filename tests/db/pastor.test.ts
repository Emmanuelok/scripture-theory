import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

type Data = typeof import("@/lib/server/data/pastor");

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

const lagosChurch = {
  church_name: "Grace Chapel",
  city: "Lagos",
  country: "Nigeria",
  tradition: "Baptist",
  osm_id: null,
  service_times: "Sundays 9am",
  contact_email: "office@grace.example.test",
  pastor_name: "Pete",
  pastor_role: "Senior pastor",
  notes: null,
};

describe.skipIf(!hasTestDb)("Pastor tools on Postgres", () => {
  let url = "";
  let d: Data;
  let people: Awaited<ReturnType<typeof makeActors>>;
  let peteClaimId = "";
  let paulClaimId = "";
  let cityRequestId = "";
  let anonRequestId = "";
  let targetedRequestId = "";

  beforeAll(async () => {
    url = await freshDatabase("pastor");
    people = await makeActors(url, [
      "pete@example.test", // pastor in Lagos
      "paul@example.test", // pastor in Accra
      "dora@example.test", // disciple
      "sam@example.test", // signed in, no role here
      "admin@example.test",
    ]);
    d = await import("@/lib/server/data/pastor");
  }, 120_000);

  afterAll(closePools);

  /** Start the day again, so the limit of five requests a day doesn't get in the way. */
  const newDay = () => ownerQuery(url, "delete from public.daily_use");

  // ── Church claims ───────────────────────────────────────────

  it("lets a signed-in pastor claim a church, unverified and tied to them", async () => {
    // A forged `verified` is ignored: only a reviewer should set it.
    const res = await d.createClaim(people.pete, { ...lagosChurch, verified: true });
    expect(res.ok).toBe(true);
    expect(res.claim?.user_id).toBe(people.pete.id);
    expect(res.claim?.verified).toBe(false);
    expect(res.claim?.church_name).toBe("Grace Chapel");
    expect(res.claim?.created_at).toMatch(ISO);
    peteClaimId = res.claim!.id;

    const accra = await d.createClaim(people.paul, {
      ...lagosChurch,
      church_name: "  Hope Fellowship  ",
      city: "Accra",
      country: "Ghana",
    });
    expect(accra.ok).toBe(true);
    expect(accra.claim?.church_name).toBe("Hope Fellowship");
    paulClaimId = accra.claim!.id;
  });

  it("refuses claims from visitors and claims missing a name, city or country", async () => {
    expect(await d.createClaim(null, lagosChurch)).toEqual({ ok: false, error: "Sign in first." });
    const res = await d.createClaim(people.sam, { ...lagosChurch, city: "   " });
    expect(res).toEqual({ ok: false, error: "Church name, city, and country are required." });
    expect((await d.createClaim(people.sam, "not an object")).ok).toBe(false);
    const rows = await ownerQuery(url, "select count(*)::int as n from public.church_claims where user_id = $1", [
      people.sam.id,
    ]);
    expect(rows[0].n).toBe(0);
  });

  it("shows each pastor only their own claims", async () => {
    const mine = await d.listMyClaims(people.pete);
    expect(mine.map((c) => c.id)).toEqual([peteClaimId]);
    expect(mine[0].contact_email).toBe("office@grace.example.test");
    expect((await d.listMyClaims(people.paul)).map((c) => c.id)).toEqual([paulClaimId]);
    expect(await d.listMyClaims(people.sam)).toEqual([]);
    expect(await d.listMyClaims(people.admin)).toEqual([]);
    expect(await d.listMyClaims(null)).toEqual([]);
  });

  it("lets only the owner edit a claim, and never the verified flag", async () => {
    // Someone else's edit matches no rows, and they are told so.
    expect((await d.updateClaim(people.paul, peteClaimId, { church_name: "Taken" })).ok).toBe(false);
    expect((await d.updateClaim(null, peteClaimId, { church_name: "Taken" })).ok).toBe(false);
    let rows = await ownerQuery(url, "select church_name, verified from public.church_claims where id = $1", [peteClaimId]);
    expect(rows[0].church_name).toBe("Grace Chapel");

    const res = await d.updateClaim(people.pete, peteClaimId, {
      service_times: "Sundays 10am",
      notes: "",
      verified: true,
      user_id: people.paul.id,
      "church_name = 'x', verified": true,
    });
    expect(res.ok).toBe(true);
    rows = await ownerQuery(
      url,
      "select church_name, service_times, notes, verified, user_id from public.church_claims where id = $1",
      [peteClaimId]
    );
    expect(rows[0]).toEqual({
      church_name: "Grace Chapel",
      service_times: "Sundays 10am",
      notes: null,
      verified: false,
      user_id: people.pete.id,
    });

    expect(await d.updateClaim(people.pete, peteClaimId, { city: "" })).toEqual({
      ok: false,
      error: "Church name, city, and country are required.",
    });
    expect((await d.updateClaim(people.pete, "not-a-uuid", { city: "Abuja" })).ok).toBe(false);
  });

  // ── Verification ────────────────────────────────────────────

  it("gives a claimant nothing until an administrator verifies them", async () => {
    const secret = await d.submitIntroRequest(people.sam, { alias: "Sam", contact: "0244 000 111", stage: 2, target_city: "Lagos", target_country: "Nigeria" });
    const aimed = await d.submitIntroRequest(people.sam, { alias: "Sam", stage: 2, target_claim_id: peteClaimId });
    expect(secret.ok && aimed.ok).toBe(true);
    const db = await import("@/lib/server/db");
    expect(await d.listIncomingIntroRequests(people.pete)).toEqual([]);
    // Not through the app's own queries, and not by asking the tables directly.
    expect(await db.asUser(people.pete, (q) => q("select * from public.intro_requests"))).toEqual([]);
    expect(await db.asUser(people.pete, (q) => q("select * from public.intro_request_events"))).toEqual([]);
    expect((await d.updateIntroStatus(people.pete, secret.request!.id, "accepted")).ok).toBe(false);
    await d.withdrawIntroRequest(people.sam, secret.request!.id);
    await d.withdrawIntroRequest(people.sam, aimed.request!.id);
    expect(await d.listMyIntroRequests(people.sam)).toEqual([]);
  });

  it("shows evidence and the queue only to administrators and the claimant", async () => {
    await d.updateClaim(people.pete, peteClaimId, { evidence: "Call the church office, the number is on the sign." });
    expect((await d.listMyClaims(people.pete))[0].evidence).toContain("on the sign");
    const db = await import("@/lib/server/db");
    for (const who of [null, people.paul, people.sam, people.dora]) {
      expect(await d.adminListClaims(who, "all")).toEqual([]);
      const seen = await db.asUser(who, (q) => q<{ evidence: string }>("select evidence from public.church_claims").catch(() => []));
      expect(JSON.stringify(seen)).not.toContain("on the sign");
    }
    const queue = await d.adminListClaims(people.admin, "pending");
    expect(queue.find((c) => c.id === peteClaimId)?.evidence).toContain("on the sign");
  });

  it("lets only an administrator verify, refuse with a reason or withdraw", async () => {
    const db = await import("@/lib/server/db");
    for (const who of [null, people.pete, people.paul, people.dora]) {
      expect((await d.adminReviewClaim(who, peteClaimId, "verified")).ok).toBe(false);
    }
    // Nor by writing the column.
    await expect(
      db.asUser(people.pete, (q) => q("update public.church_claims set verified = true where id = $1", [peteClaimId]))
    ).rejects.toThrow(/permission denied/);
    await expect(
      db.asUser(people.pete, (q) => q("update public.church_claims set status = 'verified' where id = $1", [peteClaimId]))
    ).rejects.toThrow(/permission denied/);

    expect((await d.adminReviewClaim(people.admin, peteClaimId, "refused", "  ")).ok).toBe(false);
    expect(await d.adminReviewClaim(people.admin, peteClaimId, "refused", "Nobody answered at the office.")).toEqual({ ok: true });
    let [mine] = await d.listMyClaims(people.pete);
    expect(mine).toMatchObject({ status: "refused", verified: false, review_reason: "Nobody answered at the office." });

    // Better evidence puts a refused claim back in the queue.
    await d.updateClaim(people.pete, peteClaimId, { evidence: "Try the elder, his number is on the church's page." });
    [mine] = await d.listMyClaims(people.pete);
    expect(mine.status).toBe("pending");

    expect(await d.adminReviewClaim(people.admin, peteClaimId, "verified")).toEqual({ ok: true });
    expect(await d.adminReviewClaim(people.admin, paulClaimId, "verified")).toEqual({ ok: true });
    [mine] = await d.listMyClaims(people.pete);
    expect(mine).toMatchObject({ status: "verified", verified: true });
  });

  // ── Intro requests ──────────────────────────────────────────

  it("routes a disciple's city request to the pastors of that city, and to nobody else", async () => {
    const res = await d.submitIntroRequest(people.dora, {
      alias: "Dora",
      contact: "dora@example.test",
      stage: 3,
      note: "I'd like to talk about baptism.",
      target_city: "lagos", // matched without regard to case
      target_country: "Nigeria",
    });
    expect(res.ok).toBe(true);
    expect(res.request).toMatchObject({
      disciple_user_id: people.dora.id,
      contact: "dora@example.test",
      stage: 3,
      status: "pending",
      pastor_user_id: null,
      target_claim_id: null,
    });
    expect(res.request?.created_at).toMatch(ISO);
    cityRequestId = res.request!.id;

    expect((await d.listMyIntroRequests(people.dora)).map((r) => r.id)).toEqual([cityRequestId]);
    const incoming = await d.listIncomingIntroRequests(people.pete);
    expect(incoming.map((r) => r.id)).toEqual([cityRequestId]);
    expect(incoming[0].contact).toBe("dora@example.test");

    expect(await d.listIncomingIntroRequests(people.paul)).toEqual([]);
    expect(await d.listIncomingIntroRequests(people.sam)).toEqual([]);
    expect(await d.listIncomingIntroRequests(people.admin)).toEqual([]);
    expect(await d.listIncomingIntroRequests(null)).toEqual([]);
    expect(await d.listMyIntroRequests(null)).toEqual([]);
  });

  it("records who created a request in its audit trail, visible only to those who can see the request", async () => {
    const events = await d.listEventsForRequest(people.dora, cityRequestId);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ request_id: cityRequestId, by_user_id: people.dora.id, status: "pending", note: "Created" });
    expect(events[0].at).toMatch(ISO);
    expect(await d.listEventsForRequest(people.pete, cityRequestId)).toHaveLength(1);
    expect(await d.listEventsForRequest(people.paul, cityRequestId)).toEqual([]);
    expect(await d.listEventsForRequest(people.sam, cityRequestId)).toEqual([]);
    expect(await d.listEventsForRequest(null, cityRequestId)).toEqual([]);
    expect(await d.listEventsForRequest(people.dora, "nope")).toEqual([]);
  });

  it("stores an anonymous request without the sender's id and leaves no trail back to them", async () => {
    const res = await d.submitIntroRequest(people.dora, {
      alias: "Should be dropped by the form, kept if sent",
      stage: 5,
      note: "Anonymous question.",
      target_city: "Lagos",
      anonymous: true,
    });
    expect(res.ok).toBe(true);
    expect(res.request).toMatchObject({ disciple_user_id: null, status: "pending", stage: 5, target_city: "Lagos" });
    expect(res.request?.created_at).toMatch(ISO);
    anonRequestId = res.request!.id;

    const rows = await ownerQuery(url, "select disciple_user_id, created_at from public.intro_requests where id = $1", [
      anonRequestId,
    ]);
    expect(rows[0].disciple_user_id).toBeNull();
    expect(new Date(rows[0].created_at).toISOString()).toBe(res.request!.created_at);
    const events = await ownerQuery(url, "select count(*)::int as n from public.intro_request_events where request_id = $1", [
      anonRequestId,
    ]);
    expect(events[0].n).toBe(0);

    // The sender can follow it, as the form promises. The city's pastor can
    // read it, and nothing they can read says who sent it.
    expect((await d.listMyIntroRequests(people.dora)).map((r) => r.id)).toContain(anonRequestId);
    const incoming = await d.listIncomingIntroRequests(people.pete);
    expect(incoming.map((r) => r.id)).toContain(anonRequestId);
    expect(JSON.stringify(incoming.find((r) => r.id === anonRequestId))).not.toContain(people.dora.id);
    const db = await import("@/lib/server/db");
    await expect(db.asUser(people.pete, (q) => q("select * from public.intro_request_owners"))).rejects.toThrow(/permission denied/);
    expect((await d.listIncomingIntroRequests(people.paul)).map((r) => r.id)).not.toContain(anonRequestId);
  });

  it("sends a request aimed at one church only to that church's pastor", async () => {
    const res = await d.submitIntroRequest(people.sam, {
      stage: 1,
      target_claim_id: paulClaimId,
      target_city: "Lagos",
    });
    expect(res.ok).toBe(true);
    targetedRequestId = res.request!.id;
    expect((await d.listIncomingIntroRequests(people.paul)).map((r) => r.id)).toEqual([targetedRequestId]);
    expect((await d.listIncomingIntroRequests(people.pete)).map((r) => r.id)).not.toContain(targetedRequestId);
  });

  it("refuses requests from visitors and requests with a bad stage or church", async () => {
    expect(await d.submitIntroRequest(null, { stage: 2, target_city: "Lagos" })).toEqual({
      ok: false,
      error: "Sign in first.",
    });
    expect((await d.submitIntroRequest(people.dora, { stage: 0, target_city: "Lagos" })).ok).toBe(false);
    expect((await d.submitIntroRequest(people.dora, { stage: 13, target_city: "Lagos" })).ok).toBe(false);
    expect((await d.submitIntroRequest(people.dora, { stage: "3", target_city: "Lagos" })).ok).toBe(false);
    expect((await d.submitIntroRequest(people.dora, { stage: 3, target_claim_id: "x' or 1=1 --" })).ok).toBe(false);
    // Nobody can file a request under someone else's name.
    expect((await d.submitIntroRequest(people.sam, { stage: 2, disciple_user_id: people.dora.id })).ok).toBe(true);
    const rows = await ownerQuery(
      url,
      "select count(*)::int as n from public.intro_requests where disciple_user_id = $1",
      [people.dora.id]
    );
    expect(rows[0].n).toBe(1);
  });

  it("lets only a pastor the request is routed to change its status", async () => {
    // Paul (another city), Sam and the disciple herself change nothing.
    for (const who of [people.paul, people.sam, people.dora, people.admin]) {
      expect((await d.updateIntroStatus(who, cityRequestId, "accepted")).ok).toBe(false);
    }
    let rows = await ownerQuery(url, "select status, pastor_user_id from public.intro_requests where id = $1", [
      cityRequestId,
    ]);
    expect(rows[0]).toEqual({ status: "pending", pastor_user_id: null });
    expect(await d.listEventsForRequest(people.dora, cityRequestId)).toHaveLength(1);

    expect((await d.updateIntroStatus(people.pete, cityRequestId, "accepted", "I'll call on Tuesday.")).ok).toBe(true);
    rows = await ownerQuery(url, "select status, pastor_user_id from public.intro_requests where id = $1", [
      cityRequestId,
    ]);
    expect(rows[0]).toEqual({ status: "accepted", pastor_user_id: people.pete.id });

    const events = await d.listEventsForRequest(people.dora, cityRequestId);
    expect(events.map((e) => [e.status, e.by_user_id, e.note])).toEqual([
      ["pending", people.dora.id, "Created"],
      ["accepted", people.pete.id, "I'll call on Tuesday."],
    ]);
    const mine = (await d.listMyIntroRequests(people.dora)).find((r) => r.id === cityRequestId)!;
    expect(mine.status).toBe("accepted");
    expect(mine.updated_at >= mine.created_at).toBe(true);
  });

  it("checks status changes before they reach SQL", async () => {
    expect(await d.updateIntroStatus(null, cityRequestId, "completed")).toEqual({ ok: false, error: "Sign in first." });
    expect((await d.updateIntroStatus(people.pete, cityRequestId, "hacked")).ok).toBe(false);
    expect((await d.updateIntroStatus(people.pete, "not-a-uuid", "completed")).ok).toBe(false);
    const rows = await ownerQuery(url, "select status from public.intro_requests where id = $1", [cityRequestId]);
    expect(rows[0].status).toBe("accepted");
  });

  it("lets only the owner remove a claim, and requests aimed at it fall back to their city", async () => {
    expect((await d.deleteClaim(people.pete, paulClaimId)).ok).toBe(false);
    expect((await d.deleteClaim(null, paulClaimId)).ok).toBe(false);
    let rows = await ownerQuery(url, "select count(*)::int as n from public.church_claims where id = $1", [paulClaimId]);
    expect(rows[0].n).toBe(1);

    expect((await d.deleteClaim(people.paul, paulClaimId)).ok).toBe(true);
    rows = await ownerQuery(url, "select count(*)::int as n from public.church_claims where id = $1", [paulClaimId]);
    expect(rows[0].n).toBe(0);
    rows = await ownerQuery(url, "select target_claim_id from public.intro_requests where id = $1", [targetedRequestId]);
    expect(rows[0].target_claim_id).toBeNull();
    expect(await d.listIncomingIntroRequests(people.paul)).toEqual([]);
    expect((await d.listIncomingIntroRequests(people.pete)).map((r) => r.id)).toContain(targetedRequestId);

    expect((await d.deleteClaim(people.paul, 42)).ok).toBe(false);
  });

  it("ignores the status, pastor, id and dates a sender tries to set on a new request", async () => {
    const forgedId = "00000000-0000-4000-8000-000000000001";
    const res = await d.submitIntroRequest(people.sam, {
      stage: 4,
      target_city: "Accra",
      id: forgedId,
      status: "accepted",
      pastor_user_id: people.paul.id,
      created_at: "2000-01-01T00:00:00.000Z",
    });
    expect(res.ok).toBe(true);
    expect(res.request?.id).not.toBe(forgedId);
    const rows = await ownerQuery(
      url,
      "select status, pastor_user_id, disciple_user_id, created_at from public.intro_requests where id = $1",
      [res.request!.id]
    );
    expect(rows[0]).toMatchObject({ status: "pending", pastor_user_id: null, disciple_user_id: people.sam.id });
    expect(new Date(rows[0].created_at).getUTCFullYear()).toBeGreaterThan(2000);
  });

  it("keeps a new claim tied to the person who made it, whatever the input says", async () => {
    const res = await d.createClaim(people.sam, {
      ...lagosChurch,
      church_name: "Sam's Chapel",
      city: "Kumasi",
      country: "Ghana",
      id: "00000000-0000-4000-8000-000000000002",
      user_id: people.paul.id,
      verified: true,
    });
    expect(res.ok).toBe(true);
    expect(res.claim).toMatchObject({ user_id: people.sam.id, verified: false });
    expect(res.claim?.id).not.toBe("00000000-0000-4000-8000-000000000002");
    expect(await d.listMyClaims(people.paul)).toEqual([]);
    expect((await d.deleteClaim(people.sam, res.claim!.id)).ok).toBe(true);
    expect(await d.listMyClaims(people.sam)).toEqual([]);
  });

  it("closes the dashboard when a verification is withdrawn, or the claim changes who or where it is", async () => {
    await newDay();
    expect((await d.listIncomingIntroRequests(people.pete)).length).toBeGreaterThan(0);
    expect(await d.adminReviewClaim(people.admin, peteClaimId, "withdrawn", "No longer serves there.")).toEqual({ ok: true });
    expect(await d.listIncomingIntroRequests(people.pete)).toEqual([]);
    expect(await d.adminReviewClaim(people.admin, peteClaimId, "verified")).toEqual({ ok: true });

    // Verified for Lagos doesn't carry over to a city they type in later.
    await d.updateClaim(people.pete, peteClaimId, { city: "Accra", country: "Ghana" });
    expect((await d.listMyClaims(people.pete))[0].status).toBe("pending");
    expect(await d.listIncomingIntroRequests(people.pete)).toEqual([]);
    await d.updateClaim(people.pete, peteClaimId, { city: "Lagos", country: "Nigeria" });
    expect(await d.listIncomingIntroRequests(people.pete)).toEqual([]);
    expect(await d.adminReviewClaim(people.admin, peteClaimId, "verified")).toEqual({ ok: true });

    // Same city name, another country: not theirs.
    const elsewhere = await d.submitIntroRequest(people.sam, { stage: 2, alias: "Sam", target_city: "Lagos", target_country: "Portugal" });
    expect((await d.listIncomingIntroRequests(people.pete)).map((r) => r.id)).not.toContain(elsewhere.request!.id);
    await d.withdrawIntroRequest(people.sam, elsewhere.request!.id);
  });

  it("lets only the sender take a request back", async () => {
    await newDay();
    const res = await d.submitIntroRequest(people.sam, { stage: 2, alias: "Sam", target_city: "Lagos", anonymous: true });
    const id = res.request!.id;
    for (const who of [null, people.dora, people.pete, people.admin]) expect((await d.withdrawIntroRequest(who, id)).ok).toBe(false);
    expect(await d.withdrawIntroRequest(people.sam, id)).toEqual({ ok: true });
    expect((await d.listIncomingIntroRequests(people.pete)).map((r) => r.id)).not.toContain(id);
  });

  it("returns the stored row when an anonymous sender can see it, and treats any truthy flag as anonymous", async () => {
    await newDay();
    // Pete pastors in Lagos, so the read policy lets him see his own anonymous request.
    const mine = await d.submitIntroRequest(people.pete, { stage: 6, target_city: "Lagos", anonymous: true });
    expect(mine.ok).toBe(true);
    const [stored] = await ownerQuery(url, "select created_at from public.intro_requests where id = $1", [
      mine.request!.id,
    ]);
    expect(mine.request).toMatchObject({ disciple_user_id: null, stage: 6, status: "pending" });
    expect(mine.request?.created_at).toBe(new Date(stored.created_at).toISOString());
    expect((await d.listMyIntroRequests(people.dora)).map((r) => r.id)).not.toContain(mine.request!.id);

    const loose = await d.submitIntroRequest(people.sam, { stage: 2, target_city: "Lagos", anonymous: "yes" });
    expect(loose.ok).toBe(true);
    const [row] = await ownerQuery(url, "select disciple_user_id from public.intro_requests where id = $1", [
      loose.request!.id,
    ]);
    expect(row.disciple_user_id).toBeNull();
  });

  it("gives visitors and admins no special reach into claims, requests or their trails", async () => {
    const db = await import("@/lib/server/db");
    // Straight to the database as a visitor: the tables are closed.
    for (const table of ["church_claims", "intro_requests", "intro_request_events", "intro_request_owners"]) {
      await expect(db.asUser(null, (q) => q(`select * from public.${table}`))).rejects.toThrow(/permission denied/);
    }
    await expect(
      db.asUser(null, (q) => q("insert into public.intro_requests (stage, target_city) values (2, 'Lagos')"))
    ).rejects.toThrow(/permission denied/);

    // Being an admin of the Prayer Wall grants nothing here.
    expect(await d.listEventsForRequest(people.admin, cityRequestId)).toEqual([]);
    expect(await d.listMyIntroRequests(people.admin)).toEqual([]);
    expect((await d.updateClaim(people.admin, peteClaimId, { church_name: "Admin's" })).ok).toBe(false);
    expect((await d.deleteClaim(people.admin, peteClaimId)).ok).toBe(false);
    const rows = await ownerQuery(url, "select church_name from public.church_claims where id = $1", [peteClaimId]);
    expect(rows).toEqual([{ church_name: "Grace Chapel" }]);
  });

  it("limits how many requests one account can send in a day", async () => {
    await newDay();
    for (let i = 0; i < 5; i++) expect((await d.submitIntroRequest(people.dora, { stage: 2, target_city: "Jos" })).ok).toBe(true);
    const sixth = await d.submitIntroRequest(people.dora, { stage: 2, target_city: "Jos", anonymous: true });
    expect(sixth.ok).toBe(false);
    expect(sixth.error).toMatch(/today|tomorrow/);
  });

  it("returns empty results and friendly errors when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      expect(await d.listMyClaims(people.pete)).toEqual([]);
      expect(await d.listIncomingIntroRequests(people.pete)).toEqual([]);
      expect(await d.listMyIntroRequests(people.dora)).toEqual([]);
      expect(await d.listEventsForRequest(people.dora, cityRequestId)).toEqual([]);
      const off = { ok: false, error: "Cloud features aren't switched on yet." };
      expect(await d.createClaim(people.pete, lagosChurch)).toEqual(off);
      expect(await d.updateClaim(people.pete, peteClaimId, { notes: "x" })).toEqual(off);
      expect(await d.deleteClaim(people.pete, peteClaimId)).toEqual(off);
      expect(await d.submitIntroRequest(people.dora, { stage: 2, target_city: "Lagos" })).toEqual(off);
      expect(await d.updateIntroStatus(people.pete, cityRequestId, "completed")).toEqual(off);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });
});
