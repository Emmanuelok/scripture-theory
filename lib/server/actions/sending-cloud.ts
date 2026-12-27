"use server";

// Server actions for the Wall of Yeses: thin wrappers that attach the
// signed-in person (or none, for a visitor). The queries and checks live in
// lib/server/data/sending-cloud.ts.
import * as data from "@/lib/server/data/sending-cloud";
import { currentActor } from "@/lib/server/session";
import { addressFrom, takeByAddress, waitText } from "@/lib/server/limits";
import { rateLimit } from "@/lib/rate-limit";
import { headers } from "next/headers";

function allowPrivateYes(h: Headers): boolean {
  return rateLimit(`private-yes:${addressFrom(h)}`, 20, 60 * 60 * 1000).ok && rateLimit("private-yes:all", 2000, 60 * 60 * 1000).ok;
}

export async function getYesCountAction() {
  return data.getYesCount(await currentActor());
}
export async function listCloudAction(limit = 60) {
  return data.listCloud(await currentActor(), limit);
}
export async function sayYesAction(input: { firstName?: string; region?: string; prayer?: string; isPublic: boolean }) {
  if (input?.isPublic === false) {
    // Kept in memory only, and forgotten on a restart: a stored limit would
    // be a record that someone at this address said a private yes.
    if (!allowPrivateYes(await headers())) {
      return { ok: false as const, error: "Several private yeses have just come from your network. Please try again in an hour." };
    }
    return data.sayYes(null, { isPublic: false });
  }
  return data.sayYes(await currentActor(), input);
}
export async function getMyAccountYesAction() {
  return data.getMyAccountYes(await currentActor());
}
export async function editMyYesAction(input: { firstName: string; region: string; prayer?: string }) {
  return data.editMyYes(await currentActor(), input);
}
export async function removeMyYesAction(keepCount: boolean) {
  return data.removeMyYes(await currentActor(), keepCount);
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
  const limit = await takeByAddress(await headers(), "pray-for-yes", 120, 60 * 60);
  if (!limit.ok) return { ok: false, error: `Thank you. Please rest, and come back in ${waitText(limit.retryAfterSec)}.` };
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
