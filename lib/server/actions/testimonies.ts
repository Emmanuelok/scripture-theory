"use server";

// Server actions for testimonies: thin wrappers that attach the signed-in
// person (or none, for a visitor). The queries and checks live in
// lib/server/data/testimonies.ts.
import * as data from "@/lib/server/data/testimonies";
import { currentActor } from "@/lib/server/session";

export async function listPublishedTestimoniesAction(limit = 60) {
  return data.listPublishedTestimonies(await currentActor(), limit);
}
type TestimonyInput = {
  firstName: string;
  initialsOnly?: boolean;
  city?: string;
  country?: string;
  before: string;
  encounter: string;
  now: string;
  verse?: string;
  contact?: string;
};

export async function submitTestimonyAction(input: TestimonyInput) {
  return data.submitTestimony(await currentActor(), input);
}
export async function listMyTestimoniesAction() {
  return data.listMyTestimonies(await currentActor());
}
export async function editTestimonyAction(id: string, input: TestimonyInput) {
  return data.editTestimony(await currentActor(), id, input);
}
export async function deleteTestimonyAction(id: string) {
  return data.deleteTestimony(await currentActor(), id);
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
