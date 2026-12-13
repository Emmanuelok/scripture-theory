"use server";

// Server actions for testimonies: thin wrappers that attach the signed-in
// person (or none, for a visitor). The queries and checks live in
// lib/server/data/testimonies.ts.
import * as data from "@/lib/server/data/testimonies";
import { currentActor } from "@/lib/server/session";

export async function listPublishedTestimoniesAction(limit = 60) {
  return data.listPublishedTestimonies(await currentActor(), limit);
}
export async function submitTestimonyAction(input: {
  firstName: string;
  initialsOnly?: boolean;
  city?: string;
  country?: string;
  before: string;
  encounter: string;
  now: string;
  verse?: string;
  contact?: string;
  deviceId?: string | null;
}) {
  return data.submitTestimony(await currentActor(), input);
}
export async function checkIsAdminAction() {
  return data.checkIsAdmin(await currentActor());
}
export async function listTestimoniesByStatusAction(status: string, limit = 100) {
  return data.listTestimoniesByStatus(await currentActor(), status, limit);
}
export async function setTestimonyStatusAction(id: string, status: string) {
  return data.setTestimonyStatus(await currentActor(), id, status);
}
