"use server";

// Server actions for invitations, feedback and the admin overview.
// Queries and checks live in lib/server/data/first-batch.ts.
import * as data from "@/lib/server/data/first-batch";
import { currentActor } from "@/lib/server/session";

export async function requestInviteAction(email: string, note?: string) {
  return data.requestInvite(await currentActor(), email, note);
}
export async function submitFeedbackAction(input: { kind?: string; body: string; page?: string; contact?: string }) {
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
