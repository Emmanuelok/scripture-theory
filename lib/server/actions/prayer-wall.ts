"use server";

// Server actions for the Prayer Wall: thin wrappers that attach the
// signed-in person. The queries and checks live in lib/server/data.
import * as data from "@/lib/server/data/prayer-wall";
import { currentActor } from "@/lib/server/session";

export async function listRequestsAction(opts: { limit?: number; language?: string; status?: "open" | "answered" } = {}) {
  return data.listRequests(await currentActor(), opts);
}
export async function listMyRequestsAction() {
  return data.listMyRequests(await currentActor());
}
export async function listMyIntercessionsAction() {
  return data.listMyIntercessions(await currentActor());
}
export async function submitRequestAction(input: { body: string; alias?: string; language?: string; anonymous?: boolean }) {
  return data.submitRequest(await currentActor(), input);
}
export async function editRequestAction(
  id: string,
  input: { body: string; alias?: string; language?: string; anonymous?: boolean }
) {
  return data.editRequest(await currentActor(), id, input);
}
export async function deleteRequestAction(id: string) {
  return data.deleteRequest(await currentActor(), id);
}
export async function markAnsweredAction(id: string, answered = true) {
  return data.markAnswered(await currentActor(), id, answered);
}
export async function prayForAction(requestId: string) {
  return data.prayFor(await currentActor(), requestId);
}
export async function flagRequestAction(requestId: string, reason: string) {
  return data.flagRequest(await currentActor(), requestId, reason);
}
export async function listPrayedIdsAction() {
  return data.listPrayedIds(await currentActor());
}
export async function adminListPrayerRequestsAction(status: string, limit = 100) {
  return data.adminListPrayerRequests(await currentActor(), status, limit);
}
export async function adminListFlagReasonsAction(requestId: string) {
  return data.adminListFlagReasons(await currentActor(), requestId);
}
export async function adminSetRequestStatusAction(id: string, status: string) {
  return data.adminSetRequestStatus(await currentActor(), id, status);
}
export async function adminDeleteRequestAction(id: string) {
  return data.adminDeleteRequest(await currentActor(), id);
}
