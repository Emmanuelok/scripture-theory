"use server";

// Server actions for cohorts: thin wrappers that attach the signed-in
// person. The queries and checks live in lib/server/data/cohorts.ts.
import * as data from "@/lib/server/data/cohorts";
import { currentActor } from "@/lib/server/session";

export async function createCohortAction(input: { name: string; description?: string; startsOn?: string; alias: string }) {
  return data.createCohort(await currentActor(), input);
}
export async function joinCohortAction(code: string, alias: string) {
  return data.joinCohort(await currentActor(), code, alias);
}
export async function leaveCohortAction(cohortId: string) {
  return data.leaveCohort(await currentActor(), cohortId);
}
export async function listMyCohortsAction() {
  return data.listMyCohorts(await currentActor());
}
export async function getCohortByCodeAction(code: string) {
  return data.getCohortByCode(await currentActor(), code);
}
export async function listCohortMembersAction(cohortId: string) {
  return data.listCohortMembers(await currentActor(), cohortId);
}
export async function listCohortProgressAction(cohortId: string) {
  return data.listCohortProgress(await currentActor(), cohortId);
}
export async function publishWeekCompleteAction(cohortId: string, week: number) {
  return data.publishWeekComplete(await currentActor(), cohortId, week);
}
export async function listCohortPrayersAction(cohortId: string) {
  return data.listCohortPrayers(await currentActor(), cohortId);
}
export async function postCohortPrayerAction(cohortId: string, alias: string, body: string) {
  return data.postCohortPrayer(await currentActor(), cohortId, alias, body);
}
export async function deleteCohortPrayerAction(prayerId: string) {
  return data.deleteCohortPrayer(await currentActor(), prayerId);
}
export async function removeCohortMemberAction(memberId: string) {
  return data.removeCohortMember(await currentActor(), memberId);
}
export async function listRemovedMembersAction(cohortId: string) {
  return data.listRemovedMembers(await currentActor(), cohortId);
}
export async function allowBackAction(removalId: string) {
  return data.allowBack(await currentActor(), removalId);
}
export async function changeCohortCodeAction(cohortId: string) {
  return data.changeCohortCode(await currentActor(), cohortId);
}
