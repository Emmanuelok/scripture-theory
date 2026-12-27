import "server-only";
import { headers } from "next/headers";
import { getAuth } from "@/lib/server/auth";
import type { Actor } from "@/lib/server/db";
import { isPlaceholderEmail } from "@/lib/handles";

/**
 * The signed-in person for this request, or null for a visitor.
 *
 * The email is passed on only when the person has proved it is theirs. The
 * database trusts it to recognise admins (public.is_admin()), so an
 * unproved or placeholder address must never get that far.
 */
export async function currentActor(): Promise<Actor> {
  const auth = getAuth();
  if (!auth) return null;
  try {
    const s = await auth.api.getSession({ headers: await headers() });
    if (!s) return null;
    const proved = s.user.emailVerified && !isPlaceholderEmail(s.user.email);
    return { id: s.user.id, email: proved ? s.user.email : null };
  } catch (err) {
    console.error("[session]", err instanceof Error ? err.message : err);
    return null;
  }
}
