"use server";

// Server actions for the pastor tools: thin wrappers that attach the
// signed-in person. The queries and checks live in lib/server/data/pastor.ts.
import * as data from "@/lib/server/data/pastor";
import { currentActor } from "@/lib/server/session";
import type { ClaimInput, ClaimPatch, IntroRequest, SubmitIntroInput } from "@/lib/pastor";

export async function listMyClaimsAction() {
  return data.listMyClaims(await currentActor());
}
export async function createClaimAction(patch: ClaimInput) {
  return data.createClaim(await currentActor(), patch);
}
export async function updateClaimAction(id: string, patch: ClaimPatch) {
  return data.updateClaim(await currentActor(), id, patch);
}
export async function deleteClaimAction(id: string) {
  return data.deleteClaim(await currentActor(), id);
}
export async function submitIntroRequestAction(input: SubmitIntroInput) {
  return data.submitIntroRequest(await currentActor(), input);
}
export async function listMyIntroRequestsAction() {
  return data.listMyIntroRequests(await currentActor());
}
export async function listIncomingIntroRequestsAction() {
  return data.listIncomingIntroRequests(await currentActor());
}
export async function updateIntroStatusAction(id: string, status: IntroRequest["status"], note?: string) {
  return data.updateIntroStatus(await currentActor(), id, status, note);
}
export async function listEventsForRequestAction(id: string) {
  return data.listEventsForRequest(await currentActor(), id);
}
export async function withdrawIntroRequestAction(id: string) {
  return data.withdrawIntroRequest(await currentActor(), id);
}
export async function adminListClaimsAction(status: string) {
  return data.adminListClaims(await currentActor(), status);
}
export async function adminReviewClaimAction(id: string, decision: string, reason?: string) {
  return data.adminReviewClaim(await currentActor(), id, decision, reason);
}
