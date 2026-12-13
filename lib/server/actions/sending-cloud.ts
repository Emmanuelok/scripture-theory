"use server";

// Server actions for the Wall of Yeses: thin wrappers that attach the
// signed-in person (or none, for a visitor). The queries and checks live in
// lib/server/data/sending-cloud.ts.
import * as data from "@/lib/server/data/sending-cloud";
import { currentActor } from "@/lib/server/session";

export async function getYesCountAction() {
  return data.getYesCount(await currentActor());
}
export async function listCloudAction(limit = 60) {
  return data.listCloud(await currentActor(), limit);
}
export async function sayYesAction(input: {
  firstName: string;
  region: string;
  prayer?: string;
  isPublic?: boolean;
  deviceId?: string | null;
}) {
  return data.sayYes(await currentActor(), input);
}
export async function getMyYesAction(id: string) {
  return data.getMyYes(await currentActor(), id);
}
export async function getTotalSoulsAction() {
  return data.getTotalSouls(await currentActor());
}
export async function updateMySoulsAction(id: string, deviceId: string, n: number) {
  return data.updateMySouls(await currentActor(), id, deviceId, n);
}
export async function prayForYesAction(yesId: string) {
  return data.prayForYes(await currentActor(), yesId);
}
export async function listYesesForAdminAction(filter: string, limit = 200) {
  return data.listYesesForAdmin(await currentActor(), filter, limit);
}
export async function setYesHiddenAction(id: string, hidden: boolean, reason?: string) {
  return data.setYesHidden(await currentActor(), id, hidden, reason);
}
export async function deleteYesAsAdminAction(id: string) {
  return data.deleteYesAsAdmin(await currentActor(), id);
}
