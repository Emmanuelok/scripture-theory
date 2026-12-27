import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

// Lets one test force the join codes the server draws, to check that a
// code that is already taken is retried. Every other call is the real one.
const forced = vi.hoisted(() => ({ picks: [] as number[] }));
vi.mock("node:crypto", async (importOriginal) => {
  const real = await importOriginal<typeof import("node:crypto")>();
  const randomInt = ((...args: Parameters<typeof real.randomInt>) =>
    forced.picks.length ? forced.picks.shift()! : (real.randomInt as (...a: unknown[]) => number)(...args)) as typeof real.randomInt;
  return { ...real, default: { ...real, randomInt }, randomInt };
});

type Data = typeof import("@/lib/server/data/cohorts");
type Db = typeof import("@/lib/server/db");

describe.skipIf(!hasTestDb)("Cohorts on Postgres", () => {
  let url = "";
  let d: Data;
  let db: Db;
  let people: Awaited<ReturnType<typeof makeActors>>;
  let cohortId = "";
  let code = "";

  beforeAll(async () => {
    url = await freshDatabase("cohorts");
    people = await makeActors(url, [
      "priscilla@example.test",
      "aquila@example.test",
      "apollos@example.test",
      "admin@example.test",
    ]);
    d = await import("@/lib/server/data/cohorts");
    db = await import("@/lib/server/db");
  }, 120_000);

  afterAll(closePools);

  it("lets a signed-in person start a cohort, with themselves as its leader", async () => {
    const c = await d.createCohort(people.priscilla, {
      name: "  Thursday Living Room  ",
      description: "We meet after work.",
      startsOn: "2027-01-07",
      alias: "Priscilla",
    });
    expect(c).not.toBeNull();
    cohortId = c!.id;
    code = c!.code;
    expect(c!.name).toBe("Thursday Living Room");
    expect(c!.leader_id).toBe(people.priscilla.id);
    expect(c!.code).toMatch(/^[ABCDEFGHJKMNPQRSTWXYZ]{6}$/);
    expect(c!.starts_on).toBe("2027-01-07");
    expect(c!.course).toBe("foundations");
    expect(c!.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    const members = await d.listCohortMembers(people.priscilla, cohortId);
    expect(members).toHaveLength(1);
    expect(members[0]).toMatchObject({ user_id: people.priscilla.id, alias: "Priscilla", role: "leader" });
    expect(Object.keys(members[0]).sort()).toEqual(["alias", "cohort_id", "id", "joined_at", "role", "user_id"]);

    const mine = await d.listMyCohorts(people.priscilla);
    expect(mine.map((x) => x.id)).toEqual([cohortId]);
  });

  it("refuses cohorts from visitors and cohorts with a bad name or start date", async () => {
    expect(await d.createCohort(null, { name: "Visitors", alias: "V" })).toBeNull();
    expect(await d.createCohort(people.aquila, null)).toBeNull();
    expect(await d.createCohort(people.aquila, { name: "x", alias: "A" })).toBeNull();
    expect(await d.createCohort(people.aquila, { name: "Good name", alias: "A", startsOn: "next week" })).toBeNull();
    expect(await d.createCohort(people.aquila, { name: "Good name", alias: "A", startsOn: "2027-02-30" })).toBeNull();
    const rows = await ownerQuery(url, "select count(*)::int as n from public.cohorts");
    expect(rows[0].n).toBe(1);
  });

  it("uses a default display name for the leader when none is given", async () => {
    const c = await d.createCohort(people.apollos, { name: "Ephesus group", alias: "   " });
    expect(c).not.toBeNull();
    const members = await d.listCohortMembers(people.apollos, c!.id);
    expect(members[0]).toMatchObject({ alias: "Leader", role: "leader" });
    await ownerQuery(url, "delete from public.cohorts where id = $1", [c!.id]);
  });

  it("picks another code when the first one is already taken", async () => {
    // A–F of the alphabet map to indexes 0–5: force "AAAAAA" twice, then "BBBBBB".
    await ownerQuery(
      url,
      "insert into public.cohorts (code, name, leader_id) values ('AAAAAA', 'Taken', $1)",
      [people.admin.id]
    );
    forced.picks = [...Array(6).fill(0), ...Array(6).fill(1)];
    const c = await d.createCohort(people.apollos, { name: "Corinth group", alias: "Apollos" });
    forced.picks = [];
    expect(c?.code).toBe("BBBBBB");
    await ownerQuery(url, "delete from public.cohorts where code in ('AAAAAA', 'BBBBBB')");
  });

  it("shows a cohort only to its members, never to visitors or other people", async () => {
    expect((await d.getCohortByCode(people.priscilla, ` ${code.toLowerCase()} `))?.id).toBe(cohortId);

    for (const who of [null, people.aquila, people.admin]) {
      expect(await d.getCohortByCode(who, code)).toBeNull();
      expect(await d.listMyCohorts(who)).toEqual([]);
      expect(await d.listCohortMembers(who, cohortId)).toEqual([]);
      expect(await d.listCohortProgress(who, cohortId)).toEqual([]);
      expect(await d.listCohortPrayers(who, cohortId)).toEqual([]);
    }
  });

  it("lets people join only through the code, never by inserting themselves", async () => {
    // A direct insert would let anyone who learned a cohort's id join without the code.
    await expect(
      db.asUser(people.aquila, (q) =>
        q("insert into public.cohort_members (cohort_id, user_id, alias) values ($1, $2, 'Sneaky')", [
          cohortId,
          people.aquila.id,
        ])
      )
    ).rejects.toThrow(/row-level security/);

    expect(await d.joinCohort(null, code, "Visitor")).toBeNull();
    expect(await d.joinCohort(people.aquila, "ZZZZZZ", "Aquila")).toBeNull();
    expect(await d.joinCohort(people.aquila, "", "Aquila")).toBeNull();

    expect(await d.joinCohort(people.aquila, code.toLowerCase(), "Aquila")).toBe(cohortId);
    expect(await d.joinCohort(people.apollos, code, "   ")).toBe(cohortId);

    const members = await d.listCohortMembers(people.aquila, cohortId);
    expect(members.map((m) => [m.alias, m.role])).toEqual([
      ["Priscilla", "leader"],
      ["Aquila", "member"],
      ["Member", "member"],
    ]);
    expect((await d.getCohortByCode(people.aquila, code))?.id).toBe(cohortId);
    expect((await d.listMyCohorts(people.aquila)).map((c) => c.id)).toEqual([cohortId]);
  });

  it("lets a member change only their own display name, never their role", async () => {
    expect(await d.joinCohort(people.apollos, code, "Apollos")).toBe(cohortId);

    await expect(
      db.asUser(people.apollos, (q) =>
        q("update public.cohort_members set role = 'leader' where user_id = $1", [people.apollos.id])
      )
    ).rejects.toThrow(/permission denied/);

    const changed = await db.asUser(people.apollos, (q) =>
      q("update public.cohort_members set alias = 'Not Aquila' where user_id = $1 returning id", [people.aquila.id])
    );
    expect(changed).toEqual([]);

    const members = await d.listCohortMembers(people.priscilla, cohortId);
    expect(members.find((m) => m.user_id === people.apollos.id)).toMatchObject({ alias: "Apollos", role: "member" });
    expect(members.find((m) => m.user_id === people.aquila.id)?.alias).toBe("Aquila");
  });

  it("refuses writes that go around the server functions", async () => {
    // A non-member writing progress or a prayer straight into the tables.
    await expect(
      db.asUser(people.admin, (q) =>
        q("insert into public.cohort_progress (cohort_id, user_id, week) values ($1, $2, 5)", [cohortId, people.admin.id])
      )
    ).rejects.toThrow(/row-level security/);
    await expect(
      db.asUser(people.admin, (q) =>
        q("insert into public.cohort_prayers (cohort_id, user_id, alias, body) values ($1, $2, 'A', 'Let me in.')", [
          cohortId,
          people.admin.id,
        ])
      )
    ).rejects.toThrow(/row-level security/);

    // A member writing under someone else's id.
    await expect(
      db.asUser(people.apollos, (q) =>
        q("insert into public.cohort_prayers (cohort_id, user_id, alias, body) values ($1, $2, 'Aquila', 'Not mine.')", [
          cohortId,
          people.aquila.id,
        ])
      )
    ).rejects.toThrow(/row-level security/);
    await expect(
      db.asUser(people.apollos, (q) =>
        q("insert into public.cohort_progress (cohort_id, user_id, week) values ($1, $2, 6)", [cohortId, people.aquila.id])
      )
    ).rejects.toThrow(/row-level security/);

    // A visitor calling join_cohort directly with a valid code.
    await expect(db.asUser(null, (q) => q("select public.join_cohort($1, 'Visitor')", [code]))).rejects.toThrow(
      /authentication required/
    );

    // A member renaming or deleting the cohort, or removing another member: nothing changes.
    const touched = await db.asUser(people.apollos, async (q) => [
      ...(await q("update public.cohorts set name = 'Taken over' where id = $1 returning id", [cohortId])),
      ...(await q("delete from public.cohorts where id = $1 returning id", [cohortId])),
      ...(await q("delete from public.cohort_members where user_id = $1 returning id", [people.aquila.id])),
    ]);
    expect(touched).toEqual([]);

    const [state] = await ownerQuery(
      url,
      `select (select name from public.cohorts where id = $1) as name,
              (select count(*)::int from public.cohort_members where cohort_id = $1) as members,
              (select count(*)::int from public.cohort_progress where cohort_id = $1) as progress,
              (select count(*)::int from public.cohort_prayers where cohort_id = $1) as prayers`,
      [cohortId]
    );
    expect(state).toEqual({ name: "Thursday Living Room", members: 3, progress: 0, prayers: 0 });
  });

  it("records finished weeks for members only, once per week", async () => {
    expect(await d.publishWeekComplete(people.aquila, cohortId, 1)).toBe(true);
    expect(await d.publishWeekComplete(people.aquila, cohortId, 1)).toBe(true);
    expect(await d.publishWeekComplete(people.priscilla, cohortId, 2)).toBe(true);

    expect(await d.publishWeekComplete(people.admin, cohortId, 1)).toBe(false);
    expect(await d.publishWeekComplete(null, cohortId, 1)).toBe(false);
    for (const week of [0, 13, 1.5, "3", null]) {
      expect(await d.publishWeekComplete(people.aquila, cohortId, week)).toBe(false);
    }

    const progress = await d.listCohortProgress(people.apollos, cohortId);
    expect(progress.map((p) => [p.user_id, p.week]).sort()).toEqual(
      [
        [people.aquila.id, 1],
        [people.priscilla.id, 2],
      ].sort()
    );
    expect(typeof progress[0].completed_at).toBe("string");
    expect(typeof progress[0].week).toBe("number");

    const rows = await ownerQuery(url, "select count(*)::int as n from public.cohort_progress where cohort_id = $1", [
      cohortId,
    ]);
    expect(rows[0].n).toBe(2);
  });

  it("keeps the prayer thread inside the cohort", async () => {
    const first = await d.postCohortPrayer(people.aquila, cohortId, "Aquila", "  Pray for our tent-making work.  ");
    expect(first).toMatchObject({ cohort_id: cohortId, user_id: people.aquila.id, alias: "Aquila" });
    expect(first!.body).toBe("Pray for our tent-making work.");
    const second = await d.postCohortPrayer(people.apollos, cohortId, "", "Wisdom for teaching this week.");
    // With no name given, the group sees the one this person goes by here.
    expect(second?.alias).toBe("Apollos");

    expect(await d.postCohortPrayer(people.admin, cohortId, "Admin", "Not a member here.")).toBeNull();
    expect(await d.postCohortPrayer(null, cohortId, "Visitor", "Not signed in.")).toBeNull();
    expect(await d.postCohortPrayer(people.aquila, cohortId, "Aquila", "hi")).toBeNull();

    const thread = await d.listCohortPrayers(people.priscilla, cohortId);
    expect(thread.map((p) => p.id)).toEqual([second!.id, first!.id]);
    expect(await d.listCohortPrayers(people.admin, cohortId)).toEqual([]);
  });

  it("lets only the poster or the leader remove a prayer", async () => {
    const [newest, oldest] = await d.listCohortPrayers(people.priscilla, cohortId);

    // Another member, a stranger and a visitor: nothing is removed.
    for (const who of [people.aquila, people.admin, null]) {
      await d.deleteCohortPrayer(who, newest.id);
    }
    expect((await d.listCohortPrayers(people.priscilla, cohortId)).map((p) => p.id)).toEqual([newest.id, oldest.id]);

    expect(await d.deleteCohortPrayer(people.apollos, newest.id)).toBe(true);
    expect(await d.deleteCohortPrayer(people.priscilla, oldest.id)).toBe(true);
    expect(await d.listCohortPrayers(people.priscilla, cohortId)).toEqual([]);
  });

  it("lets a member leave, after which the cohort is hidden from them", async () => {
    expect(await d.leaveCohort(people.aquila, cohortId)).toBe(true);
    expect(await d.getCohortByCode(people.aquila, code)).toBeNull();
    expect(await d.listMyCohorts(people.aquila)).toEqual([]);
    expect(await d.listCohortMembers(people.aquila, cohortId)).toEqual([]);
    expect(await d.publishWeekComplete(people.aquila, cohortId, 3)).toBe(false);

    // Leaving removes only their own membership.
    const members = await d.listCohortMembers(people.priscilla, cohortId);
    expect(members.map((m) => m.user_id).sort()).toEqual([people.priscilla.id, people.apollos.id].sort());
    expect(await d.leaveCohort(null, cohortId)).toBe(false);
  });

  it("rejects malformed ids and codes before they reach SQL", async () => {
    expect(await d.listCohortMembers(people.priscilla, "not-a-uuid")).toEqual([]);
    expect(await d.listCohortProgress(people.priscilla, { id: cohortId })).toEqual([]);
    expect(await d.listCohortPrayers(people.priscilla, "1 or 1=1")).toEqual([]);
    expect(await d.leaveCohort(people.priscilla, 42)).toBe(false);
    expect(await d.publishWeekComplete(people.priscilla, "nope", 1)).toBe(false);
    expect(await d.postCohortPrayer(people.priscilla, "nope", "P", "A real prayer.")).toBeNull();
    expect(await d.deleteCohortPrayer(people.priscilla, ["x"])).toBe(false);
    expect(await d.getCohortByCode(people.priscilla, { code })).toBeNull();
    expect(await d.joinCohort(people.admin, 123, "Admin")).toBeNull();
  });

  it("returns empty results instead of throwing when the database isn't configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      expect(await d.createCohort(people.priscilla, { name: "Offline group", alias: "P" })).toBeNull();
      expect(await d.joinCohort(people.aquila, code, "Aquila")).toBeNull();
      expect(await d.leaveCohort(people.apollos, cohortId)).toBe(false);
      expect(await d.listMyCohorts(people.priscilla)).toEqual([]);
      expect(await d.getCohortByCode(people.priscilla, code)).toBeNull();
      expect(await d.listCohortMembers(people.priscilla, cohortId)).toEqual([]);
      expect(await d.listCohortProgress(people.priscilla, cohortId)).toEqual([]);
      expect(await d.publishWeekComplete(people.priscilla, cohortId, 4)).toBe(false);
      expect(await d.listCohortPrayers(people.priscilla, cohortId)).toEqual([]);
      expect(await d.postCohortPrayer(people.priscilla, cohortId, "P", "Offline prayer.")).toBeNull();
      expect(await d.deleteCohortPrayer(people.priscilla, cohortId)).toBe(false);
    } finally {
      process.env.DATABASE_URL = saved;
    }
  });
});
