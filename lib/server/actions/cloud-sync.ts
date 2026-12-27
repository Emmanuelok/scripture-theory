"use server";

// Server actions for profile cloud sync: thin wrappers that attach the
// signed-in person. The queries and checks live in lib/server/data.
import * as data from "@/lib/server/data/cloud-sync";
import { currentActor } from "@/lib/server/session";
import type { CloudDoc } from "@/lib/cloud-sync";

export async function readCloudProfileAction() {
  return data.readCloudProfile(await currentActor());
}
export async function pushCloudProfileAction(doc: CloudDoc) {
  return data.pushCloudProfile(await currentActor(), doc);
}
export async function clearCloudProfileAction() {
  return data.clearCloudProfile(await currentActor());
}
export async function readLockedKeyAction() {
  return data.readLockedKey(await currentActor());
}
export async function saveLockedKeyAction(wrapped: string, replacing?: string) {
  return data.saveLockedKey(await currentActor(), wrapped, replacing);
}
