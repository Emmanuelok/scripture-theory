import "server-only";
import { asUser, dbConfigured, DbNotConfiguredError, publicError, type Actor } from "@/lib/server/db";
import { isWrappedKey } from "@/lib/server/handle-accounts";
import type { CloudCopy, CloudDoc, CloudRead, KindChoice, PushResult } from "@/lib/cloud-sync";
import { ORDINARY_KINDS, PRIVATE_KINDS, isPrivateKind, isSyncKey, pickSyncKeys, type SyncKey } from "@/lib/sync-keys";
import { cleanMarks } from "@/lib/sync-merge";
import { isSealed, type Sealed } from "@/lib/vault";
import type { Profile } from "@/lib/profile";

/**
 * The cloud copy of each person's on-device profile: one row per person in
 * public.profiles (0001, 0016). Every function runs as the person asking and
 * only ever names their own id, and row-level security limits every role to
 * its own row. There is no admin access to this table.
 *
 * What is kept is decided here, whatever a client sends:
 *   - ordinary kinds the person chose to carry, as they are;
 *   - private kinds they chose, only as ciphertext this server can't open;
 *   - never the Secret Place, and never a private kind in plain text.
 */

type Result = { ok: boolean; error?: string };

const MAX_PROFILE_BYTES = 4_000_000;

const SIGN_IN = "Please sign in first.";
const NOT_SAVED = "Your profile couldn't be synced. It's still saved on this device.";
const TOO_LARGE = "Your profile is too large to sync. It's still saved on this device.";

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

function cleanChoice(v: unknown): KindChoice | null {
  if (!isPlainObject(v) || !Array.isArray(v.list) || typeof v.at !== "string" || !ISO.test(v.at)) return null;
  return { list: [...new Set(v.list.filter(isSyncKey))], at: v.at };
}

function cleanLocked(v: unknown, kinds: readonly string[]): Record<string, Sealed> {
  const out: Record<string, Sealed> = {};
  if (!isPlainObject(v)) return out;
  for (const k of PRIVATE_KINDS) {
    const s = v[k];
    if (kinds.includes(k) && isSealed(s)) out[k] = { iv: s.iv, ct: s.ct };
  }
  return out;
}

type Row = { data: unknown; marks: unknown; kinds: unknown; locked: unknown; rev: number; updated_at: string; wrapped: string | null };

function toCopy(row: Row): CloudCopy {
  const data = isPlainObject(row.data) ? row.data : {};
  const choice = cleanChoice(row.kinds);
  // Records synced before private kinds were locked. Handed back once so the
  // person keeps them; the next save replaces the row without them.
  const old: Record<string, unknown> = {};
  for (const k of PRIVATE_KINDS) if (data[k] !== undefined) old[k] = data[k];
  return {
    profile: pickSyncKeys(data),
    marks: cleanMarks(row.marks, ORDINARY_KINDS),
    kinds: choice,
    locked: cleanLocked(row.locked, PRIVATE_KINDS),
    lockedKey: row.wrapped,
    ...(Object.keys(old).length ? { unlocked: old as Partial<Profile> } : {}),
    rev: row.rev,
    updatedAt: row.updated_at,
  };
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
      q<Row>(
        `select p.data, p.marks, p.kinds, p.locked, p.rev, p.updated_at,
                (select k.wrapped from public.sync_keys k where k.user_id = $1) as wrapped
           from public.profiles p where p.user_id = $1`,
        [actor.id]
      )
    );
    return { ok: true, cloud: rows[0] ? toCopy(rows[0]) : null };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/**
 * Save a new version. `doc.rev` is the version the device started from (null
 * for none). If someone else has saved since, nothing is written and the
 * answer is `conflict`, so the device can bring the two together and try again.
 */
export async function pushCloudProfile(actor: Actor, raw: unknown): Promise<PushResult> {
  if (!dbConfigured()) return { ok: false, error: publicError(new DbNotConfiguredError()) };
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isPlainObject(raw) || !isPlainObject(raw.profile)) return { ok: false, error: NOT_SAVED };
  const base = raw.rev;
  if (base !== null && !(typeof base === "number" && Number.isSafeInteger(base) && base >= 0)) return { ok: false, error: NOT_SAVED };
  const choice = cleanChoice(raw.kinds);
  if (!choice) return { ok: false, error: NOT_SAVED };
  const ordinary: SyncKey[] = choice.list.filter((k) => !isPrivateKind(k));

  let params: string[];
  try {
    params = [
      pickSyncKeys(raw.profile, ordinary),
      cleanMarks(raw.marks, ordinary),
      choice,
      cleanLocked(raw.locked, choice.list),
    ].map((v) => JSON.stringify(v));
  } catch {
    return { ok: false, error: NOT_SAVED };
  }
  if (params.reduce((n, s) => n + Buffer.byteLength(s, "utf8"), 0) > MAX_PROFILE_BYTES) return { ok: false, error: TOO_LARGE };

  try {
    const rows = await asUser(actor, (q) =>
      base === null
        ? q<{ rev: number }>(
            `insert into public.profiles (user_id, data, marks, kinds, locked, rev)
             values ($1, $2::jsonb, $3::jsonb, $4::jsonb, $5::jsonb, 1)
             on conflict (user_id) do nothing returning rev`,
            [actor.id, ...params]
          )
        : q<{ rev: number }>(
            `update public.profiles set data = $2::jsonb, marks = $3::jsonb, kinds = $4::jsonb, locked = $5::jsonb, rev = rev + 1
              where user_id = $1 and rev = $6 returning rev`,
            [actor.id, ...params, base]
          )
    );
    return rows[0] ? { ok: true, rev: rows[0].rev } : { ok: false, conflict: true, error: "Another device saved at the same moment." };
  } catch (err) {
    return { ok: false, error: publicError(err, NOT_SAVED) };
  }
}

/**
 * Remove everything sync has saved for this person, and record that nothing
 * is carried from now on, so their other devices stop sending too.
 */
export async function clearCloudProfile(actor: Actor): Promise<Result> {
  if (!dbConfigured()) return { ok: false, error: publicError(new DbNotConfiguredError()) };
  if (!actor) return { ok: false, error: SIGN_IN };
  try {
    await asUser(actor, async (q) => {
      await q(
        `insert into public.profiles (user_id, data, kinds, rev) values ($1, '{}', $2::jsonb, 1)
         on conflict (user_id) do update
           set data = '{}', marks = '{}', locked = '{}', kinds = excluded.kinds, rev = profiles.rev + 1`,
        [actor.id, JSON.stringify({ list: [], at: new Date().toISOString() } satisfies KindChoice)]
      );
      await q("delete from public.sync_keys where user_id = $1", [actor.id]);
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** The locked copy of this person's vault key, which only their recovery key opens. */
export async function readLockedKey(actor: Actor): Promise<{ ok: true; wrapped: string | null } | { ok: false; error: string }> {
  if (!actor) return { ok: false, error: SIGN_IN };
  try {
    const rows = await asUser(actor, (q) => q<{ wrapped: string }>("select wrapped from public.sync_keys where user_id = $1", [actor.id]));
    return { ok: true, wrapped: rows[0]?.wrapped ?? null };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/**
 * Store a locked vault key. Without `replacing`, an existing one is kept and
 * returned, so two devices setting up at once end with the same key. With it,
 * the write happens only if the stored copy is still the one given.
 */
export async function saveLockedKey(
  actor: Actor,
  wrapped: unknown,
  replacing?: unknown
): Promise<{ ok: true; wrapped: string } | { ok: false; error: string }> {
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isWrappedKey(wrapped)) return { ok: false, error: NOT_SAVED };
  try {
    const rows = await asUser(actor, async (q) => {
      if (isWrappedKey(replacing)) {
        await q("update public.sync_keys set wrapped = $2, updated_at = now() where user_id = $1 and wrapped = $3", [actor.id, wrapped, replacing]);
      } else {
        await q("insert into public.sync_keys (user_id, wrapped) values ($1, $2) on conflict (user_id) do nothing", [actor.id, wrapped]);
      }
      return q<{ wrapped: string }>("select wrapped from public.sync_keys where user_id = $1", [actor.id]);
    });
    return rows[0] ? { ok: true, wrapped: rows[0].wrapped } : { ok: false, error: NOT_SAVED };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export type { CloudDoc };
