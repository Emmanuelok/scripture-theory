"use server";

// Server actions for reporting, blocking and moderating: thin wrappers that
// attach the signed-in person. The checks live in lib/server/data/safety.ts
// and db/migrations/0014_moderation.sql.
import * as data from "@/lib/server/data/safety";
import { currentActor } from "@/lib/server/session";
import type { ItemKind } from "@/lib/safety";

export async function reportItemAction(kind: ItemKind, id: string, reason: string, note?: string) {
  return data.reportItem(await currentActor(), kind, id, reason, note);
}
export async function blockAuthorAction(kind: ItemKind | "member", id: string) {
  return data.blockAuthor(await currentActor(), kind, id);
}
export async function listBlockedAction() {
  return data.listBlocked(await currentActor());
}
export async function unblockAction(id: string) {
  return data.unblock(await currentActor(), id);
}
export async function unhidePostsAction() {
  return data.unhidePosts(await currentActor());
}
export async function isModeratorAction() {
  return data.isModerator(await currentActor());
}
export async function moderationQueueAction(state: string, kind: string, limit = 100) {
  return data.moderationQueue(await currentActor(), state, kind, limit);
}
export async function decideItemAction(kind: ItemKind, id: string, decision: string, reason?: string) {
  return data.decideItem(await currentActor(), kind, id, decision, reason);
}
export async function moderationLogAction(limit = 100) {
  return data.moderationLog(await currentActor(), limit);
}
export async function moderationCountsAction() {
  return data.moderationCounts(await currentActor());
}
