import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { closePools, freshDatabase, hasTestDb, makeActors, ownerQuery } from "./helpers";

type Data = typeof import("@/lib/server/data/health");

// Settings the checks read. Each test starts from a known set and the
// originals are put back afterwards.
const KEYS = [
  "DATABASE_URL",
  "BETTER_AUTH_SECRET",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "INTAKE_FROM",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "SIGNUP_MODE",
  "ADMIN_HANDLES",
  "ADMIN_CLAIM_CODE",
  "ESV_API_KEY",
  "NEXT_PUBLIC_SITE_URL",
  "BETTER_AUTH_URL",
  "RAILWAY_PUBLIC_DOMAIN",
  "NEXT_PUBLIC_GIVE_ONCE_URL",
  "NEXT_PUBLIC_GIVE_MONTHLY_URL",
  "AUTH_DEV_LOG_LINKS",
] as const;

const SECRETS = {
  BETTER_AUTH_SECRET: "auth-secret-value-123",
  RESEND_API_KEY: "re_secret_value_456",
  EMAIL_FROM: "Scripture Theory <hello@example.test>",
  GOOGLE_CLIENT_ID: "google-client-id-789",
  GOOGLE_CLIENT_SECRET: "google-client-secret-abc",
  ESV_API_KEY: "esv-token-def",
  NEXT_PUBLIC_SITE_URL: "https://scripture.example.test",
};
const ALL_SET = { ...SECRETS, SIGNUP_MODE: "invite" };

/** Every leaf of an object, with its path. */
function leaves(v: unknown, at = ""): [string, unknown][] {
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => leaves(x, at ? `${at}.${k}` : k));
  return [[at, v]];
}

describe.skipIf(!hasTestDb)("Health checks on Postgres", () => {
  let url = "";
  let d: Data;
  let people: Awaited<ReturnType<typeof makeActors>>;
  const saved: Record<string, string | undefined> = {};

  function setEnv(values: Partial<Record<(typeof KEYS)[number], string>>) {
    for (const k of KEYS) {
      if (k === "DATABASE_URL") continue;
      delete process.env[k];
    }
    Object.assign(process.env, values);
  }

  beforeAll(async () => {
    for (const k of KEYS) saved[k] = process.env[k];
    url = await freshDatabase("health");
    people = await makeActors(url, ["priscilla@example.test", "admin@example.test"]);
    d = await import("@/lib/server/data/health");

    // Something in each queue, including rows a visitor can't see.
    await ownerQuery(
      url,
      `insert into public.testimonies (first_name, before_text, encounter, now_text, status, contact) values
         ('Ana',  'Before I knew him', 'Then I met Jesus', 'Now I follow him', 'pending', 'ana@example.test'),
         ('Ben',  'Before I knew him', 'Then I met Jesus', 'Now I follow him', 'pending', null),
         ('Cleo', 'Before I knew him', 'Then I met Jesus', 'Now I follow him', 'published', null)`
    );
    await ownerQuery(
      url,
      `insert into public.sending_covenant (first_name, region, hidden) values
         ('Dan', 'Kenya', false), ('Eve', 'Peru', true), ('Fay', 'Chile', false)`
    );
    await ownerQuery(
      url,
      `insert into public.prayer_requests (user_id, body, status, flagged_count) values
         ($1, 'Please pray for my exams.', 'open', 0),
         ($1, 'Please pray for my father.', 'open', 1),
         (null, 'Something that was hidden.', 'hidden', 3),
         ($1, 'Thank you, he answered.', 'answered', 0)`,
      [people.priscilla.id]
    );
    await ownerQuery(url, "insert into public.church_claims (user_id, church_name, city, country) values ($1, 'Grace', 'Rome', 'Italy')", [people.priscilla.id]);
  }, 120_000);

  afterEach(async () => {
    // Put the database URL back if a test pointed it elsewhere.
    if (process.env.DATABASE_URL !== url) {
      await closePools();
      process.env.DATABASE_URL = url;
    }
  });

  afterAll(async () => {
    await closePools();
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });

  // ── Public probe ────────────────────────────────────────────────

  it("reports a reachable, migrated database as healthy", async () => {
    setEnv({});
    const h = await d.publicHealth();
    expect(h.status).toBe("healthy");
    expect(h.database).toEqual({ configured: true, reachable: true, migrated: true });
    expect(h.config).toEqual({ signIn: false, email: false, google: false, inviteOnly: false, esv: false, siteUrl: false });
  });

  it("answers yes or no only, and never returns a setting's value", async () => {
    setEnv(ALL_SET);
    const h = await d.publicHealth();
    expect(h.config).toEqual({ signIn: true, email: true, google: true, inviteOnly: true, esv: true, siteUrl: true });
    for (const [at, v] of leaves(h)) {
      if (at === "status") expect(["healthy", "degraded"]).toContain(v);
      else expect(typeof v, at).toBe("boolean");
    }
    const json = JSON.stringify(h);
    for (const value of [...Object.values(SECRETS), url, "hello@example.test", "0001_profiles.sql"]) {
      expect(json).not.toContain(value);
    }
  });

  it("serves the probe from the route with no caching", async () => {
    setEnv(ALL_SET);
    const { GET } = await import("@/app/api/health/route");
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.status).toBe("healthy");
    expect(typeof body.uptimeSec).toBe("number");
    expect(body.database).toEqual({ configured: true, reachable: true, migrated: true });
    for (const [at, v] of leaves(body.config)) expect(typeof v, at).toBe("boolean");
    for (const value of Object.values(SECRETS)) expect(JSON.stringify(body)).not.toContain(value);
  });

  it("marks the database degraded when a migration hasn't run", async () => {
    setEnv({});
    const [row] = await ownerQuery(url, "delete from ops.schema_migrations where name = '0011_first_batch.sql' returning *");
    try {
      const h = await d.publicHealth();
      expect(h.status).toBe("degraded");
      expect(h.database).toEqual({ configured: true, reachable: true, migrated: false });
    } finally {
      await ownerQuery(url, "insert into ops.schema_migrations (name, checksum, applied_at) values ($1, $2, $3)", [
        row.name,
        row.checksum,
        row.applied_at,
      ]);
    }
  });

  it("reports a database that isn't answering instead of failing", async () => {
    setEnv({});
    await closePools();
    process.env.DATABASE_URL = "postgres://postgres@127.0.0.1:1/nothing_here";
    const h = await d.publicHealth();
    expect(h.status).toBe("degraded");
    expect(h.database).toEqual({ configured: true, reachable: false, migrated: false });

    const { GET } = await import("@/app/api/health/route");
    const res = await GET();
    expect(res.status).toBe(200);
    expect((await res.json()).database.reachable).toBe(false);
  });

  it("gives up on a database that hangs, within a few seconds", async () => {
    setEnv({});
    // A server that accepts connections and never says anything back.
    const { createServer } = await import("node:net");
    const sockets = new Set<import("node:net").Socket>();
    const server = createServer((s) => sockets.add(s));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const port = (server.address() as import("node:net").AddressInfo).port;
    try {
      await closePools();
      process.env.DATABASE_URL = `postgres://postgres@127.0.0.1:${port}/silent`;
      const started = Date.now();
      const h = await d.publicHealth();
      expect(Date.now() - started).toBeLessThan(6_000);
      expect(h.database).toEqual({ configured: true, reachable: false, migrated: false });
    } finally {
      for (const s of sockets) s.destroy();
      await new Promise((resolve) => server.close(resolve));
    }
  }, 15_000);

  it("lets go of its connection when the read is stuck behind a lock", async () => {
    setEnv({});
    const { default: pg } = await import("pg");
    const locker = new pg.Client({ connectionString: url });
    await locker.connect();
    try {
      await locker.query("begin");
      await locker.query("lock table ops.schema_migrations in access exclusive mode");
      const started = Date.now();
      const h = await d.publicHealth();
      expect(Date.now() - started).toBeLessThan(6_000);
      expect(h.status).toBe("degraded");
      expect(h.database.reachable).toBe(false);
      // The database cancels the stuck read as well, so the pooled connection
      // is back while the lock is still held.
      await new Promise((resolve) => setTimeout(resolve, 1_000));
      const pool = globalThis.__stPool!;
      expect(pool.waitingCount).toBe(0);
      expect(pool.idleCount).toBe(pool.totalCount);
    } finally {
      await locker.query("rollback").catch(() => {});
      await locker.end();
    }
  }, 15_000);

  it("works without a database at all", async () => {
    setEnv({});
    await closePools();
    delete process.env.DATABASE_URL;
    const h = await d.publicHealth();
    expect(h.status).toBe("healthy");
    expect(h.database).toEqual({ configured: false, reachable: false, migrated: false });
    expect(await d.adminHealth(null)).toEqual({ state: "setup" });
    expect(await d.adminHealth(people.admin)).toEqual({ state: "setup" });
  });

  it("shares one check between probes that arrive together", async () => {
    setEnv({});
    const [a, b] = [d.publicHealth(), d.publicHealth()];
    expect(a).toBe(b);
    await a;
  });

  // ── Admin page ──────────────────────────────────────────────────

  it("gives visitors a sign-in notice and nothing else", async () => {
    setEnv(ALL_SET);
    expect(await d.adminHealth(null)).toEqual({ state: "signed_out" });
    setEnv({});
    expect(await d.adminHealth(null)).toEqual({ state: "setup" });
  });

  it("tells a signed-in person who isn't an admin, without any details", async () => {
    setEnv(ALL_SET);
    const r = await d.adminHealth(people.priscilla);
    expect(r).toEqual({ state: "not_admin", email: "priscilla@example.test" });
  });

  it("shows an admin the queue counts, the setup and the migrations", async () => {
    setEnv({ ...ALL_SET, RAILWAY_PUBLIC_DOMAIN: "web-production.up.railway.app" });
    const r = await d.adminHealth(people.admin);
    expect(r.state).toBe("ok");
    if (r.state !== "ok") return;
    const { report } = r;

    expect(report.counts).toEqual({
      pendingTestimonies: 2,
      publishedTestimonies: 1,
      waitingYeses: 3,
      hiddenYeses: 1,
      totalYeses: 3,
      waitingPrayers: 4,
      flaggedPrayers: 2,
      hiddenPrayers: 1,
      openPrayers: 2,
      waitingGroupPrayers: 0,
      openReports: 0,
      waitingChurches: 1,
    });

    expect(report.services).toEqual({
      database: true,
      signIn: true,
      handle: true,
      adminClaim: false,
      email: true,
      emailSignIn: true,
      google: true,
      inviteOnly: true,
      esv: true,
      siteUrl: true,
      giveOnce: false,
      giveMonthly: false,
    });
    expect(report.signInUrl).toBe("https://scripture.example.test");
    expect(report.siteUrl).toBe("https://scripture.example.test");
    expect(report.railwayDomain).toBe("web-production.up.railway.app");
    expect(report.emailFrom).toBe("Scripture Theory <hello@example.test>");

    const m = report.migrations!;
    expect(m.filesChecked).toBe(true);
    expect(m.pending).toEqual([]);
    expect(m.changed).toEqual([]);
    expect(m.applied.map((a) => a.name)).toContain("0000_platform.sql");
    expect(m.applied.map((a) => a.name)).toContain("0011_first_batch.sql");
    expect(m.applied[0].appliedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // No secret values travel to the page, even for an admin.
    const json = JSON.stringify(report);
    for (const k of ["BETTER_AUTH_SECRET", "RESEND_API_KEY", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "ESV_API_KEY"] as const) {
      expect(json).not.toContain(SECRETS[k]);
    }
    expect(json).not.toContain(url);
  });

  it("lists migrations that haven't run or were edited after they ran", async () => {
    setEnv(ALL_SET);
    const [before] = await ownerQuery(url, "select checksum from ops.schema_migrations where name = '0003_prayer_wall.sql'");
    const [gone] = await ownerQuery(url, "delete from ops.schema_migrations where name = '0011_first_batch.sql' returning *");
    await ownerQuery(url, "update ops.schema_migrations set checksum = 'not-the-same' where name = '0003_prayer_wall.sql'");
    try {
      const r = await d.adminHealth(people.admin);
      if (r.state !== "ok") throw new Error(`expected ok, got ${r.state}`);
      expect(r.report.migrations!.pending).toEqual(["0011_first_batch.sql"]);
      expect(r.report.migrations!.changed).toEqual(["0003_prayer_wall.sql"]);
      expect(r.report.migrations!.applied.map((a) => a.name)).not.toContain("0011_first_batch.sql");
    } finally {
      await ownerQuery(url, "insert into ops.schema_migrations (name, checksum, applied_at) values ($1, $2, $3)", [
        gone.name,
        gone.checksum,
        gone.applied_at,
      ]);
      await ownerQuery(url, "update ops.schema_migrations set checksum = $1 where name = '0003_prayer_wall.sql'", [
        before.checksum,
      ]);
    }
  });

  it("shows a dash for a queue whose table can't be read, and still counts the rest", async () => {
    setEnv(ALL_SET);
    await ownerQuery(url, "alter table public.testimonies rename to testimonies_away");
    try {
      const r = await d.adminHealth(people.admin);
      if (r.state !== "ok") throw new Error(`expected ok, got ${r.state}`);
      expect(r.report.counts.pendingTestimonies).toBeNull();
      expect(r.report.counts.publishedTestimonies).toBeNull();
      expect(r.report.counts.totalYeses).toBe(3);
      expect(r.report.counts.openPrayers).toBe(2);
    } finally {
      await ownerQuery(url, "alter table public.testimonies_away rename to testimonies");
    }
  });

  it("can't check access while the database is down, and says so", async () => {
    setEnv(ALL_SET);
    await closePools();
    process.env.DATABASE_URL = "postgres://postgres@127.0.0.1:1/nothing_here";
    expect(await d.adminHealth(people.admin)).toEqual({ state: "unavailable" });
    // Without the database no session can be read, so an admin arrives as a
    // visitor. They're told the database is down, not asked to sign in.
    expect(await d.adminHealth(null)).toEqual({ state: "unavailable" });
  });

  it("renders details for admins only", async () => {
    setEnv(ALL_SET);
    const { default: AdminHealth } = await import("@/components/AdminHealth");
    const render = (result: Awaited<ReturnType<Data["adminHealth"]>>) =>
      renderToStaticMarkup(createElement(AdminHealth, { result }));

    const forAdmin = render(await d.adminHealth(people.admin));
    expect(forAdmin).toContain("waiting for review");
    expect(forAdmin).toContain("0011_first_batch.sql");
    expect(forAdmin).toContain("Sending as");
    for (const k of ["BETTER_AUTH_SECRET", "RESEND_API_KEY", "GOOGLE_CLIENT_SECRET", "ESV_API_KEY"] as const) {
      expect(forAdmin).not.toContain(SECRETS[k]);
    }

    for (const who of [null, people.priscilla]) {
      const html = render(await d.adminHealth(who));
      expect(html).not.toContain("waiting for review");
      expect(html).not.toContain("0011_first_batch.sql");
      expect(html).not.toContain("hello@example.test");
      expect(html).not.toContain("scripture.example.test");
    }
  });
});
