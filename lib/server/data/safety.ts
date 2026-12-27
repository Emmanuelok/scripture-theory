import "server-only";
import { asUser, publicError, type Actor } from "@/lib/server/db";
import { int, isUuid, oneOf, text } from "@/lib/server/validate";
import { ITEM_KINDS, REPORT_REASONS, type BlockedPerson, type ItemKind, type LogEntry, type QueueItem, type QueueState } from "@/lib/safety";

/**
 * Reporting, blocking and the moderation queue. The rules live in
 * db/migrations/0014_moderation.sql: who may report what, when three reports
 * take something down, what a block hides, and the log of each decision.
 */

type Result = { ok: boolean; error?: string };

const SIGN_IN = "Please sign in first.";
const UNKNOWN = "We couldn't find that. It may have been taken down already.";
const kindOf = (v: unknown): ItemKind | null => ((ITEM_KINDS as readonly unknown[]).includes(v) ? (v as ItemKind) : null);

export async function reportItem(actor: Actor, kind: unknown, id: unknown, reason: unknown, note?: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  const k = kindOf(kind);
  if (!k || !isUuid(id)) return { ok: false, error: UNKNOWN };
  const why = REPORT_REASONS.some((r) => r.key === reason) ? (reason as string) : "other";
  try {
    await asUser(actor, (q) => q("select public.report_item($1, $2, $3, $4)", [k, id, why, text(note, 300)]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err, "We couldn't send your report. Please try again.") };
  }
}

/**
 * Block whoever posted this. `hid` says what is hidden now: everything they
 * post under that name, or, for a post without a name, only that post.
 * `kind` may also be "member", for someone in one of your groups.
 */
export async function blockAuthor(
  actor: Actor,
  kind: unknown,
  id: unknown
): Promise<{ ok: boolean; hid?: "person" | "item"; error?: string }> {
  if (!actor) return { ok: false, error: SIGN_IN };
  const k = kind === "member" ? "member" : kindOf(kind);
  if (!k || !isUuid(id)) return { ok: false, error: UNKNOWN };
  try {
    const [r] = await asUser(actor, (q) => q<{ hid: "person" | "item" }>("select public.block_author($1, $2) as hid", [k, id]));
    return { ok: true, hid: r?.hid };
  } catch (err) {
    return { ok: false, error: publicError(err, "That didn't work. Please try again.") };
  }
}

export async function listBlocked(actor: Actor): Promise<{ people: BlockedPerson[]; hiddenPosts: number }> {
  if (!actor) return { people: [], hiddenPosts: 0 };
  try {
    return await asUser(actor, async (q) => {
      const people = await q<BlockedPerson>("select id, label, created_at from public.blocks order by created_at desc limit 500");
      const [m] = await q<{ n: number }>("select count(*) as n from public.muted_items");
      return { people, hiddenPosts: m?.n ?? 0 };
    });
  } catch (err) {
    publicError(err);
    return { people: [], hiddenPosts: 0 };
  }
}

export async function unblock(actor: Actor, id: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  if (!isUuid(id)) return { ok: false, error: UNKNOWN };
  try {
    await asUser(actor, (q) => q("delete from public.blocks where id = $1", [id]));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

/** Bring back every single post this person hid for themselves. */
export async function unhidePosts(actor: Actor): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  try {
    await asUser(actor, (q) => q("delete from public.muted_items"));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

// ── Moderators ────────────────────────────────────────────────────

export async function isModerator(actor: Actor): Promise<boolean> {
  if (!actor) return false;
  try {
    const [r] = await asUser(actor, (q) => q<{ ok: boolean }>("select public.is_moderator() as ok"));
    return r?.ok === true;
  } catch (err) {
    publicError(err);
    return false;
  }
}

/** Everything that needs a look, of every kind. Never an account id, a city or contact details. */
export async function moderationQueue(actor: Actor, state: unknown, kind: unknown, limit?: unknown): Promise<QueueItem[]> {
  if (!actor) return [];
  const s: QueueState = oneOf(state, ["waiting", "shown", "hidden", "all"] as const, "waiting");
  try {
    return await asUser(actor, (q) =>
      q<QueueItem>("select * from public.mod_queue($1, $2, $3)", [s, kindOf(kind) ?? "all", int(limit, 1, 500, 100)])
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function decideItem(actor: Actor, kind: unknown, id: unknown, decision: unknown, reason?: unknown): Promise<Result> {
  if (!actor) return { ok: false, error: SIGN_IN };
  const k = kindOf(kind);
  if (!k || !isUuid(id)) return { ok: false, error: UNKNOWN };
  const d = oneOf(decision, ["show", "hide", "wait", "answered", "delete"] as const, "wait");
  if (d !== decision) return { ok: false, error: "That isn't a decision we know." };
  try {
    const [r] = await asUser(actor, (q) =>
      q<{ found: boolean }>("select public.mod_decide($1, $2, $3, $4) as found", [k, id, d, text(reason, 500)])
    );
    return r?.found ? { ok: true } : { ok: false, error: UNKNOWN };
  } catch (err) {
    return { ok: false, error: publicError(err) };
  }
}

export async function moderationLog(actor: Actor, limit?: unknown): Promise<LogEntry[]> {
  if (!actor) return [];
  try {
    // Row-level security returns nothing to anyone who isn't a moderator.
    return await asUser(actor, (q) =>
      q<LogEntry>(
        "select id, at, moderator, action, kind, item_id, reason from public.mod_log order by at desc, id desc limit $1",
        [int(limit, 1, 500, 100)]
      )
    );
  } catch (err) {
    publicError(err);
    return [];
  }
}

export async function moderationCounts(actor: Actor): Promise<{ kind: ItemKind; waiting: number; reported: number; hidden: number }[]> {
  if (!actor) return [];
  try {
    return await asUser(actor, (q) => q("select kind, waiting, reported, hidden from public.mod_counts()"));
  } catch (err) {
    publicError(err);
    return [];
  }
}
