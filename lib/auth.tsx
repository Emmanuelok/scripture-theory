"use client";

import { createContext, useContext, useMemo } from "react";
import { authClient, callAccount } from "@/lib/auth-client";
import { isPlaceholderEmail } from "@/lib/handles";
import { newRecoveryKey, recoveryProof } from "@/lib/recovery-key";

/**
 * Sign-in state for the whole app.
 *
 * The root layout passes in which sign-in methods the server has switched on
 * (see lib/server/auth.ts). When none are, `configured` is false and every
 * page keeps working on-device with the sign-in buttons hidden.
 */

export type SignInMethods = {
  configured: boolean;
  /** A name and a passphrase. Needs no outside service, so it is on whenever sign-in is. */
  handle: boolean;
  email: boolean;
  google: boolean;
  /** New accounts need an invitation code or an invited address. */
  inviteOnly: boolean;
};

export type AuthUser = {
  id: string;
  /** Null for accounts made with a name and a passphrase: they have no address. */
  email: string | null;
  name: string | null;
  /** The name the person chose, as they typed it. */
  handle: string | null;
  /** What to call them on their own screens. */
  label: string;
};

export type SignInResult = {
  ok: boolean;
  error?: string;
  /** The address isn't on the invite list (SIGNUP_MODE=invite). */
  notInvited?: boolean;
};

export type SignUpInput = {
  handle: string;
  passphrase: string;
  over16: boolean;
  inviteCode?: string;
  adminCode?: string;
};

/** The recovery key is made on this device. This is the only time it is available, so show it. */
export type KeyResult = { ok: true; recoveryKey: string } | { ok: false; error: string; code?: string };

export type AuthState = {
  configured: boolean;
  ready: boolean;
  user: AuthUser | null;
  session: { expiresAt: string } | null;
  methods: SignInMethods;
  signIn: (handle: string, passphrase: string) => Promise<SignInResult>;
  signUp: (input: SignUpInput) => Promise<KeyResult>;
  /** Use a recovery key: new passphrase, new key, and every other device signed out. */
  recover: (handle: string, recoveryKey: string, newPassphrase: string) => Promise<KeyResult>;
  /** Read the session again, after something changed it. */
  refresh: () => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<SignInResult>;
  signInWithOAuth: (provider: "google" | "apple") => Promise<SignInResult>;
  signOut: () => Promise<void>;
};

const OFF: SignInMethods = { configured: false, handle: false, email: false, google: false, inviteOnly: false };

const AuthContext = createContext<AuthState | null>(null);

function errorText(err: { message?: string; status?: number } | null | undefined, fallback: string) {
  return err?.message || fallback;
}

function LiveAuthProvider({ children, methods }: { children: React.ReactNode; methods: SignInMethods }) {
  const { data, isPending, refetch } = authClient.useSession();

  const value = useMemo<AuthState>(() => {
    const u = data?.user as
      | { id: string; email: string; name?: string | null; username?: string | null; displayUsername?: string | null }
      | undefined;
    const email = u && !isPlaceholderEmail(u.email) ? u.email : null;
    const handle = u?.displayUsername || u?.username || null;
    return {
      configured: true,
      ready: !isPending,
      user: u ? { id: u.id, email, name: u.name || null, handle, label: handle || u.name || email || "Your account" } : null,
      session: data?.session ? { expiresAt: new Date(data.session.expiresAt).toISOString() } : null,
      methods,
      async refresh() {
        await refetch();
      },
      async signIn(handle, passphrase) {
        const { error } = await authClient.signIn.username({ username: handle.trim(), password: passphrase });
        if (!error) {
          await refetch();
          return { ok: true };
        }
        if (error.status === 429) return { ok: false, error: errorText(error, "Too many tries. Please wait a few minutes.") };
        if (error.status === 401 || error.status === 422 || error.status === 400) {
          return { ok: false, error: "That name and passphrase don't match. Please check both and try again." };
        }
        return { ok: false, error: "We couldn't sign you in just now. Please try again." };
      },
      async signUp({ handle, passphrase, over16, inviteCode, adminCode }) {
        const recoveryKey = newRecoveryKey();
        const res = await callAccount("sign-up", {
          handle,
          passphrase,
          over16,
          inviteCode: inviteCode || undefined,
          adminCode: adminCode || undefined,
          recoveryProof: await recoveryProof(recoveryKey),
        });
        return res.ok ? { ok: true, recoveryKey } : { ok: false, error: res.error, code: res.code };
      },
      async recover(handle, oldKey, newPassphrase) {
        const proof = await recoveryProof(oldKey);
        if (!proof) return { ok: false, error: "That doesn't look like a recovery key. It has 7 groups of 4 letters and numbers." };
        const recoveryKey = newRecoveryKey();
        const res = await callAccount("recover", {
          handle,
          recoveryProof: proof,
          newPassphrase,
          newRecoveryProof: await recoveryProof(recoveryKey),
        });
        return res.ok ? { ok: true, recoveryKey } : { ok: false, error: res.error, code: res.code };
      },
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
  }, [data, isPending, methods, refetch]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const OFFLINE_STATE: AuthState = {
  configured: false,
  ready: true,
  user: null,
  session: null,
  methods: OFF,
  async refresh() {},
  async signIn() {
    return { ok: false, error: "Sign-in isn't switched on yet." };
  },
  async signUp() {
    return { ok: false, error: "Sign-in isn't switched on yet." };
  },
  async recover() {
    return { ok: false, error: "Sign-in isn't switched on yet." };
  },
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
