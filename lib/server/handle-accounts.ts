import "server-only";
import { randomUUID } from "node:crypto";
import type { BetterAuthPlugin } from "better-auth";
import {
  APIError,
  createAuthEndpoint,
  createAuthMiddleware,
  formCsrfMiddleware,
  sensitiveSessionMiddleware,
} from "better-auth/api";
import { deleteSessionCookie, setSessionCookie } from "better-auth/cookies";
import { hashPassword } from "better-auth/crypto";
import { asSystem } from "@/lib/server/db";
import { addressFrom, forget, take, waitText } from "@/lib/server/limits";
import { adminCodeOpens, completeAdminClaim, isSetAside, matches } from "@/lib/server/staff";
import { inviteOnly } from "@/lib/server/auth-config";
import { PLACEHOLDER_DOMAIN, checkHandle, handleKey, isPlaceholderEmail, passphraseProblem } from "@/lib/handles";
import { isRecoveryProof } from "@/lib/recovery-key";
import { isUuid } from "@/lib/server/validate";
import { normalizeInviteCode } from "@/lib/invite-code";

/**
 * Accounts with a chosen name and a passphrase, no email address needed.
 *
 * Signing in uses Better Auth's own username plugin. This plugin adds the
 * parts it doesn't have: a sign-up that never asks for an address, recovery
 * keys, passphrase rules, a list of signed-in devices that never exposes a
 * session token, the 16-and-over confirmation, invitation codes and the
 * first administrator's claim.
 *
 * Everything here answers in plain sentences, because the messages are shown
 * to people as they are.
 */

const MINUTE = 60;
const HOUR = 60 * MINUTE;

export const SIGN_UP_PATH = "/handle/sign-up";

const NO_MATCH = "That name and recovery key don't match. Please check both and try again.";
const NOT_AVAILABLE = "That name isn't available. Please choose another.";
const WRONG_PASSPHRASE = "That passphrase isn't right. Please try again.";

function refuse(status: "BAD_REQUEST" | "UNAUTHORIZED" | "FORBIDDEN" | "CONFLICT" | "NOT_FOUND", code: string, message: string): never {
  throw new APIError(status, { code, message });
}

function tooMany(sec: number): never {
  throw new APIError("TOO_MANY_REQUESTS", {
    code: "TOO_MANY_TRIES",
    message: `Too many tries. Please wait ${waitText(sec)} and try again.`,
  });
}

async function limit(scope: string, who: string, max: number, windowSec: number) {
  const r = await take(scope, who, max, windowSec);
  if (!r.ok) tooMany(r.retryAfterSec);
}

const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const str = (v: unknown, max = 400) => (typeof v === "string" && v.length <= max ? v : "");
const address = (h: Headers | undefined) => (h ? addressFrom(h) : "unknown");

/** Use one place on an invitation code. Returns its id, so it can be given back if sign-up then fails. */
async function spendInvite(code: string): Promise<string | null> {
  const rows = await asSystem((q) =>
    q<{ id: string }>(
      `update public.invite_codes set uses = uses + 1
        where code = $1 and revoked_at is null and uses < max_uses
          and (expires_at is null or expires_at > now())
        returning id`,
      [code]
    )
  );
  return rows[0]?.id ?? null;
}

async function returnInvite(id: string | null) {
  if (!id) return;
  await asSystem((q) => q("update public.invite_codes set uses = greatest(0, uses - 1) where id = $1", [id])).catch(() => {});
}

export type AccountStatus = {
  handle: string | null;
  hasPassphrase: boolean;
  hasRecoveryKey: boolean;
  recoveryKeyMadeAt: string | null;
  ageConfirmed: boolean;
  role: "admin" | "moderator" | null;
  /** This handle is set aside for an admin and is waiting for its code. */
  canClaimAdmin: boolean;
};

export function handleAccounts() {
  return {
    id: "handle-accounts",
    hooks: {
      before: [
        {
          // Count tries per name as well as per address (the address limit is
          // in auth.ts), so a guess spread over many addresses still stops.
          matcher: (ctx) => ctx.path === "/sign-in/username",
          handler: createAuthMiddleware(async (ctx) => {
            const key = handleKey(str(record(ctx.body).username, 200));
            await limit("sign-in:name+address", `${key}\n${address(ctx.headers)}`, 10, 15 * MINUTE);
            await limit("sign-in:name", key, 60, 15 * MINUTE);
          }),
        },
        {
          // Deleting an account that has a passphrase needs the passphrase,
          // so a phone left open on a table can't be used to do it.
          matcher: (ctx) => ctx.path === "/delete-user",
          handler: createAuthMiddleware({ use: [sensitiveSessionMiddleware] }, async (ctx) => {
            const userId = ctx.context.session.user.id;
            const account = await ctx.context.internalAdapter.findCredentialAccount(userId);
            if (account?.password && !str(record(ctx.body).password, 400)) {
              refuse("BAD_REQUEST", "PASSPHRASE_NEEDED", "Please enter your passphrase to delete your account.");
            }
            await limit("check-passphrase", userId, 10, 15 * MINUTE);
          }),
        },
      ],
      after: [
        {
          matcher: (ctx) => ctx.path === "/sign-in/username",
          handler: createAuthMiddleware(async (ctx) => {
            if (!ctx.context.newSession) return;
            const key = handleKey(str(record(ctx.body).username, 200));
            await forget("sign-in:name+address", `${key}\n${address(ctx.headers)}`).catch(() => {});
          }),
        },
      ],
    },
    endpoints: {
      handleSignUp: createAuthEndpoint(
        SIGN_UP_PATH,
        { method: "POST", use: [formCsrfMiddleware], requireHeaders: true },
        async (ctx) => {
          const body = record(ctx.body);
          const checked = checkHandle(body.handle, { allowReserved: true });
          if (!checked.ok) refuse("BAD_REQUEST", "BAD_NAME", checked.error);
          const { key, display } = checked;
          const passphrase = str(body.passphrase);
          const problem = passphraseProblem(passphrase, key);
          if (problem) refuse("BAD_REQUEST", "BAD_PASSPHRASE", problem);
          if (body.over16 !== true) {
            refuse("BAD_REQUEST", "AGE", "Accounts are for people aged 16 and over. Please tick the box if that's you.");
          }
          if (!isRecoveryProof(body.recoveryProof)) {
            refuse("BAD_REQUEST", "NO_RECOVERY_KEY", "Your recovery key couldn't be made. Please reload the page and try again.");
          }

          // A handle the operator set aside needs the one-time code. Anyone
          // else hears exactly what they'd hear for a name already taken.
          let admin = false;
          if (await isSetAside(key)) {
            if (!body.adminCode) refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);
            await limit("admin-code", address(ctx.headers), 5, HOUR);
            await limit("admin-code:all", "all", 30, HOUR);
            admin = await adminCodeOpens(key, body.adminCode);
            if (!admin) refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);
          } else if (!checkHandle(body.handle).ok) {
            refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);
          }

          const taken = await ctx.context.adapter.findOne({ model: "user", where: [{ field: "username", value: key }] });
          if (taken) refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);

          let inviteId: string | null = null;
          if (!admin && inviteOnly()) {
            await limit("invite-code", address(ctx.headers), 20, HOUR);
            const code = normalizeInviteCode(body.inviteCode);
            inviteId = code ? await spendInvite(code) : null;
            if (!inviteId) {
              refuse("FORBIDDEN", "INVITE_NEEDED", "New accounts need an invitation code for now. Please check the code and try again.");
            }
          }

          const passwordHash = await ctx.context.password.hash(passphrase);
          const proofHash = await hashPassword(body.recoveryProof);
          let userId: string | null = null;
          try {
            const user = await ctx.context.internalAdapter.createUser({
              name: display,
              // Better Auth needs something in this column. It can never
              // receive mail, says nothing about the person, and is random so
              // it can't be guessed or matched to a Google account.
              email: `${randomUUID()}@${PLACEHOLDER_DOMAIN}`,
              emailVerified: false,
              username: key,
              displayUsername: display,
            }, { method: "email-password" });
            if (!user) throw new Error("the account wasn't created");
            userId = user.id;
            await ctx.context.internalAdapter.linkAccount({
              userId: user.id,
              providerId: "credential",
              accountId: user.id,
              password: passwordHash,
            });
            await asSystem(async (q) => {
              await q("insert into identity.recovery_key (user_id, hash) values ($1, $2)", [user.id, proofHash]);
              await q("insert into identity.age_confirmation (user_id) values ($1)", [user.id]);
              if (admin && !(await completeAdminClaim(q, user.id, key, display))) throw new Error("already claimed");
            });
            const session = await ctx.context.internalAdapter.createSession(user.id, false);
            if (!session) throw new Error("no session");
            await setSessionCookie(ctx, { session, user });
            return ctx.json({ ok: true, handle: display, admin });
          } catch (err) {
            // Leave nothing half-made behind.
            if (userId) await ctx.context.internalAdapter.deleteUser(userId).catch(() => {});
            await returnInvite(inviteId);
            if (err instanceof APIError && /taken/i.test(err.message)) refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);
            if ((err as { code?: string })?.code === "23505") refuse("BAD_REQUEST", "NAME_TAKEN", NOT_AVAILABLE);
            if (err instanceof APIError) throw err;
            ctx.context.logger.error("sign-up failed", err instanceof Error ? err.message : err);
            throw new APIError("INTERNAL_SERVER_ERROR", { code: "FAILED", message: "We couldn't make your account. Please try again." });
          }
        }
      ),

      /**
       * Use the recovery key: sets a new passphrase, ends every session,
       * replaces the key and signs this device in. The answer for a name that
       * doesn't exist is the same, and takes as long, as for a wrong key.
       */
      handleRecover: createAuthEndpoint(
        "/handle/recover",
        { method: "POST", use: [formCsrfMiddleware], requireHeaders: true },
        async (ctx) => {
          const body = record(ctx.body);
          const key = handleKey(str(body.handle, 200));
          await limit("recover:address", address(ctx.headers), 10, 15 * MINUTE);
          await limit("recover:name", key, 30, HOUR);
          // Checked before the key, so these answers reveal nothing either.
          const passphrase = str(body.newPassphrase);
          const problem = passphraseProblem(passphrase, key);
          if (problem) refuse("BAD_REQUEST", "BAD_PASSPHRASE", problem);
          if (!isRecoveryProof(body.newRecoveryProof)) {
            refuse("BAD_REQUEST", "NO_RECOVERY_KEY", "A new recovery key couldn't be made. Please reload the page and try again.");
          }

          const [row] = await asSystem((q) =>
            q<{ user_id: string; hash: string }>(
              `select r.user_id, r.hash from identity.recovery_key r
                 join identity."user" u on u.id = r.user_id where u.username = $1`,
              [key]
            )
          );
          const proof = isRecoveryProof(body.recoveryProof) ? body.recoveryProof : "";
          if (!(await matches(row?.hash, proof))) refuse("UNAUTHORIZED", "NO_MATCH", NO_MATCH);

          const passwordHash = await ctx.context.password.hash(passphrase);
          const newHash = await hashPassword(body.newRecoveryProof);
          const done = await asSystem(async (q) => {
            // Matching on the old hash means one key can't be spent twice at once.
            const spent = await q(
              "update identity.recovery_key set hash = $3, created_at = now() where user_id = $1 and hash = $2 returning user_id",
              [row.user_id, row.hash, newHash]
            );
            if (!spent.length) return false;
            await q(
              `update identity."account" set "password" = $2, "updatedAt" = now()
                where "userId" = $1 and "providerId" = 'credential'`,
              [row.user_id, passwordHash]
            );
            await q(`delete from identity."session" where "userId" = $1`, [row.user_id]);
            return true;
          });
          if (!done) refuse("UNAUTHORIZED", "NO_MATCH", NO_MATCH);
          await forget("sign-in:name", key).catch(() => {});

          const user = await ctx.context.internalAdapter.findUserById(row.user_id);
          const session = user && (await ctx.context.internalAdapter.createSession(user.id, false));
          if (!user || !session) {
            throw new APIError("INTERNAL_SERVER_ERROR", {
              code: "SIGN_IN_AGAIN",
              message: "Your passphrase has been changed. Please sign in with the new one, then make a new recovery key.",
            });
          }
          await setSessionCookie(ctx, { session, user });
          return ctx.json({ ok: true });
        }
      ),

      /** Replace the recovery key, after entering the passphrase again. */
      handleNewRecoveryKey: createAuthEndpoint(
        "/handle/recovery-key",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const body = record(ctx.body);
          const userId = ctx.context.session.user.id;
          await limit("check-passphrase", userId, 10, 15 * MINUTE);
          if (!isRecoveryProof(body.recoveryProof)) {
            refuse("BAD_REQUEST", "NO_RECOVERY_KEY", "Your recovery key couldn't be made. Please reload the page and try again.");
          }
          const account = await ctx.context.internalAdapter.findCredentialAccount(userId);
          if (!(await matches(account?.password, str(body.passphrase)))) {
            refuse("BAD_REQUEST", "WRONG_PASSPHRASE", WRONG_PASSPHRASE);
          }
          const wrapped = isWrappedKey(body.wrappedKey) ? body.wrappedKey : null;
          const hash = await hashPassword(body.recoveryProof);
          const saved = await asSystem(async (q) => {
            const [vault] = await q("select 1 from public.sync_keys where user_id = $1 for update", [userId]);
            const [held] = await q("select 1 from public.profiles where user_id = $1 and locked <> '{}'::jsonb", [userId]);
            if (vault && held && !wrapped && body.clearLocked !== true) return false;
            await q(
              `insert into identity.recovery_key (user_id, hash) values ($1, $2)
               on conflict (user_id) do update set hash = excluded.hash, created_at = now()`,
              [userId, hash]
            );
            if (wrapped) {
              await q(
                `insert into public.sync_keys (user_id, wrapped) values ($1, $2)
                 on conflict (user_id) do update set wrapped = excluded.wrapped, updated_at = now()`,
                [userId, wrapped]
              );
            } else if (vault) {
              await q("delete from public.sync_keys where user_id = $1", [userId]);
              await q("update public.profiles set locked = '{}'::jsonb, rev = rev + 1 where user_id = $1", [userId]);
            }
            return true;
          });
          if (!saved) {
            refuse(
              "CONFLICT",
              "LOCKED_RECORDS",
              "Some of your synced records are locked with your current recovery key, and this device can't open them. Enter that key first, or choose to clear the locked copies."
            );
          }
          return ctx.json({ ok: true });
        }
      ),

      /** Is this the account's recovery key? Asked before it is used to lock synced records. */
      handleCheckRecoveryKey: createAuthEndpoint(
        "/handle/check-recovery-key",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const userId = ctx.context.session.user.id;
          await limit("check-recovery-key", userId, 10, 15 * MINUTE);
          const [row] = await asSystem((q) => q<{ hash: string }>("select hash from identity.recovery_key where user_id = $1", [userId]));
          const proof = record(ctx.body).recoveryProof;
          if (!(await matches(row?.hash, isRecoveryProof(proof) ? proof : ""))) {
            refuse("BAD_REQUEST", "NO_MATCH", "That isn't your current recovery key. Please check it and try again.");
          }
          return ctx.json({ ok: true });
        }
      ),

      handlePassphrase: createAuthEndpoint(
        "/handle/passphrase",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const body = record(ctx.body);
          const { user } = ctx.context.session;
          await limit("check-passphrase", user.id, 10, 15 * MINUTE);
          const account = await ctx.context.internalAdapter.findCredentialAccount(user.id);
          if (!account?.password) refuse("BAD_REQUEST", "NO_PASSPHRASE", "This account doesn't use a passphrase.");
          if (!(await matches(account.password, str(body.current)))) {
            refuse("BAD_REQUEST", "WRONG_PASSPHRASE", "Your current passphrase isn't right. Please try again.");
          }
          const next = str(body.next);
          const problem = passphraseProblem(next, (user as { username?: string | null }).username);
          if (problem) refuse("BAD_REQUEST", "BAD_PASSPHRASE", problem);
          const hash = await ctx.context.password.hash(next);
          const sessionId = ctx.context.session.session.id;
          await asSystem(async (q) => {
            await q(`update identity."account" set "password" = $2, "updatedAt" = now() where "id" = $1`, [account.id, hash]);
            // Whoever knew the old passphrase may be signed in somewhere.
            await q(`delete from identity."session" where "userId" = $1 and "id" <> $2`, [user.id, sessionId]);
          });
          return ctx.json({ ok: true });
        }
      ),

      /** Where this account is signed in: dates only, never a session token. */
      handleSessions: createAuthEndpoint(
        "/handle/sessions",
        { method: "GET", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const { user, session } = ctx.context.session;
          const rows = await asSystem((q) =>
            q<{ id: string; created: string; used: string }>(
              `select "id", "createdAt" as created, "updatedAt" as used from identity."session"
                where "userId" = $1 and "expiresAt" > now() order by "updatedAt" desc limit 100`,
              [user.id]
            )
          );
          return ctx.json({ sessions: rows.map((r) => ({ ...r, current: r.id === session.id })) });
        }
      ),

      /** End one other session by id, or every other session. */
      handleEndSessions: createAuthEndpoint(
        "/handle/sessions/end",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const { user, session } = ctx.context.session;
          const id = record(ctx.body).id;
          if (id !== undefined && !isUuid(id)) refuse("BAD_REQUEST", "UNKNOWN", "We couldn't find that session.");
          const rows = await asSystem((q) =>
            q(
              `delete from identity."session"
                where "userId" = $1 and "id" <> $2 and ($3::uuid is null or "id" = $3::uuid) returning "id"`,
              [user.id, session.id, id ?? null]
            )
          );
          return ctx.json({ ok: true, ended: rows.length });
        }
      ),

      /** Sign out here and everywhere else. */
      handleSignOutEverywhere: createAuthEndpoint(
        "/handle/sign-out-everywhere",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          await ctx.context.internalAdapter.deleteUserSessions(ctx.context.session.user.id);
          deleteSessionCookie(ctx);
          return ctx.json({ ok: true });
        }
      ),

      /** For people who came in with an email link or Google. Handle sign-up asks up front. */
      handleConfirmAge: createAuthEndpoint(
        "/handle/confirm-age",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          if (record(ctx.body).over16 !== true) {
            refuse("BAD_REQUEST", "AGE", "Accounts are for people aged 16 and over. Please tick the box if that's you.");
          }
          await asSystem((q) =>
            q("insert into identity.age_confirmation (user_id) values ($1) on conflict do nothing", [ctx.context.session.user.id])
          );
          return ctx.json({ ok: true });
        }
      ),

      /** Enter the operator's one-time code from an account whose handle was set aside. */
      handleClaimAdmin: createAuthEndpoint(
        "/handle/claim-admin",
        { method: "POST", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const user = ctx.context.session.user as { id: string; name: string; username?: string | null };
          await limit("admin-code", address(ctx.headers), 5, HOUR);
          await limit("admin-code:all", "all", 30, HOUR);
          const key = user.username ?? "";
          const opens = await adminCodeOpens(key, record(ctx.body).code);
          const done = opens && (await asSystem((q) => completeAdminClaim(q, user.id, key, user.name || key)));
          if (!done) refuse("FORBIDDEN", "WRONG_CODE", "That code didn't work for this account.");
          return ctx.json({ ok: true });
        }
      ),

      handleStatus: createAuthEndpoint(
        "/handle/status",
        { method: "GET", use: [sensitiveSessionMiddleware], requireHeaders: true },
        async (ctx) => {
          const { user } = ctx.context.session;
          const verifiedEmail = user.emailVerified && !isPlaceholderEmail(user.email) ? user.email.toLowerCase() : null;
          const [r] = await asSystem((q) =>
            q<{ handle: string | null; pass: boolean; key_at: string | null; age: boolean; role: AccountStatus["role"]; waiting: boolean }>(
              `select coalesce(u."displayUsername", u.username) as handle,
                      exists(select 1 from identity."account" a where a."userId" = u.id and a."providerId" = 'credential' and a."password" is not null) as pass,
                      (select created_at from identity.recovery_key k where k.user_id = u.id) as key_at,
                      exists(select 1 from identity.age_confirmation c where c.user_id = u.id) as age,
                      case when exists(select 1 from public.admin_emails e where e.email = $2) then 'admin'
                           else (select role from public.staff_roles s where s.user_id = u.id) end as role,
                      exists(select 1 from identity.admin_handles h where h.handle = u.username and h.claimed_at is null and h.code_hash is not null) as waiting
                 from identity."user" u where u.id = $1`,
              [user.id, verifiedEmail]
            )
          );
          const status: AccountStatus = {
            handle: r?.handle ?? null,
            hasPassphrase: Boolean(r?.pass),
            hasRecoveryKey: Boolean(r?.key_at),
            recoveryKeyMadeAt: r?.key_at ?? null,
            ageConfirmed: Boolean(r?.age),
            role: r?.role ?? null,
            canClaimAdmin: Boolean(r?.waiting) && r?.role !== "admin",
          };
          return ctx.json(status);
        }
      ),
    },
  } satisfies BetterAuthPlugin;
}

/** base64url text no longer than a wrapped 256-bit key needs (see lib/vault.ts). */
export function isWrappedKey(v: unknown): v is string {
  return typeof v === "string" && /^v1\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{64}$/.test(v);
}
