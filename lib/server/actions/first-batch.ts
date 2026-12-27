"use server";

// Server actions for invitations, feedback and the admin overview.
// Queries and checks live in lib/server/data/first-batch.ts.
import * as data from "@/lib/server/data/first-batch";
import { currentActor } from "@/lib/server/session";
import { takeByAddress, waitText } from "@/lib/server/limits";
import { headers } from "next/headers";

/** These two need no account, so they are limited by a hashed network address. */
async function tooMany(scope: string, limit: number) {
  const r = await takeByAddress(await headers(), scope, limit, 60 * 60);
  return r.ok ? null : { ok: false, error: `That's a lot from one network. Please try again in ${waitText(r.retryAfterSec)}.` };
}

export async function requestInviteAction(email: string, note?: string) {
  const stop = await tooMany("ask-invite", 10);
  if (stop) return stop;
  return data.requestInvite(await currentActor(), email, note);
}
export async function submitFeedbackAction(input: { kind?: string; body: string; page?: string; contact?: string }) {
  const stop = await tooMany("feedback", 20);
  if (stop) return stop;
  return data.submitFeedback(await currentActor(), input);
}
export async function isAdminAction() {
  return data.isAdmin(await currentActor());
}
export async function adminOverviewAction() {
  return data.adminOverview(await currentActor());
}
export async function listInvitesAction() {
  return data.listInvites(await currentActor());
}
export async function listInviteRequestsAction() {
  return data.listInviteRequests(await currentActor());
}
export async function addInvitesAction(emails: string, note?: string, sendEmails?: boolean) {
  return data.addInvites(await currentActor(), emails, note, sendEmails);
}
export async function removeInviteAction(email: string) {
  return data.removeInvite(await currentActor(), email);
}
export async function dismissInviteRequestAction(email: string) {
  return data.dismissInviteRequest(await currentActor(), email);
}
export async function listFeedbackAction(status: string = "all", limit = 200) {
  return data.listFeedback(await currentActor(), status, limit);
}
export async function setFeedbackStatusAction(id: string, status: string) {
  return data.setFeedbackStatus(await currentActor(), id, status);
}
export async function deleteFeedbackAction(id: string) {
  return data.deleteFeedback(await currentActor(), id);
}
export async function createInviteCodeAction(input: { note?: string; maxUses?: number; days?: number }) {
  return data.createInviteCode(await currentActor(), input);
}
export async function listInviteCodesAction() {
  return data.listInviteCodes(await currentActor());
}
export async function revokeInviteCodeAction(id: string) {
  return data.revokeInviteCode(await currentActor(), id);
}
export async function listStaffAction() {
  return data.listStaff(await currentActor());
}
export async function setStaffRoleAction(handle: string, role: "admin" | "moderator" | null) {
  return data.setStaffRole(await currentActor(), handle, role);
}
