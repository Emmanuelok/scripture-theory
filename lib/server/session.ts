import "server-only";
import { headers } from "next/headers";
import { getAuth } from "@/lib/server/auth";
import type { Actor } from "@/lib/server/db";

/** The signed-in person for this request, or null for a visitor. */
export async function currentActor(): Promise<Actor> {
  const auth = getAuth();
  if (!auth) return null;
  try {
    const s = await auth.api.getSession({ headers: await headers() });
    return s ? { id: s.user.id, email: s.user.email ?? null } : null;
  } catch (err) {
    console.error("[session]", err instanceof Error ? err.message : err);
    return null;
  }
}
