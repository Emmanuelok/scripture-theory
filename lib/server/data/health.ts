import "server-only";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  asSystem,
  asUser,
  dbConfigured,
  DbNotConfiguredError,
  publicError,
  type Actor,
  type Query,
} from "@/lib/server/db";
import { authConfigured, devLinks, signInMethods, siteUrl } from "@/lib/server/auth-config";
import { emailConfigured, emailFrom } from "@/lib/server/email";

/**
 * Health checks for the public probe (/api/health) and the admin page
 * (/admin/health).
 *
 * The probe answers yes or no for each service and never returns a
 * setting's value. The admin page adds what a maintainer needs to fix
 * things (applied migrations, queue counts, the addresses links point to),
 * and only after public.is_admin() has confirmed the person in the
 * database.
 *
 * Reading ops.schema_migrations needs the database owner, because the
 * request roles have no access to the ops schema. That read takes no input
 * and returns no personal data, so it runs through asSystem. Queue counts
 * are read as the admin through asUser, so the row-level security in
 * db/migrations decides what they include.
 */

const has = (name: string) => Boolean((process.env[name] || "").trim());

// ── Settings (yes or no only) ─────────────────────────────────────

export type ServiceFlags = {
  /** DATABASE_URL is set. */
  database: boolean;
  /** DATABASE_URL and BETTER_AUTH_SECRET are both set. */
  signIn: boolean;
  /** Accounts made with a name and a passphrase. Needs nothing but signIn. */
  handle: boolean;
  /** ADMIN_HANDLES and an ADMIN_CLAIM_CODE of 16 characters or more are both set. */
  adminClaim: boolean;
  /** RESEND_API_KEY plus a sender (EMAIL_FROM, or INTAKE_FROM). */
  email: boolean;
  /** Sign-in links can go out (by email, or printed in the log in development). */
  emailSignIn: boolean;
  /** GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, with sign-in switched on. */
  google: boolean;
  /** SIGNUP_MODE=invite. */
  inviteOnly: boolean;
  esv: boolean;
  /** NEXT_PUBLIC_SITE_URL is set. */
  siteUrl: boolean;
  giveOnce: boolean;
  giveMonthly: boolean;
};

export function serviceFlags(): ServiceFlags {
  const methods = signInMethods();
  return {
    database: dbConfigured(),
    signIn: methods.configured,
    handle: methods.handle,
    adminClaim: has("ADMIN_HANDLES") && (process.env.ADMIN_CLAIM_CODE || "").trim().length >= 16,
    email: emailConfigured(),
    emailSignIn: methods.email,
    google: methods.google,
    inviteOnly: methods.inviteOnly,
    esv: has("ESV_API_KEY"),
    siteUrl: has("NEXT_PUBLIC_SITE_URL"),
    giveOnce: has("NEXT_PUBLIC_GIVE_ONCE_URL"),
    giveMonthly: has("NEXT_PUBLIC_GIVE_MONTHLY_URL"),
  };
}

// ── Migrations ────────────────────────────────────────────────────

export type MigrationStatus = {
  applied: { name: string; appliedAt: string }[];
  /** Files in db/migrations that haven't run on this database. */
  pending: string[];
  /** Files edited after they ran. The edit never reaches the database. */
  changed: string[];
  /** False when db/migrations couldn't be read on this server. */
  filesChecked: boolean;
};

/** How long a health check waits for the database. */
const PROBE_TIMEOUT_MS = 3_000;

type MigrationFile = { name: string; checksum: string };
let fileCache: MigrationFile[] | null | undefined;

/** The files the migrator would run, with the same checksum it records. */
function migrationFiles(): MigrationFile[] | null {
  if (fileCache !== undefined) return fileCache;
  try {
    const dir = path.join(process.cwd(), "db", "migrations");
    fileCache = readdirSync(dir)
      .filter((f) => /^\d{4}_.+\.sql$/.test(f))
      .sort()
      .map((name) => ({
        name,
        checksum: createHash("sha256").update(readFileSync(path.join(dir, name), "utf8")).digest("hex").slice(0, 16),
      }));
  } catch {
    fileCache = null;
  }
  return fileCache;
}

async function readMigrations(): Promise<MigrationStatus> {
  const rows = await asSystem(async (q) => {
    // The probe stops waiting after PROBE_TIMEOUT_MS, but the query would
    // keep its pooled connection until it finished. Have the database give
    // up at the same point, so a stuck read can't pile up connections.
    await q("select set_config('statement_timeout', $1, true)", [String(PROBE_TIMEOUT_MS)]);
    const [t] = await q<{ present: boolean }>("select to_regclass('ops.schema_migrations') is not null as present");
    if (!t?.present) return [];
    return q<{ name: string; checksum: string; applied_at: string }>(
      "select name, checksum, applied_at from ops.schema_migrations order by name"
    );
  });
  const files = migrationFiles();
  const sums = new Map(rows.map((r) => [r.name, r.checksum]));
  return {
    applied: rows.map((r) => ({ name: r.name, appliedAt: r.applied_at })),
    pending: (files ?? []).filter((f) => !sums.has(f.name)).map((f) => f.name),
    changed: (files ?? []).filter((f) => sums.has(f.name) && sums.get(f.name) !== f.checksum).map((f) => f.name),
    filesChecked: files !== null,
  };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("the database did not answer in time")), ms);
  });
  return Promise.race([p, late]).finally(() => clearTimeout(timer));
}

// ── Public probe ──────────────────────────────────────────────────

export type PublicHealth = {
  status: "healthy" | "degraded";
  database: { configured: boolean; reachable: boolean; migrated: boolean };
  config: { signIn: boolean; email: boolean; google: boolean; inviteOnly: boolean; esv: boolean; siteUrl: boolean };
};

let inflight: Promise<PublicHealth> | null = null;

/**
 * Yes-or-no answers for uptime monitors. Never throws: a database that is
 * down or missing is reported, not raised. Concurrent calls share one
 * check, so a flood of probes holds at most one database connection.
 */
export function publicHealth(): Promise<PublicHealth> {
  if (!inflight) {
    inflight = checkPublicHealth().finally(() => {
      inflight = null;
    });
  }
  return inflight;
}

async function checkPublicHealth(): Promise<PublicHealth> {
  const flags = serviceFlags();
  let reachable = false;
  let migrated = false;
  if (flags.database) {
    try {
      const m = await withTimeout(readMigrations(), PROBE_TIMEOUT_MS);
      reachable = true;
      migrated = m.applied.length > 0 && m.pending.length === 0;
    } catch (err) {
      publicError(err);
    }
  }
  return {
    status: flags.database && !(reachable && migrated) ? "degraded" : "healthy",
    database: { configured: flags.database, reachable, migrated },
    config: {
      signIn: flags.signIn,
      email: flags.email,
      google: flags.google,
      inviteOnly: flags.inviteOnly,
      esv: flags.esv,
      siteUrl: flags.siteUrl,
    },
  };
}

// ── Admin page ────────────────────────────────────────────────────

export type QueueCounts = {
  pendingTestimonies: number | null;
  publishedTestimonies: number | null;
  waitingYeses: number | null;
  hiddenYeses: number | null;
  totalYeses: number | null;
  waitingPrayers: number | null;
  flaggedPrayers: number | null;
  hiddenPrayers: number | null;
  openPrayers: number | null;
  waitingGroupPrayers: number | null;
  /** Reports of any kind that nobody has answered. */
  openReports: number | null;
  /** Churches whose pastor has asked to be verified. */
  waitingChurches: number | null;
};

// Fixed statements, no input. Each runs as the admin, so RLS applies.
const COUNTS: [keyof QueueCounts, string][] = [
  ["pendingTestimonies", "select count(*) as n from public.testimonies where status = 'pending'"],
  ["publishedTestimonies", "select count(*) as n from public.testimonies where status = 'published'"],
  ["waitingYeses", "select count(*) as n from public.sending_covenant where review = 'waiting' and public"],
  ["hiddenYeses", "select count(*) as n from public.sending_covenant where hidden = true"],
  ["totalYeses", "select count(*) as n from public.sending_covenant"],
  ["waitingPrayers", "select count(*) as n from public.prayer_requests where review = 'waiting'"],
  ["flaggedPrayers", "select count(*) as n from public.prayer_requests where flagged_count > 0"],
  ["hiddenPrayers", "select count(*) as n from public.prayer_requests where status = 'hidden'"],
  ["openPrayers", "select count(*) as n from public.prayer_requests where status = 'open'"],
  // Group prayers and reports are closed to the request roles. This function
  // answers a moderator or an admin with numbers only.
  ["waitingGroupPrayers", "select coalesce(sum(waiting), 0) as n from public.mod_counts() where kind = 'cohort_prayer'"],
  ["openReports", "select coalesce(sum(reported), 0) as n from public.mod_counts()"],
  ["waitingChurches", "select count(*) as n from public.church_claims where status = 'pending'"],
];

/** One count, or null when the table can't be read (a missing migration, say). */
async function countOrNull(q: Query, sql: string): Promise<number | null> {
  await q("savepoint health_count");
  try {
    const [r] = await q<{ n: number }>(sql);
    await q("release savepoint health_count");
    return r?.n ?? 0;
  } catch (err) {
    await q("rollback to savepoint health_count");
    publicError(err);
    return null;
  }
}

export type AdminHealthReport = {
  services: ServiceFlags;
  migrations: MigrationStatus | null;
  counts: QueueCounts;
  /** Where sign-in emails and the Google redirect send people. */
  signInUrl: string;
  /** NEXT_PUBLIC_SITE_URL as set, or null. */
  siteUrl: string | null;
  /** Railway's generated domain, used when no site address is set. */
  railwayDomain: string | null;
  /** The sender on outgoing email. */
  emailFrom: string | null;
  /** AUTH_DEV_LOG_LINKS=1 outside production: sign-in links go to the log. */
  devLinks: boolean;
};

export type AdminHealth =
  /** Sign-in isn't set up, so nobody can be checked. */
  | { state: "setup" }
  | { state: "signed_out" }
  /** The database didn't answer, so access couldn't be checked. */
  | { state: "unavailable" }
  | { state: "not_admin"; email: string | null }
  | { state: "ok"; report: AdminHealthReport };

/** The admin page's details, for admins only. Never throws. */
export async function adminHealth(actor: Actor): Promise<AdminHealth> {
  if (!actor) {
    if (!authConfigured()) return { state: "setup" };
    // Reading a session needs the database, and currentActor() returns null
    // when it can't. So during an outage a signed-in admin arrives here
    // looking like a visitor. Say the database is down instead of asking
    // them to sign in again. This runs as a visitor and reads nothing.
    try {
      await withTimeout(asUser(null, (q) => q("select 1")), PROBE_TIMEOUT_MS);
    } catch (err) {
      publicError(err);
      return { state: "unavailable" };
    }
    return { state: "signed_out" };
  }

  let counts: QueueCounts | null;
  try {
    counts = await asUser(actor, async (q) => {
      const [r] = await q<{ ok: boolean }>("select public.is_admin() as ok");
      if (!r?.ok) return null;
      const out = {} as QueueCounts;
      for (const [key, sql] of COUNTS) out[key] = await countOrNull(q, sql);
      return out;
    });
  } catch (err) {
    publicError(err);
    return { state: err instanceof DbNotConfiguredError ? "setup" : "unavailable" };
  }
  if (!counts) return { state: "not_admin", email: actor.email };

  let migrations: MigrationStatus | null = null;
  try {
    migrations = await readMigrations();
  } catch (err) {
    publicError(err);
  }

  const railway = (process.env.RAILWAY_PUBLIC_DOMAIN || "").trim();
  return {
    state: "ok",
    report: {
      services: serviceFlags(),
      migrations,
      counts,
      signInUrl: siteUrl(),
      siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "").trim() || null,
      railwayDomain: railway || null,
      emailFrom: emailFrom(),
      devLinks: devLinks(),
    },
  };
}
