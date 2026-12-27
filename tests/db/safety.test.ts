import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { ItemKind } from "@/lib/safety";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

/**
 * Reports, blocks, the moderation queue, its log, and the roles that open
 * them. The cast: two ordinary people (ama, kofi), three who report (r1 to
 * r3), a group leader, a moderator, an administrator and a visitor (null).
 */
describe.skipIf(!hasTestDb)("Keeping people safe on Postgres", () => {
  let url = "";
  let db: typeof import("@/lib/server/db");
  let s: typeof import("@/lib/server/data/safety");
  let wall: typeof import("@/lib/server/data/prayer-wall");
  let stories: typeof import("@/lib/server/data/testimonies");
  let yeses: typeof import("@/lib/server/data/sending-cloud");
  let groups: typeof import("@/lib/server/data/cohorts");
  let staff: typeof import("@/lib/server/data/first-batch");
  let p: Awaited<ReturnType<typeof makeActors>>;

  beforeAll(async () => {
    url = await freshDatabase("safety");
    p = await makeActors(
      url,
      ["ama", "kofi", "r1", "r2", "r3", "leader", "mod", "admin"].map((n) => `${n}@example.test`)
    );
    for (const n of ["ama", "kofi", "leader", "mod"]) {
      await ownerQuery(url, 'update identity."user" set username = $2, "displayUsername" = $2 where id = $1', [p[n].id, n]);
    }
    db = await import("@/lib/server/db");
    s = await import("@/lib/server/data/safety");
    wall = await import("@/lib/server/data/prayer-wall");
    stories = await import("@/lib/server/data/testimonies");
    yeses = await import("@/lib/server/data/sending-cloud");
    groups = await import("@/lib/server/data/cohorts");
    staff = await import("@/lib/server/data/first-batch");
    expect(await staff.setStaffRole(p.admin, "Mod", "moderator")).toEqual({ ok: true });
  }, 120_000);
  afterAll(closePools);
  beforeEach(() => ownerQuery(url, "delete from public.daily_use"));

  const story = { firstName: "Ama", country: "Ghana", before: "I was far away.", encounter: "He came to find me.", now: "I am home with Him." };
  const showing = (kind: ItemKind, id: string) => s.decideItem(p.admin, kind, id, "show");

  async function shownPrayer(who: string, body: string, extra: Record<string, unknown> = {}) {
    const r = await wall.submitRequest(p[who], { body, ...extra });
    await showing("prayer", r.request!.id);
    return r.request!.id;
  }

  // ── Roles ───────────────────────────────────────────────────

  it("lets only an administrator give and take away roles", async () => {
    for (const who of [null, p.ama, p.mod]) {
      expect((await staff.setStaffRole(who, "ama", "moderator")).ok).toBe(false);
      expect((await staff.setStaffRole(who, "mod", "admin")).ok).toBe(false);
      expect(await staff.listStaff(who === p.mod ? null : who)).toEqual([]);
    }
    expect(await s.isModerator(p.mod)).toBe(true);
    expect(await s.isModerator(p.ama)).toBe(false);
    expect(await s.isModerator(null)).toBe(false);
    expect(await staff.isAdmin(p.mod)).toBe(false);
    expect((await staff.setStaffRole(p.admin, "nobody-here", "moderator")).ok).toBe(false);
    for (const who of [null, p.ama, p.mod]) {
      await expect(
        db.asUser(who, (q) => q("insert into public.staff_roles (user_id, role, label) values ($1, 'admin', 'x')", [p.ama.id]))
      ).rejects.toThrow(/permission denied|row-level security/);
    }
  });

  it("keeps a moderator out of what only an administrator may see", async () => {
    expect(await stories.listTestimoniesByStatus(p.mod, "pending", 50)).toEqual([]);
    expect(await staff.listInvites(p.mod)).toEqual([]);
    expect(await staff.listFeedback(p.mod, "all", 50)).toEqual([]);
    expect(await staff.adminOverview(p.mod)).toBeNull();
    const pastor = await import("@/lib/server/data/pastor");
    expect(await pastor.adminListClaims(p.mod, "all")).toEqual([]);
  });

  // ── The queue ───────────────────────────────────────────────

  it("puts every kind of post in one queue, for moderators only, without saying whose it is", async () => {
    await wall.submitRequest(p.ama, { body: "Please pray for my brother.", anonymous: true });
    await stories.submitTestimony(p.ama, { ...story, city: "Kumasi", contact: "ama@example.test", initialsOnly: true });
    await yeses.sayYes(p.ama, { firstName: "Ama", region: "Ghana", prayer: "Send me.", isPublic: true });
    const c = await groups.createCohort(p.leader, { name: "Tuesday group", alias: "Leader" });
    await groups.joinCohort(p.ama, c!.code, "Ama");
    await groups.postCohortPrayer(p.ama, c!.id, "Ama", "Please send money for my rent by MoMo.");

    for (const who of [null, p.kofi, p.leader]) expect(await s.moderationQueue(who, "all", "all", 100)).toEqual([]);
    for (const who of [p.mod, p.admin]) {
      const q = await s.moderationQueue(who, "waiting", "all", 100);
      expect(q.map((i) => i.kind).sort()).toEqual(["cohort_prayer", "prayer", "testimony", "yes"]);
      const sent = JSON.stringify(q);
      expect(sent).not.toContain(p.ama.id);
      expect(sent).not.toContain("ama@example.test");
      expect(sent).not.toContain("Kumasi");
      expect(q.find((i) => i.kind === "testimony")?.shown_name).toBe("A.");
      expect(q.find((i) => i.kind === "prayer")).toMatchObject({ nameless: true, shown_name: null });
      expect(q.find((i) => i.kind === "cohort_prayer")?.reasons).toContain("money");
    }
    const counts = await s.moderationCounts(p.mod);
    expect(counts.find((x) => x.kind === "prayer")?.waiting).toBe(1);
    expect(await s.moderationCounts(p.kofi)).toEqual([]);
  });

  it("puts words of danger first in the queue", async () => {
    await wall.submitRequest(p.kofi, { body: "I don't want to live any more. Pray for me." });
    const q = await s.moderationQueue(p.mod, "waiting", "all", 100);
    expect(q[0].reasons).toContain("crisis");
    expect((await s.decideItem(p.mod, "prayer", q[0].id, "delete", "test")).ok).toBe(true);
  });

  it("lets only moderators decide, lets only an administrator publish a story, and logs each decision", async () => {
    const q = await s.moderationQueue(p.mod, "waiting", "all", 100);
    const by = (k: ItemKind) => q.find((i) => i.kind === k)!.id;
    for (const who of [null, p.kofi, p.ama]) {
      for (const k of ["prayer", "testimony", "yes", "cohort_prayer"] as const) {
        for (const what of ["show", "hide", "delete"]) expect((await s.decideItem(who, k, by(k), what)).ok).toBe(false);
      }
    }
    expect((await s.decideItem(p.mod, "testimony", by("testimony"), "show")).ok).toBe(false);
    expect((await s.decideItem(p.admin, "testimony", by("testimony"), "show")).ok).toBe(true);
    expect((await s.decideItem(p.mod, "prayer", by("prayer"), "hide", "Names a third person")).ok).toBe(true);
    expect((await s.decideItem(p.mod, "yes", by("yes"), "show")).ok).toBe(true);
    // A group's leader decides about their own group, and nothing wider.
    expect((await s.decideItem(p.leader, "cohort_prayer", by("cohort_prayer"), "show")).ok).toBe(true);
    expect((await s.decideItem(p.leader, "prayer", by("prayer"), "show")).ok).toBe(false);
    expect((await s.decideItem(p.mod, "prayer", by("prayer"), "explode")).ok).toBe(false);

    for (const who of [null, p.kofi, p.leader]) expect(await s.moderationLog(who, 50)).toEqual([]);
    const log = await s.moderationLog(p.mod, 50);
    const hide = log.find((l) => l.action === "hide" && l.kind === "prayer")!;
    expect(hide).toMatchObject({ moderator: "mod", reason: "Names a third person", item_id: by("prayer") });
    expect(log.some((l) => l.action === "make moderator" && l.kind === "staff")).toBe(true);
    expect(JSON.stringify(log)).not.toContain(p.ama.id);
    // Nobody can write in the log or rub it out.
    for (const who of [p.kofi, p.mod, p.admin]) {
      await expect(db.asUser(who, (x) => x("delete from public.mod_log"))).rejects.toThrow(/permission denied/);
      await expect(
        db.asUser(who, (x) => x("insert into public.mod_log (moderator, action, kind) values ('Mod', 'hide', 'yes')"))
      ).rejects.toThrow(/permission denied/);
      await expect(db.asUser(who, (x) => x("select public.log_action('hide', 'yes', null, 'x')"))).rejects.toThrow(/permission denied/);
    }
  });

  // ── Reports ─────────────────────────────────────────────────

  it("takes every kind of post down after three different people report it, and keeps who they were private", async () => {
    const prayer = await shownPrayer("kofi", "Please pray for my exams.");
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    for (const n of ["r1", "r2", "r3"]) await groups.joinCohort(p[n], cohort.code, n);
    const [groupPrayer] = await groups.listCohortPrayers(p.leader, cohort.id);
    const testimony = (await stories.listPublishedTestimonies(null, 5))[0].id;
    const yes = (await yeses.listCloud(null, 5))[0].id;

    for (const [kind, id] of [["prayer", prayer], ["testimony", testimony], ["yes", yes], ["cohort_prayer", groupPrayer.id]] as const) {
      expect((await s.reportItem(null, kind, id, "abuse")).ok).toBe(false);
      for (const n of ["r1", "r1", "r2"]) expect(await s.reportItem(p[n], kind, id, "identifies", "It names my street")).toEqual({ ok: true });
      let [item] = (await s.moderationQueue(p.mod, "all", kind, 100)).filter((i) => i.id === id);
      expect(item).toMatchObject({ state: "shown", report_count: 2 });
      expect(await s.reportItem(p.r3, kind, id, "abuse")).toEqual({ ok: true });
      [item] = (await s.moderationQueue(p.mod, "all", kind, 100)).filter((i) => i.id === id);
      expect(item).toMatchObject({ state: "hidden", report_count: 3 });
      expect(item.reports).toContainEqual(expect.objectContaining({ reason: "identifies", note: "It names my street" }));
      for (const n of ["r1", "r2", "r3"]) expect(JSON.stringify(item)).not.toContain(p[n].id);
    }
    expect(await stories.listPublishedTestimonies(null, 5)).toEqual([]);
    expect(await yeses.listCloud(null, 5)).toEqual([]);
    expect((await groups.listCohortPrayers(p.r1, cohort.id)).some((x) => x.id === groupPrayer.id)).toBe(false);
    for (const who of [p.ama, p.kofi, p.mod]) {
      await expect(db.asUser(who, (q) => q("select * from public.reports"))).rejects.toThrow(/permission denied/);
    }
  });

  it("doesn't let the author of a hidden story or yes bring it back", async () => {
    const [mine] = await stories.listMyTestimonies(p.ama);
    expect(mine.status).toBe("hidden");
    await stories.editTestimony(p.ama, mine.id, { ...story, verse: "Luke 15:20" });
    expect((await stories.listMyTestimonies(p.ama))[0].status).toBe("hidden");
    await yeses.editMyYes(p.ama, { firstName: "Ama", region: "Ghana" });
    expect((await yeses.getMyAccountYes(p.ama))?.review).toBe("hidden");
    expect(await yeses.listCloud(null, 5)).toEqual([]);
  });

  it("won't take a report on something the person can't see, or on their own post", async () => {
    const waiting = (await wall.submitRequest(p.kofi, { body: "Please pray for my knee." })).request!.id;
    expect((await s.reportItem(p.r1, "prayer", waiting, "other")).error).toMatch(/couldn't find/i);
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    const inside = await groups.postCohortPrayer(p.ama, cohort.id, "Ama", "Please pray for my new job.");
    expect((await s.reportItem(p.kofi, "cohort_prayer", inside!.id, "other")).ok).toBe(false);
    expect((await s.reportItem(p.ama, "cohort_prayer", inside!.id, "other")).ok).toBe(false);
    expect((await s.reportItem(p.r1, "nonsense", inside!.id, "other")).ok).toBe(false);
    expect((await s.reportItem(p.r1, "prayer", "x' or 1=1", "other")).ok).toBe(false);
  });

  // ── Blocking ────────────────────────────────────────────────

  it("hides a blocked person's named posts from the one who blocked them, and nobody else", async () => {
    const one = await shownPrayer("kofi", "Please pray for my father.", { alias: "Kofi" });
    const two = await shownPrayer("kofi", "Please pray for my sister.", { alias: " kofi " });
    const nameless = await shownPrayer("kofi", "Please pray for me.", { anonymous: true });
    const feed = async (who: (typeof p)[string] | null) => (await wall.listRequests(who, {})).map((r) => r.id);

    expect(await s.blockAuthor(p.ama, "prayer", one)).toEqual({ ok: true, hid: "person" });
    let seen = await feed(p.ama);
    expect(seen).not.toContain(one);
    expect(seen).not.toContain(two);
    // The nameless one stays. If it had vanished too, ama would know whose it is.
    expect(seen).toContain(nameless);
    for (const who of [null, p.r1, p.kofi]) expect(await feed(who)).toEqual(expect.arrayContaining([one, two, nameless]));

    // A nameless post can be put out of sight on its own.
    expect(await s.blockAuthor(p.r1, "prayer", nameless)).toEqual({ ok: true, hid: "item" });
    seen = await feed(p.r1);
    expect(seen).not.toContain(nameless);
    expect(seen).toEqual(expect.arrayContaining([one, two]));

    const mine = await s.listBlocked(p.ama);
    expect(mine.people).toHaveLength(1);
    expect(mine.people[0].label).toBe("Kofi");
    expect(JSON.stringify(mine)).not.toContain(p.kofi.id);
    expect(await s.listBlocked(p.r1)).toEqual({ people: [], hiddenPosts: 1 });
    // The blocked person can't find out, and nobody can undo someone else's block.
    expect(await s.listBlocked(p.kofi)).toEqual({ people: [], hiddenPosts: 0 });
    expect(await db.asUser(p.kofi, (q) => q("select id from public.blocks"))).toEqual([]);
    await s.unblock(p.kofi, mine.people[0].id);
    expect((await s.listBlocked(p.ama)).people).toHaveLength(1);
    await expect(db.asUser(p.ama, (q) => q("select blocked_id from public.blocks"))).rejects.toThrow(/permission denied/);

    expect(await s.unblock(p.ama, mine.people[0].id)).toEqual({ ok: true });
    expect(await feed(p.ama)).toEqual(expect.arrayContaining([one, two]));
    expect(await s.unhidePosts(p.r1)).toEqual({ ok: true });
    expect(await feed(p.r1)).toContain(nameless);
    expect((await s.blockAuthor(p.kofi, "prayer", one)).ok).toBe(false);
    expect((await s.blockAuthor(null, "prayer", one)).ok).toBe(false);
  });

  it("doesn't let a block in a group show which public posts are that person's", async () => {
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    const publicOne = await shownPrayer("ama", "Please pray, home is hard.", { alias: "Ama" });
    const member = (await groups.listCohortMembers(p.r1, cohort.id)).find((m) => m.alias === "Ama")!;
    expect(await s.blockAuthor(p.r1, "member", member.id)).toEqual({ ok: true, hid: "person" });
    // Her prayers in the group are out of sight, and the public one signed "Ama" doesn't move.
    expect((await groups.listCohortPrayers(p.r1, cohort.id)).some((x) => x.alias === "Ama")).toBe(false);
    expect((await wall.listRequests(p.r1, {})).map((r) => r.id)).toContain(publicOne);
    // And the other way round.
    expect((await s.blockAuthor(p.r2, "prayer", publicOne)).hid).toBe("person");
    expect((await groups.listCohortPrayers(p.r2, cohort.id)).some((x) => x.alias === "Ama")).toBe(true);
  });

  // ── Groups ──────────────────────────────────────────────────

  it("lets a leader remove a member, who can't come back until they're allowed", async () => {
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    const members = await groups.listCohortMembers(p.leader, cohort.id);
    const r3 = members.find((m) => m.user_id === p.r3.id)!;
    for (const who of [null, p.ama, p.kofi, p.mod]) expect(await groups.removeCohortMember(who, r3.id)).toBe(false);
    expect(await groups.removeCohortMember(p.leader, r3.id)).toBe(true);
    expect(await groups.listCohortPrayers(p.r3, cohort.id)).toEqual([]);
    expect(await groups.listCohortMembers(p.r3, cohort.id)).toEqual([]);
    expect(await groups.joinCohort(p.r3, cohort.code, "Back again")).toBeNull();

    expect(await groups.listRemovedMembers(p.ama, cohort.id)).toEqual([]);
    const [gone] = await groups.listRemovedMembers(p.leader, cohort.id);
    expect(await groups.allowBack(p.ama, gone.id)).toBe(false);
    expect(await groups.allowBack(p.leader, gone.id)).toBe(true);
    expect(await groups.joinCohort(p.r3, cohort.code, "R3")).toBe(cohort.id);
    // The leader can't be removed, not even by themselves.
    const me = members.find((m) => m.user_id === p.leader.id)!;
    expect(await groups.removeCohortMember(p.leader, me.id)).toBe(false);
  });

  it("keeps someone the leader blocked out of every group they lead, without saying why", async () => {
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    const post = await shownPrayer("kofi", "Please pray for my shop.", { alias: "Kofi" });
    expect((await s.blockAuthor(p.leader, "prayer", post)).ok).toBe(true);
    expect(await groups.joinCohort(p.kofi, cohort.code, "Kofi")).toBeNull();
    const reason = await db.asUser(p.kofi, (q) => q("select public.join_cohort($1, 'Kofi')", [cohort.code])).catch((e: Error) => e.message);
    const wrong = await db.asUser(p.kofi, (q) => q("select public.join_cohort('ZZZZZZ', 'Kofi')")).catch((e: Error) => e.message);
    expect(reason).toBe(wrong);
  });

  it("shows a held-back group prayer only to its writer and the leader", async () => {
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    const held = await groups.postCohortPrayer(p.r2, cohort.id, "R2", "Please lend me a loan until Friday.");
    expect(held?.review).toBe("waiting");
    const sees = async (who: (typeof p)[string]) => (await groups.listCohortPrayers(who, cohort.id)).some((x) => x.id === held!.id);
    expect([await sees(p.r2), await sees(p.leader), await sees(p.r3), await sees(p.kofi)]).toEqual([true, true, false, false]);
    // A cry for help reaches the group at once.
    expect((await groups.postCohortPrayer(p.r2, cohort.id, "R2", "I don't want to live. Please pray."))?.review).toBe("shown");
  });

  it("lets a leader change the code, and stops the old one", async () => {
    const cohort = (await groups.listMyCohorts(p.leader))[0];
    expect(await groups.changeCohortCode(p.ama, cohort.id)).toBeNull();
    const code = await groups.changeCohortCode(p.leader, cohort.id);
    expect(code).toMatch(/^[A-Z]{6}$/);
    await makeActors(url, ["late@example.test"]).then(async ({ late }) => {
      expect(await groups.joinCohort(late, cohort.code, "Late")).toBeNull();
      expect(await groups.joinCohort(late, code!, "Late")).toBe(cohort.id);
    });
  });

  // ── Invitation codes ────────────────────────────────────────

  it("lets only an administrator make, see and stop invitation codes", async () => {
    for (const who of [null, p.ama, p.mod]) {
      expect((await staff.createInviteCode(who, { note: "x" })).ok).toBe(false);
      expect(await staff.listInviteCodes(who)).toEqual([]);
    }
    const made = await staff.createInviteCode(p.admin, { note: "Youth group", maxUses: 3, days: 7 });
    expect(made.code).toMatchObject({ note: "Youth group", max_uses: 3, uses: 0, revoked_at: null });
    expect(made.code!.code).toHaveLength(10);
    expect((await staff.revokeInviteCode(p.mod, made.code!.id)).ok).toBe(false);
    expect((await staff.revokeInviteCode(p.admin, made.code!.id)).ok).toBe(true);
    expect((await staff.listInviteCodes(p.admin))[0].revoked_at).not.toBeNull();
  });

  it("limits reports in a day, and never lets a person change their own count", async () => {
    await ownerQuery(url, "insert into public.daily_use (user_id, kind, n) values ($1, 'report', 20)", [p.r1.id]);
    const id = await shownPrayer("ama", "Please pray for rain.", { alias: "Ama" });
    expect((await s.reportItem(p.r1, "prayer", id, "other")).error).toMatch(/today/);
    await expect(db.asUser(p.r1, (q) => q("delete from public.daily_use"))).rejects.toThrow(/permission denied/);
    await expect(db.asUser(p.r1, (q) => q("select * from public.daily_use"))).rejects.toThrow(/permission denied/);
  });
});
