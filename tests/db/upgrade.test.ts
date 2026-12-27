import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closePools, emptyDatabase, hasTestDb, migrate, ownerQuery } from "./helpers";

/**
 * The live database already holds rows and has run 0000 to 0011. Build one
 * like it, with one row of each kind, then run the deploy's migrator.
 */
describe.skipIf(!hasTestDb)("Upgrading a database that already holds rows", () => {
  let url = "";
  const id: Record<string, string> = {};
  let before: Record<string, number> = {};
  const TABLES = [
    "public.prayer_requests", "public.prayer_intercessions", "public.prayer_request_flags", "public.testimonies", "public.sending_covenant",
    "public.church_claims", "public.intro_requests", "public.cohorts", "public.cohort_members", "public.cohort_prayers", "public.profiles",
    'identity."user"', "auth.users",
  ];
  const counts = async () => {
    const out: Record<string, number> = {};
    for (const t of TABLES) out[t] = (await ownerQuery<{ n: number }>(url, `select count(*)::int as n from ${t}`))[0].n;
    return out;
  };

  beforeAll(async () => {
    url = await emptyDatabase("upgrade");
    const dir = path.resolve(__dirname, "../../db/migrations");
    const c = new pg.Client({ connectionString: url });
    await c.connect();
    await c.query("create schema if not exists ops");
    await c.query("create table if not exists ops.schema_migrations (name text primary key, checksum text not null, applied_at timestamptz not null default now())");
    for (const f of readdirSync(dir).filter((n) => /^00(0\d|1[01])_.+\.sql$/.test(n)).sort()) {
      const sql = readFileSync(path.join(dir, f), "utf8");
      await c.query(sql);
      await c.query("insert into ops.schema_migrations (name, checksum) values ($1, $2)", [f, createHash("sha256").update(sql).digest("hex").slice(0, 16)]);
    }
    const one = async (sql: string, params: unknown[] = []) => (await c.query(sql, params)).rows[0].id as string;
    for (const n of ["ruth", "boaz", "pete"]) {
      id[n] = await one('insert into identity."user" (name, email, "emailVerified") values ($1, $2, true) returning id', [n, `${n}@example.test`]);
    }
    id.named = await one("insert into public.prayer_requests (user_id, alias, body) values ($1, 'Ruth', 'An old request.') returning id", [id.ruth]);
    id.nameless = await one("insert into public.prayer_requests (body) values ('An old request with no owner.') returning id");
    id.taken = await one("insert into public.prayer_requests (user_id, alias, body, status) values ($1, 'Ruth', 'Taken down.', 'hidden') returning id", [id.ruth]);
    await c.query("insert into public.prayer_intercessions (request_id, intercessor_user_id) values ($1, $2)", [id.named, id.boaz]);
    await c.query("insert into public.prayer_request_flags (request_id, by_user_id, reason) values ($1, $2, 'spam')", [id.named, id.boaz]);
    const story = "insert into public.testimonies (first_name, initials_only, place, before_text, encounter, now_text, contact, status) values";
    id.lagos = await one(`${story} ('Mary Anne', true, 'Ikeja, Lagos, Nigeria', 'before text', 'encounter text', 'now text here', 'm@example.test', 'published') returning id`);
    id.ghana = await one(`${story} ('Kofi', false, 'Ghana', 'before text', 'encounter text', 'now text here', null, 'published') returning id`);
    id.city = await one(`${story} ('Efua', false, 'Kumasi', 'before text', 'encounter text', 'now text here', null, 'pending') returning id`);
    id.yes = await one("insert into public.sending_covenant (first_name, region, device_id) values ('Lydia', 'Philippi', 'dev-1') returning id");
    id.gone = await one("insert into public.sending_covenant (first_name, region, hidden) values ('Hidden', 'Rome', true) returning id");
    id.verified = await one("insert into public.church_claims (user_id, church_name, city, country, verified) values ($1, 'Grace', 'Lagos', 'Nigeria', true) returning id", [id.pete]);
    id.claimed = await one("insert into public.church_claims (user_id, church_name, city, country) values ($1, 'Hope', 'Accra', 'Ghana') returning id", [id.pete]);
    await c.query("insert into public.intro_requests (disciple_user_id, alias, contact, stage, target_city) values ($1, 'Ruth', '0244', 3, 'Lagos')", [id.ruth]);
    id.cohort = await one("insert into public.cohorts (code, name, leader_id) values ('ABCDEF', 'Old group', $1) returning id", [id.ruth]);
    await c.query("insert into public.cohort_members (cohort_id, user_id, alias, role) values ($1, $2, 'Ruth', 'leader') on conflict do nothing", [id.cohort, id.ruth]);
    await c.query("insert into public.cohort_prayers (cohort_id, user_id, alias, body) values ($1, $2, 'Ruth', 'An old group prayer.')", [id.cohort, id.ruth]);
    await c.query("insert into public.profiles (user_id, data) values ($1, '{\"name\":\"Ruth\",\"examens\":[{\"id\":\"e1\"}]}')", [id.ruth]);
    await c.end();
    before = await counts();
    migrate(url);
    process.env.DATABASE_URL = url;
  }, 120_000);
  afterAll(closePools);

  it("deletes nothing", async () => {
    expect(await counts()).toEqual(before);
  });

  it("keeps what was public public, and what was taken down down", async () => {
    const wall = await import("@/lib/server/data/prayer-wall");
    expect((await wall.listRequests(null, {})).map((r) => r.id).sort()).toEqual([id.named, id.nameless].sort());
    const yes = await import("@/lib/server/data/sending-cloud");
    expect((await yes.listCloud(null, 10)).map((r) => r.id)).toEqual([id.yes]);
    expect(await yes.getYesCount(null)).toBe(1);
    expect((await yes.updateMySouls(null, id.yes, "dev-1", 3))?.souls_walking_with).toBe(3);
    const groups = await import("@/lib/server/data/cohorts");
    expect(await groups.listCohortPrayers({ id: id.ruth, email: null }, id.cohort)).toHaveLength(1);
    const mine = await wall.listMyRequests({ id: id.ruth, email: null });
    expect(mine.map((r) => r.review).sort()).toEqual(["hidden", "shown"]);
  });

  it("splits the old place, so a country can show and a city can't", async () => {
    const t = await import("@/lib/server/data/testimonies");
    const list = await t.listPublishedTestimonies(null, 10);
    expect(list.find((x) => x.id === id.lagos)).toMatchObject({ first_name: "M. A.", country: "Nigeria" });
    expect(list.find((x) => x.id === id.ghana)).toMatchObject({ first_name: "Kofi", country: "Ghana" });
    expect(JSON.stringify(list)).not.toMatch(/Lagos|Ikeja|Mary|example\.test/);
    const rows = await ownerQuery(url, "select id, place, city, country from public.testimonies");
    expect(rows.find((r) => r.id === id.lagos)).toMatchObject({ place: "Ikeja, Lagos, Nigeria", city: "Ikeja, Lagos" });
    expect(rows.find((r) => r.id === id.city)).toMatchObject({ city: "Kumasi", country: null });
  });

  it("keeps a verified church verified and gives an unverified one nothing", async () => {
    const p = await import("@/lib/server/data/pastor");
    const pete = { id: id.pete, email: null };
    const claims = await p.listMyClaims(pete);
    expect(claims.find((c) => c.id === id.verified)).toMatchObject({ verified: true, status: "verified" });
    expect(claims.find((c) => c.id === id.claimed)).toMatchObject({ verified: false, status: "pending" });
    expect(await p.listIncomingIntroRequests(pete)).toHaveLength(1);
    expect(await p.listMyIntroRequests({ id: id.ruth, email: null })).toHaveLength(1);
  });

  it("keeps earlier flags as reports, and an earlier profile readable", async () => {
    expect(await ownerQuery(url, "select reason, note from public.reports")).toEqual([{ reason: "other", note: "spam" }]);
    const s = await import("@/lib/server/data/cloud-sync");
    const r = await s.readCloudProfile({ id: id.ruth, email: null });
    expect(r.ok && r.cloud).toMatchObject({ profile: { name: "Ruth" }, unlocked: { examens: [{ id: "e1" }] }, rev: 0 });
  });

  it("can be run again, whole or file by file, without changing anything", async () => {
    const rows = await counts();
    expect(migrate(url)).not.toMatch(/apply|failed/i);
    const dir = path.resolve(__dirname, "../../db/migrations");
    const c = new pg.Client({ connectionString: url });
    await c.connect();
    for (const f of readdirSync(dir).filter((n) => /^001[2-9]_.+\.sql$/.test(n)).sort()) await c.query(readFileSync(path.join(dir, f), "utf8"));
    await c.end();
    expect(await counts()).toEqual(rows);
    const t = await import("@/lib/server/data/testimonies");
    expect(JSON.stringify(await t.listPublishedTestimonies(null, 10))).not.toMatch(/Lagos|Mary/);
  });
});
