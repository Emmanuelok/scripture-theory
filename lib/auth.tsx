"use client";

import { createContext, useContext, useMemo } from "react";
import { authClient } from "@/lib/auth-client";

/**
 * Sign-in state for the whole app.
 *
 * The root layout passes in which sign-in methods the server has switched on
 * (see lib/server/auth.ts). When none are, `configured` is false and every
 * page keeps working on-device with the sign-in buttons hidden.
 */

export type SignInMethods = {
  configured: boolean;
  email: boolean;
  google: boolean;
  /** New accounts are limited to invited addresses. */
  inviteOnly: boolean;
};

export type AuthUser = { id: string; email: string; name: string | null };

export type SignInResult = {
  ok: boolean;
  error?: string;
  /** The address isn't on the invite list (SIGNUP_MODE=invite). */
  notInvited?: boolean;
};

export type AuthState = {
  configured: boolean;
  ready: boolean;
  user: AuthUser | null;
  session: { expiresAt: string } | null;
  methods: SignInMethods;
  signInWithMagicLink: (email: string) => Promise<SignInResult>;
  signInWithOAuth: (provider: "google" | "apple") => Promise<SignInResult>;
  signOut: () => Promise<void>;
};

const OFF: SignInMethods = { configured: false, email: false, google: false, inviteOnly: false };

const AuthContext = createContext<AuthState | null>(null);

function errorText(err: { message?: string; status?: number } | null | undefined, fallback: string) {
  return err?.message || fallback;
}

function LiveAuthProvider({ children, methods }: { children: React.ReactNode; methods: SignInMethods }) {
  const { data, isPending } = authClient.useSession();

  const value = useMemo<AuthState>(() => {
    const u = data?.user;
    return {
      configured: true,
      ready: !isPending,
      user: u ? { id: u.id, email: u.email, name: u.name || null } : null,
      session: data?.session ? { expiresAt: new Date(data.session.expiresAt).toISOString() } : null,
      methods,
      async signInWithMagicLink(email: string) {
        if (!methods.email) return { ok: false, error: "Email sign-in isn't available yet." };
        const { error } = await authClient.signIn.magicLink({
          email: email.trim(),
          callbackURL: "/account",
          errorCallbackURL: "/account",
        });
        if (!error) return { ok: true };
        return {
          ok: false,
          notInvited: error.status === 403,
          error: errorText(error, "We couldn't send the link. Please try again."),
        };
      },
      async signInWithOAuth(provider) {
        if (provider !== "google" || !methods.google) {
          return { ok: false, error: "That sign-in option isn't available yet." };
        }
        const { error } = await authClient.signIn.social({
          provider: "google",
          callbackURL: "/account",
          errorCallbackURL: "/account",
        });
        return error ? { ok: false, error: errorText(error, "Google sign-in didn't work. Please try again.") } : { ok: true };
      },
      async signOut() {
        await authClient.signOut();
      },
    };
  }, [data, isPending, methods]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const OFFLINE_STATE: AuthState = {
  configured: false,
  ready: true,
  user: null,
  session: null,
  methods: OFF,
  async signInWithMagicLink() {
    return { ok: false, error: "Sign-in isn't switched on yet." };
  },
  async signInWithOAuth() {
    return { ok: false, error: "Sign-in isn't switched on yet." };
  },
  async signOut() {},
};

export function AuthProvider({ children, methods = OFF }: { children: React.ReactNode; methods?: SignInMethods }) {
  if (!methods.configured) {
    return <AuthContext.Provider value={OFFLINE_STATE}>{children}</AuthContext.Provider>;
  }
  return <LiveAuthProvider methods={methods}>{children}</LiveAuthProvider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext) ?? OFFLINE_STATE;
}
