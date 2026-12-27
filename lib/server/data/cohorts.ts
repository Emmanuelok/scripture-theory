import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { isUuid, text } from "@/lib/server/validate";
import { take } from "@/lib/server/limits";
import type { Cohort, CohortMember, CohortPrayer, CohortProgress, RemovedMember } from "@/lib/cohorts";

/**
 * Cohort queries. Every function runs as the person asking (or as an
 * anonymous visitor), so the rules in db/migrations/0004 and 0014 decide
 * what they can read and change: only members and the leader see a cohort,
 * its members, its progress and its prayer thread, and people join by code
 * through join_cohort. Someone the leader removed or blocked can't come back
 * with the code, and hears the same answer as for a wrong one.
 */

const COHORT_COLUMNS =
  "id, code, name, description, leader_id, starts_on, course, created_at, updated_at";
const MEMBER_COLUMNS = "id, cohort_id, user_id, alias, role, joined_at";
const PROGRESS_COLUMNS = "id, cohort_id, user_id, week, completed_at";
const PRAYER_COLUMNS = "id, cohort_id, user_id, alias, body, created_at, review";

// Same alphabet as the browser's generateCohortCode: no I, L, O, U or V,
// which are easy to misread. Drawn with a secure random source because the
// code is what lets someone join.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTWXYZ";

function newCode(): string {
  let out = "";
  for (let i = 0; i < 6; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}

/** Mirrors normalizeCode in lib/cohorts.ts. */
function normalizeCode(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const c = v.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 24);
  return c || null;
}

function isCodeCollision(err: unknown): boolean {
  const e = err as { code?: string; constraint?: string } | null;
  return e?.code === "23505" && e.constraint === "cohorts_code_key";
}

type CreateInput = { name?: unknown; description?: unknown; startsOn?: unknown; alias?: unknown };

export async function createCohort(actor: Actor, raw: CreateInput | null | undefined): Promise<Cohort | null> {
  if (!actor) return null;
  const input: CreateInput = raw && typeof raw === "object" ? raw : {};
  const name = text(input.name, 80);
  if (!name || name.length < 2) return null;
  const description = text(input.description, 600);
  // A date input gives YYYY-MM-DD; Postgres rejects impossible dates.
  const startsOn = text(input.startsOn, 40);
  if (startsOn && !/^\d{4}-\d{2}-\d{2}$/.test(startsOn)) return null;
  const alias = text(input.alias, 60) || "Leader";

  // Try up to five codes in case one is already taken.
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = randomUUID();
    try {
      return await asUser(actor, async (q) => {
        // No RETURNING here: the read policy on cohorts only sees the new
        // row from the next statement on, so the row is read back below.
        await q(
          `insert into public.cohorts (id, code, name, description, starts_on, leader_id)
           values ($1, $2, $3, $4, $5, $6)`,
          [id, newCode(), name, description, startsOn, actor.id]
        );
        // The leader is also a member, under the name they chose. Same
        // transaction, so a cohort never exists without its leader.
        await q(
          `insert into public.cohort_members (cohort_id, user_id, alias, role)
           values ($1, $2, $3, 'leader')`,
          [id, actor.id, alias]
        );
        const rows = await q<Cohort>(`select ${COHORT_COLUMNS} from public.cohorts where id = $1`, [id]);
        return rows[0] ?? null;
      });
    } catch (err) {
      if (isCodeCollision(err)) continue;
      publicError(err);
      return null;
    }
  }
  return null;
}

export async function joinCohort(actor: Actor, code: unknown, alias: unknown): Promise<string | null> {
  if (!actor) return null;
  const cleaned = normalizeCode(code);
  if (!cleaned) return null;
  try {
    // Counted outside the join itself, so wrong guesses count as well.
    if (!(await take("join-cohort", actor.id, 20, 24 * 60 * 60)).ok) return null;
    const rows = await asUser(actor, (q) =>
      q<{ id: string }>("select public.join_cohort($1, $2) as id", [cleaned, text(alias, 60) || "Member"])
    );
    return rows[0]?.id ?? null;
  } catch (err) {
    publicError(err);
    return null;
  }
}

export async function leaveCohort(actor: Actor, cohortId: unknown): Promise<boolean> {
  if (!actor || !isUuid(cohortId)) return false;
  try {
    await asUser(actor, (q) =>
      q("delete from public.cohort_members where cohort_id = $1 and user_id = $2", [cohortId, actor.id])
    );
    return true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

export async function listMyCohorts(actor: Actor): Promise<Cohort[]> {
  if (!actor) return [];
  try {
    // Row-level security returns only cohorts this person leads or belongs to.
    return await asUser(actor, (q) =>
      q<Cohort>(`select ${COHORT_COLUMNS} from public.cohorts order by created_at desc`)
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function getCohortByCode(actor: Actor, code: unknown): Promise<Cohort | null> {
  const cleaned = normalizeCode(code);
  if (!cleaned) return null;
  try {
    // Only members and the leader can see a cohort, so for anyone else this
    // finds nothing, as it did before.
    const rows = await asUser(actor, (q) =>
      q<Cohort>(`select ${COHORT_COLUMNS} from public.cohorts where code = $1 limit 2`, [cleaned])
    );
    return rows.length === 1 ? rows[0] : null;
  } catch (err) {
    publicError(err);
    return null;
  }
}

export async function listCohortMembers(actor: Actor, cohortId: unknown): Promise<CohortMember[]> {
  if (!isUuid(cohortId)) return [];
  try {
    return await asUser(actor, (q) =>
      q<CohortMember>(
        `select ${MEMBER_COLUMNS} from public.cohort_members where cohort_id = $1 order by joined_at asc`,
        [cohortId]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function listCohortProgress(actor: Actor, cohortId: unknown): Promise<CohortProgress[]> {
  if (!isUuid(cohortId)) return [];
  try {
    return await asUser(actor, (q) =>
      q<CohortProgress>(`select ${PROGRESS_COLUMNS} from public.cohort_progress where cohort_id = $1`, [cohortId])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function publishWeekComplete(actor: Actor, cohortId: unknown, week: unknown): Promise<boolean> {
  if (!actor || !isUuid(cohortId)) return false;
  if (typeof week !== "number" || !Number.isInteger(week) || week < 1 || week > 12) return false;
  try {
    await asUser(actor, (q) => q("select public.publish_week_complete($1, $2)", [cohortId, week]));
    return true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

export async function listCohortPrayers(actor: Actor, cohortId: unknown): Promise<CohortPrayer[]> {
  if (!isUuid(cohortId)) return [];
  try {
    return await asUser(actor, (q) =>
      q<CohortPrayer>(
        `select ${PRAYER_COLUMNS} from public.cohort_prayers
          where cohort_id = $1
          order by created_at desc
          limit 100`,
        [cohortId]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function postCohortPrayer(
  actor: Actor,
  cohortId: unknown,
  alias: unknown,
  body: unknown
): Promise<CohortPrayer | null> {
  if (!actor || !isUuid(cohortId)) return null;
  const b = text(body, 600);
  if (!b || b.length < 3) return null;
  try {
    const rows = await asUser(actor, (q) =>
      q<CohortPrayer>(
        `insert into public.cohort_prayers (cohort_id, user_id, alias, body)
         values ($1, $2, $3, $4) returning ${PRAYER_COLUMNS}`,
        [cohortId, actor.id, text(alias, 60) || "Member", b]
      )
    );
    return rows[0] ?? null;
  } catch (err) {
    publicError(err);
    return null;
  }
}

export async function deleteCohortPrayer(actor: Actor, prayerId: unknown): Promise<boolean> {
  if (!isUuid(prayerId)) return false;
  try {
    // The poster or the cohort's leader; for anyone else nothing is deleted.
    await asUser(actor, (q) => q("delete from public.cohort_prayers where id = $1", [prayerId]));
    return true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

/** The leader removes a member, who then can't rejoin with the code. */
export async function removeCohortMember(actor: Actor, memberId: unknown): Promise<boolean> {
  if (!actor || !isUuid(memberId)) return false;
  try {
    const [r] = await asUser(actor, (q) => q<{ ok: boolean }>("select public.remove_cohort_member($1) as ok", [memberId]));
    return r?.ok === true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

/** People the leader removed. Row-level security shows the list to the leader only. */
export async function listRemovedMembers(actor: Actor, cohortId: unknown): Promise<RemovedMember[]> {
  if (!actor || !isUuid(cohortId)) return [];
  try {
    return await asUser(actor, (q) =>
      q<RemovedMember>("select id, alias, removed_at from public.cohort_removals where cohort_id = $1 order by removed_at desc", [cohortId])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

/** Let someone who was removed join again, if they still have the code. */
export async function allowBack(actor: Actor, removalId: unknown): Promise<boolean> {
  if (!actor || !isUuid(removalId)) return false;
  try {
    const rows = await asUser(actor, (q) => q("delete from public.cohort_removals where id = $1 returning id", [removalId]));
    return rows.length > 0;
  } catch (err) {
    publicError(err);
    return false;
  }
}

/** A new code for a cohort whose old one has been passed around. The old one stops working. */
export async function changeCohortCode(actor: Actor, cohortId: unknown): Promise<string | null> {
  if (!actor || !isUuid(cohortId)) return null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const rows = await asUser(actor, (q) =>
        q<{ code: string }>("update public.cohorts set code = $2 where id = $1 and leader_id = $3 returning code", [cohortId, newCode(), actor.id])
      );
      return rows[0]?.code ?? null;
    } catch (err) {
      if (isCodeCollision(err)) continue;
      publicError(err);
      return null;
    }
  }
  return null;
}
