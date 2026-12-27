"use client";

import { createAuthClient } from "better-auth/react";
import { magicLinkClient, usernameClient } from "better-auth/client/plugins";

// Talks to /api/auth on the same site (Better Auth). Sessions live in an
// http-only cookie, so nothing about the session is readable from scripts.
export const authClient = createAuthClient({ plugins: [usernameClient(), magicLinkClient()] });

export type ApiAnswer<T> = { ok: true; data: T } | { ok: false; error: string; code?: string };

/**
 * Call one of the endpoints in lib/server/handle-accounts.ts. They answer in
 * plain sentences, so the message can be shown as it is.
 */
export async function callAccount<T = { ok: true }>(path: string, body?: Record<string, unknown>): Promise<ApiAnswer<T>> {
  try {
    const { data, error } = await authClient.$fetch<T>(`/handle/${path}`, body ? { method: "POST", body } : { method: "GET" });
    if (error || !data) {
      const e = error as { message?: string; code?: string; status?: number } | null;
      return { ok: false, code: e?.code, error: e?.message || "That didn't work. Please try again." };
    }
    return { ok: true, data };
  } catch {
    return { ok: false, error: "We couldn't reach the server. Check your connection and try again." };
  }
}
