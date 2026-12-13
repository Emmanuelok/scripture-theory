"use server";

// Server actions for profile cloud sync: thin wrappers that attach the
// signed-in person. The queries and checks live in lib/server/data.
import * as data from "@/lib/server/data/cloud-sync";
import { currentActor } from "@/lib/server/session";
import type { Profile } from "@/lib/profile";

export async function readCloudProfileAction() {
  return data.readCloudProfile(await currentActor());
}
export async function pushCloudProfileAction(payload: Partial<Profile>) {
  return data.pushCloudProfile(await currentActor(), payload);
}
