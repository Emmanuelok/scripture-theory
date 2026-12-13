"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { SYNC_PREFS_EVENT, isSyncOn, setSyncOn, pushCloudProfile, pullCloudProfile } from "@/lib/cloud-sync";
import { SYNC_LABELS } from "@/lib/sync-keys";
import { requestInviteAction } from "@/lib/server/actions/first-batch";

/** Turn the error code Better Auth puts on the return URL into a sentence. */
function callbackMessage(code: string | null, inviteOnly: boolean): string {
  if (!code) return "";
  const c = code.toUpperCase();
  if (c.includes("TOKEN") || c.includes("ATTEMPTS")) {
    return "That sign-in link has expired or has already been used. Ask for a new one below.";
  }
  if (c === "ACCESS_DENIED") return "Google sign-in was cancelled.";
  if (inviteOnly && (c.includes("CREATE") || c.includes("FORBIDDEN") || c.includes("SIGNUP"))) {
    return "We couldn't create an account for that address. Scripture Theory is open to invited testers for now; you can ask for an invitation below.";
  }
  return "Sign-in didn't finish. Please try again.";
}

export default function AccountPanel() {
  const { configured, ready, user, methods, signInWithMagicLink, signInWithOAuth, signOut } = useAuth();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [notInvited, setNotInvited] = useState(false);
  const [inviteNote, setInviteNote] = useState("");
  const [inviteState, setInviteState] = useState<"idle" | "sending" | "sent">("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [syncOn, setSyncOnState] = useState(false);

  // Sync is a switch, off by default, remembered per account on this device.
  useEffect(() => {
    const read = () => setSyncOnState(isSyncOn(user?.id));
    read();
    window.addEventListener(SYNC_PREFS_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(SYNC_PREFS_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, [user?.id]);

  useEffect(() => {
    const msg = callbackMessage(params.get("error"), methods.inviteOnly);
    if (msg) {
      setStatus(msg);
      if (methods.inviteOnly && !msg.includes("link")) setNotInvited(true);
    }
  }, [params, methods.inviteOnly]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const cloud = await pullCloudProfile();
      setLastSyncedAt(cloud && Object.keys(cloud.profile).length > 0 ? cloud.updatedAt : null);
    })();
  }, [user, syncOn]);

  if (!ready) {
    return <Card>Loading…</Card>;
  }

  if (!configured || (!user && !methods.email && !methods.google)) {
    return (
      <Card>
        <h2 className="font-serif text-2xl text-ink-900">Accounts aren&apos;t switched on yet</h2>
        <p className="mt-2 text-sm text-ink-700 leading-relaxed">
          Everything you do here is saved on this device, and every page works without an account. Signing in will
          become available soon, so you can carry your reading, prayers and notes to another device.
        </p>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <h2 className="font-serif text-2xl text-ink-900">Sign in</h2>
        <p className="mt-2 text-sm text-ink-700 leading-relaxed">
          {methods.email
            ? "There's no password to remember. We'll email you a link, and opening it signs you in on that device."
            : "Sign in with your Google account."}
          {methods.inviteOnly && " Scripture Theory is open to invited testers for now."}
        </p>

        {methods.email && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!email.trim()) return;
              setSending(true);
              setStatus("");
              setNotInvited(false);
              const res = await signInWithMagicLink(email.trim());
              setSending(false);
              if (res.ok) {
                setStatus(`We've sent a sign-in link to ${email.trim()}. It works once and expires in 15 minutes.`);
              } else {
                setNotInvited(Boolean(res.notInvited));
                setStatus(res.error ?? "We couldn't send the link. Please try again.");
              }
            }}
            className="mt-5"
          >
            <label className="text-sm text-ink-800" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-2xl border border-ink-200 bg-card px-4 py-3 text-ink-900 focus:outline-none focus:border-flame-500"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center rounded-full bg-flame-600 text-ink-50 px-5 py-2 text-sm hover:bg-flame-700 disabled:opacity-50"
              >
                {sending ? "Sending…" : "Email me a sign-in link"}
              </button>
              {methods.google && <GoogleButton onError={setStatus} signIn={signInWithOAuth} />}
            </div>
          </form>
        )}

        {!methods.email && methods.google && (
          <div className="mt-5">
            <GoogleButton onError={setStatus} signIn={signInWithOAuth} />
          </div>
        )}

        {status && (
          <p role="status" className="mt-3 text-sm text-ink-700">
            {status}
          </p>
        )}

        {notInvited && (
          <form
            className="mt-5 rounded-2xl border border-ink-200 bg-ink-50 p-4"
            onSubmit={async (e) => {
              e.preventDefault();
              setInviteState("sending");
              const res = await requestInviteAction(email.trim(), inviteNote);
              setInviteState(res.ok ? "sent" : "idle");
              if (!res.ok) setStatus(res.error ?? "We couldn't save your request.");
            }}
          >
            {inviteState === "sent" ? (
              <p role="status" className="text-sm text-ink-800">
                Thank you. We&apos;ve noted your request and will email {email.trim() || "you"} when there&apos;s room.
              </p>
            ) : (
              <>
                <h3 className="text-sm font-medium text-ink-900">Ask for an invitation</h3>
                {!methods.email && (
                  <>
                    <label htmlFor="invite-email" className="mt-3 block text-sm text-ink-800">
                      Email address
                    </label>
                    <input
                      id="invite-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-ink-200 bg-card px-3 py-2 text-sm text-ink-900 focus:border-flame-500 focus:outline-none"
                    />
                  </>
                )}
                <label htmlFor="invite-note" className="mt-3 block text-sm text-ink-800">
                  Anything you&apos;d like us to know? (optional)
                </label>
                <input
                  id="invite-note"
                  maxLength={300}
                  value={inviteNote}
                  onChange={(e) => setInviteNote(e.target.value)}
                  placeholder="For example, who told you about Scripture Theory"
                  className="mt-1 w-full rounded-xl border border-ink-200 bg-card px-3 py-2 text-sm text-ink-900 focus:border-flame-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={inviteState === "sending" || !email.trim()}
                  className="mt-3 inline-flex items-center rounded-full border border-ink-900 px-4 py-1.5 text-sm text-ink-900 hover:bg-ink-900 hover:text-ink-50 disabled:opacity-50"
                >
                  {inviteState === "sending" ? "Sending…" : `Ask for an invitation${email.trim() ? ` for ${email.trim()}` : ""}`}
                </button>
              </>
            )}
          </form>
        )}

        <ul className="mt-6 space-y-2 text-xs text-ink-500">
          <li>Signing in doesn&apos;t turn on sync. That&apos;s a separate switch, off until you choose it.</li>
          <li>Your Secret Place never leaves this device.</li>
          <li>You can clear your synced copy or delete your account at any time.</li>
        </ul>
      </Card>
    );
  }

  // Signed in
  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-widest text-flame-700">Signed in</div>
            <h2 className="font-serif text-2xl text-ink-900 mt-1 break-all">{user.email}</h2>
            <p className="text-xs text-ink-500 mt-1">
              {lastSyncedAt
                ? `Your account holds a copy from ${new Date(lastSyncedAt).toLocaleString()}.`
                : "Nothing from this device is saved in your account."}
            </p>
          </div>
          <button
            onClick={async () => {
              await signOut();
              setStatus("You're signed out. Everything on this device is still here.");
            }}
            className="inline-flex items-center rounded-full border border-ink-300 px-4 py-2 text-sm text-ink-800 hover:border-ink-900"
          >
            Sign out
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-ink-200 p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              role="switch"
              aria-checked={syncOn}
              checked={syncOn}
              onChange={(e) => {
                const on = e.target.checked;
                setSyncOn(user.id, on);
                setSyncOnState(on);
                setStatus(
                  on
                    ? "Sync is on. Your progress on this device is being saved to your account, and anything already in your account has been added here."
                    : "Sync is off. Nothing more will be sent from this device. Your account keeps the last copy until you clear it below."
                );
              }}
              className="mt-1 h-4 w-4 accent-flame-600"
            />
            <span>
              <span className="block font-medium text-ink-900">Sync my progress with my account</span>
              <span className="mt-0.5 block text-sm text-ink-600">
                Off unless you turn it on. When it&apos;s on, the things listed below are saved to your account and
                kept the same on every device where you turn it on. Your Secret Place is never included.
              </span>
            </span>
          </label>
        </div>
        {status && (
          <p role="status" className="mt-3 text-sm text-ink-600">
            {status}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="font-serif text-2xl text-ink-900">What sync carries</h2>

        <ul className="mt-4 space-y-3 text-sm text-ink-700">
          <li>
            <span className="font-medium text-ink-900">When sync is on:</span>{" "}
            {SYNC_LABELS.map((l) => l.label).join(", ")}.
          </li>
          <li>
            <span className="font-medium text-ink-900">Never synced:</span> Bible highlights and notes, your reading
            progress and reading-plan schedule, reminders, and the books you&apos;ve kept for offline reading. They
            stay on this device.
          </li>
          <li className="rounded-2xl border border-flame-200 bg-flame-50/50 p-4">
            <span className="font-medium text-ink-900">Your Secret Place stays on this device.</span>
            <span className="block text-xs text-ink-600 mt-0.5">
              Your journal, confessions and private prayers are never saved to your account, because your inner
              room is private (Matthew 6:6) and we can&apos;t yet encrypt them so that only you can read them. To move
              them to another device, use Export in the Secret Place.
            </span>
          </li>
        </ul>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl text-ink-900">Removing your data</h2>
        <p className="mt-2 text-sm text-ink-700 leading-relaxed">
          Clearing your synced copy removes what sync saved to your account and turns sync off on this device. Deleting your account also removes your
          sign-in and your group memberships. Anything you shared publicly, such as prayer requests on the Prayer
          Wall, stays there without your name; remove those first if you&apos;d rather they went too. Nothing on this
          device is touched either way.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            onClick={async () => {
              if (
                !window.confirm(
                  "Clear the copy saved to your account? What's on this device stays. If sync is on on another device, turn it off there first, or it will save a new copy."
                )
              )
                return;
              setSyncOn(user.id, false);
              setSyncOnState(false);
              setBusy(true);
              const res = await pushCloudProfile({});
              setBusy(false);
              if (res.ok) setLastSyncedAt(null);
              setStatus(
                res.ok
                  ? "Your synced copy has been cleared, and sync is off on this device."
                  : `That didn't work. ${res.error ?? ""}`
              );
            }}
            disabled={busy}
            className="inline-flex items-center rounded-full border border-ink-300 px-4 py-2 text-sm text-ink-700 hover:text-ink-900 hover:border-ink-900 disabled:opacity-50"
          >
            Clear synced copy
          </button>
          <button
            onClick={async () => {
              if (!window.confirm("Delete your account for good? This can't be undone. What's on this device stays."))
                return;
              setBusy(true);
              const { error } = await authClient.deleteUser({ callbackURL: "/" });
              setBusy(false);
              if (error) {
                setStatus(
                  /fresh|expired|session/i.test(error.message ?? "")
                    ? "For your safety, please sign out and sign in again, then delete your account."
                    : "We couldn't delete your account. Please try again, or tell us through the feedback page."
                );
                return;
              }
              window.location.assign("/");
            }}
            disabled={busy}
            className="inline-flex items-center rounded-full border border-flame-300 px-4 py-2 text-sm text-flame-700 hover:border-flame-700 disabled:opacity-50"
          >
            Delete my account
          </button>
        </div>
      </Card>
    </div>
  );
}

function GoogleButton({
  signIn,
  onError,
}: {
  signIn: (p: "google") => Promise<{ ok: boolean; error?: string }>;
  onError: (msg: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={async () => {
        onError("");
        const r = await signIn("google");
        if (!r.ok) onError(r.error ?? "Google sign-in didn't work. Please try again.");
      }}
      className="inline-flex items-center rounded-full border border-ink-300 px-5 py-2 text-sm text-ink-800 hover:border-ink-900"
    >
      Continue with Google
    </button>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8 glow-ring">{children}</div>;
}
