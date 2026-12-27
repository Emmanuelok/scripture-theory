"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { authClient, callAccount } from "@/lib/auth-client";
import { openVault, relockVault } from "@/lib/cloud-sync";
import { forgetVaultKey } from "@/lib/vault";
import type { AccountStatus } from "@/lib/server/handle-accounts";
import SignInCard, { type NewKey } from "@/components/account/SignInCard";
import RecoveryKeyCard from "@/components/account/RecoveryKeyCard";
import SyncCard from "@/components/account/SyncCard";
import BlockedCard from "@/components/account/BlockedCard";
import { AgeCard, ClaimAdminCard, SecurityCard } from "@/components/account/SecurityCards";
import { Card, Note, TextField } from "@/components/account/ui";

/** Turn the error code Better Auth puts on the return URL into a sentence. */
function callbackMessage(code: string | null, inviteOnly: boolean): string {
  if (!code) return "";
  const c = code.toUpperCase();
  if (c.includes("TOKEN") || c.includes("ATTEMPTS")) {
    return "That sign-in link has expired or has already been used. Ask for a new one below.";
  }
  if (c === "ACCESS_DENIED") return "Google sign-in was cancelled.";
  if (c.includes("LINKED")) return "There's already an account with that email address. Please sign in the way you did before.";
  if (inviteOnly && (c.includes("CREATE") || c.includes("FORBIDDEN") || c.includes("SIGNUP"))) {
    return "We couldn't create an account for that address. New accounts are by invitation for now.";
  }
  return "Sign-in didn't finish. Please try again.";
}

export default function AccountPanel() {
  const { configured, ready, user, methods, refresh, signOut } = useAuth();
  const params = useSearchParams();
  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [message, setMessage] = useState("");
  // A key that hasn't been written down yet. It is shown before anything
  // else, even once the session says someone is signed in.
  const [newKey, setNewKey] = useState<(NewKey & { note?: string }) | null>(null);
  const userId = user?.id ?? null;

  const loadStatus = useCallback(async () => {
    const r = await callAccount<AccountStatus>("status");
    if (r.ok) setStatus(r.data);
  }, []);

  useEffect(() => {
    setStatus(null);
    if (userId) void loadStatus();
  }, [userId, loadStatus]);

  /** Set up, or carry over, the lock for private records while the recovery key is at hand. */
  const receiveKey = useCallback(async (k: NewKey) => {
    setNewKey(k);
    const session = await authClient.getSession().catch(() => null);
    const id = session?.data?.user.id;
    if (!id) return;
    if (k.kind === "new") await openVault(id, k.recoveryKey);
    else if (k.oldKey && !(await relockVault(id, k.oldKey, k.recoveryKey))) {
      setNewKey({
        ...k,
        note: "We couldn't move your locked records to the new key just now. Keep your old key too, and make one more new key from a device where your private records are open.",
      });
    }
  }, []);

  if (newKey) {
    return (
      <RecoveryKeyCard
        recoveryKey={newKey.recoveryKey}
        note={newKey.note}
        title={newKey.kind === "new" ? "Your account is ready. Write this down." : "Here is your new recovery key."}
        onDone={async () => {
          await refresh();
          await loadStatus();
          setNewKey(null);
        }}
      />
    );
  }

  if (!ready) return <Card>Loading…</Card>;

  if (!configured) {
    return (
      <Card>
        <h2 className="font-serif text-2xl text-ink-900">Accounts aren&apos;t switched on yet</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Everything you do here is saved on this device. You don&apos;t need an account to read, pray, learn or keep notes.
        </p>
      </Card>
    );
  }

  if (!user) return <SignInCard notice={message || callbackMessage(params.get("error"), methods.inviteOnly)} onNewKey={(k) => void receiveKey(k)} />;

  if (status && !status.ageConfirmed) return <AgeCard onDone={loadStatus} />;

  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="min-w-0">
            <div className="eyebrow">Signed in as</div>
            <h2 className="mt-1 break-words font-serif text-2xl text-ink-900">{user.label}</h2>
            {user.email && user.email !== user.label && <p className="mt-1 break-all text-xs text-ink-500">{user.email}</p>}
            {status?.role && (
              <p className="mt-2 text-sm">
                <Link href="/admin" className="link-underline text-flame-700">
                  {status.role === "admin" ? "Open the administrator's pages" : "Open the moderation queue"}
                </Link>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={async () => {
              await signOut();
              setMessage("You're signed out. Everything on this device is still here.");
            }}
            className="btn btn-outline btn-sm min-h-[40px]"
          >
            Sign out
          </button>
        </div>
      </Card>

      {status?.canClaimAdmin && <ClaimAdminCard onDone={loadStatus} />}
      {status && (
        <SecurityCard
          userId={user.id}
          status={status}
          onNewKey={(recoveryKey) => setNewKey({ recoveryKey, kind: "recovered" })}
          onSignedOut={async () => {
            setMessage("You're signed out everywhere.");
            await refresh();
          }}
        />
      )}
      <SyncCard userId={user.id} hasRecoveryKey={Boolean(status?.hasRecoveryKey)} />
      <BlockedCard />
      <DeleteAccount userId={user.id} hasPassphrase={Boolean(status?.hasPassphrase)} />
    </div>
  );
}

function DeleteAccount({ userId, hasPassphrase }: { userId: string; hasPassphrase: boolean }) {
  const [passphrase, setPassphrase] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!window.confirm("Delete your account for good? This can't be undone. What's on this device stays.")) return;
    setBusy(true);
    const { error } = await authClient.deleteUser(hasPassphrase ? { password: passphrase } : {});
    setBusy(false);
    if (!error) {
      forgetVaultKey(userId);
      window.location.assign("/");
      return;
    }
    setProblem(
      error.status === 429
        ? (error.message ?? "Too many tries. Please wait a few minutes.")
        : hasPassphrase
          ? "That passphrase isn't right, so nothing was deleted."
          : /fresh|expired|session/i.test(error.message ?? "")
            ? "For your safety, please sign out and sign in again, then delete your account."
            : "We couldn't delete your account. Please try again, or tell us through the feedback page."
    );
  }
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">Delete my account</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        This deletes your sign-in, your synced copy, your church claims, your place in groups, any group you lead, and
        everything you posted: prayer requests, testimonies, your entry on the Wall of Yeses, group prayers and requests to
        meet a pastor. Nothing on this device is touched.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        {hasPassphrase && <TextField label="Your passphrase" value={passphrase} onChange={setPassphrase} secret autoComplete="current-password" required />}
        {problem && <Note tone="problem">{problem}</Note>}
        <button type="submit" disabled={busy} className="btn btn-outline disabled:opacity-50">
          Delete my account
        </button>
      </form>
    </Card>
  );
}
