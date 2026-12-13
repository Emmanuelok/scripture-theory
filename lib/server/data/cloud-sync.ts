import "server-only";
import { asUser, dbConfigured, DbNotConfiguredError, publicError, type Actor } from "@/lib/server/db";
import type { CloudRead } from "@/lib/cloud-sync";
import { pickSyncKeys } from "@/lib/sync-keys";
import type { Profile } from "@/lib/profile";

/**
 * The cloud copy of each person's on-device profile: one JSONB row per
 * person in public.profiles (db/migrations/0001_profiles.sql). Both
 * functions run as the person asking and only ever name their own id, and
 * the row-level security in 0001 also limits every role to its own row.
 * There is no admin access to this table.
 */

type Result = { ok: boolean; error?: string };

// Server actions already refuse request bodies over Next's limit (1 MB
// unless next.config.js raises it). This second check keeps a single row
// bounded if that limit is ever lifted.
const MAX_PROFILE_BYTES = 4_000_000;

const SIGN_IN = "Please sign in first.";
const NOT_SAVED = "Your profile couldn't be synced. It's still saved on this device.";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

/**
 * Read this person's cloud copy. `{ ok: true, cloud: null }` means there is
 * no copy yet; `{ ok: false }` means we couldn't find out.
 */
export async function readCloudProfile(actor: Actor): Promise<CloudRead> {
  if (!dbConfigured()) return { ok: false, error: publicError(new DbNotConfiguredError()) };
  if (!actor) return { ok: false, error: SIGN_IN };
  try {
    const rows = await asUser(actor, (q) =>
      q<{ data: Partial<Profile> | null; updated_at: string }>(
        "select data, updated_at from public.profiles where user_id = $1",
        [actor.id]
      )
    );
    const row = rows[0];
    if (!row) return { ok: true, cloud: null };
    const stored = isPlainObject(row.data) ? row.data : {};
    return { ok: true, cloud: { profile: pickSyncKeys(stored), updatedAt: row.updated_at } };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/**
 * Replace this person's cloud copy with `data` (the syncable part of their
 * profile, chosen on the device, minus the Secret Place), creating the row
 * on first use.
 */
export async function pushCloudProfile(actor: Actor, data: unknown): Promise<Result> {
  if (!dbConfigured()) return { ok: false, error: publicError(new DbNotConfiguredError()) };
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isPlainObject(data)) return { ok: false, error: NOT_SAVED };
  // Keep only the keys sync is allowed to carry (lib/sync-keys.ts). The
  // Secret Place never leaves the device (see /privacy): the browser
  // doesn't send it, and this keeps it, or anything else unexpected, out of
  // the database even if an older or modified client sends it.
  const toStore = pickSyncKeys(data);
  let json: string;
  try {
    json = JSON.stringify(toStore);
  } catch {
    return { ok: false, error: NOT_SAVED };
  }
  if (Buffer.byteLength(json, "utf8") > MAX_PROFILE_BYTES) {
    return { ok: false, error: "Your profile is too large to sync. It's still saved on this device." };
  }
  try {
    // updated_at is set by the database clock here and by the
    // profiles_touch_updated_at trigger on every later update.
    await asUser(actor, (q) =>
      q(
        `insert into public.profiles (user_id, data, updated_at)
         values ($1, $2::jsonb, now())
         on conflict (user_id) do update
           set data = excluded.data, updated_at = excluded.updated_at`,
        [actor.id, json]
      )
    );
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, NOT_SAVED) };
  }
}
