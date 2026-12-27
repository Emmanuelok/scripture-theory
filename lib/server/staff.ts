import "server-only";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { asSystem, type Query } from "@/lib/server/db";

/**
 * How the first administrator gets in when nobody has an email address.
 *
 * The operator sets two variables and deploys:
 *   ADMIN_HANDLES     the handle (or handles) that will be admins
 *   ADMIN_CLAIM_CODE  a one-time code of at least 16 characters
 *
 * scripts/db-migrate.mjs sets those handles aside and stores a scrypt hash of
 * the code. From then on:
 *   - nobody can register a set-aside handle without the code, and someone
 *     who tries is told only that the name isn't available;
 *   - an account that already has the handle gets nothing until its owner
 *     signs in and enters the code, so a stranger who took the name first
 *     does not become an admin when the operator lists it later;
 *   - the code works once per handle, and is erased when it is used.
 *
 * Once signed in, an admin can make other accounts admins or moderators.
 */

// Compared against when there is nothing real to compare, so a wrong handle
// takes as long to answer as a wrong code.
let decoy: Promise<string> | null = null;
export function decoyHash(): Promise<string> {
  return (decoy ??= hashPassword("nothing opens this"));
}

export async function matches(hash: string | null | undefined, value: string): Promise<boolean> {
  const ok = await verifyPassword({ hash: hash || (await decoyHash()), password: value });
  return Boolean(hash) && ok;
}

/** Is this handle set aside for an administrator, claimed or not? */
export async function isSetAside(key: string): Promise<boolean> {
  const rows = await asSystem((q) => q("select 1 from identity.admin_handles where handle = $1", [key]));
  return rows.length > 0;
}

export async function adminCodeOpens(key: string, code: unknown): Promise<boolean> {
  const rows = await asSystem((q) =>
    q<{ code_hash: string | null }>(
      "select code_hash from identity.admin_handles where handle = $1 and claimed_at is null",
      [key]
    )
  );
  const typed = typeof code === "string" && code.length <= 200 ? code.trim() : "";
  return matches(rows[0]?.code_hash, typed);
}

/** Spend the code and give the role, in the caller's transaction. False when someone else got there first. */
export async function completeAdminClaim(q: Query, userId: string, key: string, label: string): Promise<boolean> {
  const rows = await q(
    `update identity.admin_handles set claimed_by = $2, claimed_at = now(), code_hash = null
      where handle = $1 and claimed_at is null and code_hash is not null returning handle`,
    [key, userId]
  );
  if (!rows.length) return false;
  await q(
    `insert into public.staff_roles (user_id, role, label) values ($1, 'admin', $2)
     on conflict (user_id) do update set role = 'admin', label = excluded.label, granted_at = now()`,
    [userId, label]
  );
  return true;
}
