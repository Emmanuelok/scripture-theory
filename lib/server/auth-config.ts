import "server-only";
import { emailConfigured } from "@/lib/server/email";
import type { SignInMethods } from "@/lib/auth";

/**
 * Which sign-in features are switched on, read from the environment.
 * Kept apart from lib/server/auth.ts so the root layout can ask without
 * loading the sign-in library on every render.
 */

export const googleReady = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const devLinks = () => process.env.NODE_ENV !== "production" && process.env.AUTH_DEV_LOG_LINKS === "1";

export function authConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.BETTER_AUTH_SECRET);
}

export function inviteOnly(): boolean {
  return (process.env.SIGNUP_MODE || "").trim().toLowerCase() === "invite";
}

export function signInMethods(): SignInMethods {
  const configured = authConfigured();
  return {
    configured,
    // A name and a passphrase need no outside service, so this is always on.
    handle: configured,
    email: configured && (emailConfigured() || devLinks()),
    google: configured && googleReady(),
    inviteOnly: inviteOnly(),
  };
}

export function siteUrl(): string {
  const explicit = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  if (process.env.RAILWAY_PUBLIC_DOMAIN) return `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`;
  return "http://localhost:3000";
}
