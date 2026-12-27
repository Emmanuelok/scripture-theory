"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { checkHandle, passphraseProblem, PASSPHRASE_MIN } from "@/lib/handles";
import { requestInviteAction } from "@/lib/server/actions/first-batch";
import { Card, Note, TextField, TickBox } from "@/components/account/ui";

type Mode = "in" | "new" | "lost";

/** What the parent shows once there is a recovery key to write down. */
export type NewKey = { recoveryKey: string; oldKey?: string; kind: "new" | "recovered" };

export default function SignInCard({ notice, onNewKey }: { notice?: string; onNewKey: (k: NewKey) => void }) {
  const { methods, signIn, signUp, recover, signInWithMagicLink, signInWithOAuth } = useAuth();
  const [mode, setMode] = useState<Mode>("in");
  const [handle, setHandle] = useState("");
  const [passphrase, setPassphrase] = useState("");
  const [over16, setOver16] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [oldKey, setOldKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  function go(next: Mode) {
    setMode(next);
    setPassphrase("");
    setProblem("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setProblem("");
    if (mode !== "in") {
      const name = checkHandle(handle, { allowReserved: true });
      if (!name.ok) return setProblem(name.error);
      const weak = passphraseProblem(passphrase, name.key);
      if (weak) return setProblem(weak);
    }
    setBusy(true);
    try {
      if (mode === "in") {
        const res = await signIn(handle, passphrase);
        if (!res.ok) setProblem(res.error ?? "We couldn't sign you in.");
      } else if (mode === "new") {
        const res = await signUp({ handle, passphrase, over16, inviteCode, adminCode });
        if (res.ok) onNewKey({ recoveryKey: res.recoveryKey, kind: "new" });
        else setProblem(res.error);
      } else {
        const res = await recover(handle, oldKey, passphrase);
        if (res.ok) onNewKey({ recoveryKey: res.recoveryKey, oldKey, kind: "recovered" });
        else setProblem(res.error);
      }
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "That didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const heading: Record<Mode, string> = { in: "Sign in", new: "Make an account", lost: "Use your recovery key" };

  return (
    <Card>
      <div role="group" aria-label="Account" className="flex flex-wrap gap-2">
        {(["in", "new", "lost"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => go(m)} className={`chip min-h-[40px] ${mode === m ? "chip-active" : ""}`}>
            {m === "in" ? "Sign in" : m === "new" ? "Make an account" : "I forgot my passphrase"}
          </button>
        ))}
      </div>

      <h2 className="mt-6 font-serif text-2xl text-ink-900">{heading[mode]}</h2>
      {mode === "new" && (
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          You choose a name and a passphrase. We don&apos;t ask for an email address, a phone number or your real name, and
          a made-up name is fine. Everything on this device keeps working without an account.
        </p>
      )}
      {mode === "lost" && (
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Enter your name, the recovery key you wrote down and a new passphrase. You&apos;ll get a new recovery key, and any
          other device signed in to your account will be signed out.
        </p>
      )}
      {notice && <Note>{notice}</Note>}

      <form onSubmit={submit} className="mt-5 space-y-4">
        <TextField
          label="Your name here"
          value={handle}
          onChange={setHandle}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={60}
          required
          hint={
            mode === "new"
              ? "3 to 30 letters, numbers, dots, dashes or underscores, in any language. If your safety depends on it, don't use a name people know you by."
              : undefined
          }
        />
        {mode === "lost" && (
          <TextField
            label="Recovery key"
            value={oldKey}
            onChange={setOldKey}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            required
            hint="7 groups of 4. Capitals, spaces and dashes don't matter."
          />
        )}
        <TextField
          label={mode === "lost" ? "New passphrase" : "Passphrase"}
          value={passphrase}
          onChange={setPassphrase}
          secret
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          required
          hint={mode === "in" ? undefined : `At least ${PASSPHRASE_MIN} characters. Three or four ordinary words are easy to remember and hard to guess.`}
        />
        {mode === "new" && (
          <>
            {methods.inviteOnly && (
              <TextField
                label="Invitation code"
                value={inviteCode}
                onChange={setInviteCode}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                hint="New accounts need an invitation for now. The person who invited you has the code."
              />
            )}
            <TickBox checked={over16} onChange={setOver16} required>
              I&apos;m 16 or over. We keep only that you ticked this box and when, never your birthday.
            </TickBox>
            <details className="text-sm text-ink-600">
              <summary className="cursor-pointer">I run this site</summary>
              <div className="mt-3">
                <TextField
                  label="Administrator's code"
                  value={adminCode}
                  onChange={setAdminCode}
                  secret
                  autoComplete="off"
                  hint="Only for a name set aside in the site's settings. It works once."
                />
              </div>
            </details>
          </>
        )}
        {problem && <Note tone="problem">{problem}</Note>}
        <button type="submit" disabled={busy || (mode === "new" && !over16)} className="btn btn-primary disabled:opacity-50">
          {busy ? "One moment…" : mode === "in" ? "Sign in" : mode === "new" ? "Make my account" : "Set my new passphrase"}
        </button>
      </form>

      {mode !== "lost" && (methods.email || methods.google) && (
        <OtherWays email={methods.email} google={methods.google} inviteOnly={methods.inviteOnly} byLink={signInWithMagicLink} byGoogle={() => signInWithOAuth("google")} />
      )}

      <ul className="mt-6 space-y-1.5 border-t border-ink-200 pt-5 text-xs leading-relaxed text-ink-500">
        <li>Signing in doesn&apos;t turn on sync. That is a separate switch, off until you choose it.</li>
        <li>Your Secret Place never leaves this device.</li>
        <li>You can delete your account at any time, and what you posted goes with it.</li>
      </ul>
    </Card>
  );
}

/** Email link and Google, shown only when the site has them set up. */
function OtherWays({
  email: hasEmail,
  google,
  inviteOnly,
  byLink,
  byGoogle,
}: {
  email: boolean;
  google: boolean;
  inviteOnly: boolean;
  byLink: (email: string) => Promise<{ ok: boolean; error?: string; notInvited?: boolean }>;
  byGoogle: () => Promise<{ ok: boolean; error?: string }>;
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: ReactNode; bad?: boolean } | null>(null);
  const [ask, setAsk] = useState(false);
  const [note, setNote] = useState("");

  return (
    <details className="mt-6 border-t border-ink-200 pt-5 text-sm text-ink-700">
      <summary className="cursor-pointer font-medium text-ink-900">Use an email address{google ? " or Google" : ""} instead</summary>
      {hasEmail && (
        <form
          className="mt-4 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setStatus(null);
            const res = await byLink(email.trim());
            setBusy(false);
            setAsk(Boolean(res.notInvited));
            setStatus(
              res.ok
                ? { text: `We've sent a sign-in link to ${email.trim()}. It works once and expires in 15 minutes.` }
                : { text: res.error, bad: true }
            );
          }}
        >
          <TextField label="Email address" type="email" inputMode="email" autoComplete="email" value={email} onChange={setEmail} required />
          <button type="submit" disabled={busy} className="btn btn-outline disabled:opacity-50">
            {busy ? "Sending…" : "Email me a sign-in link"}
          </button>
        </form>
      )}
      {google && (
        <button
          type="button"
          className="btn btn-outline mt-4"
          onClick={async () => {
            const r = await byGoogle();
            if (!r.ok) setStatus({ text: r.error, bad: true });
          }}
        >
          Continue with Google
        </button>
      )}
      {status && <Note tone={status.bad ? "problem" : "plain"}>{status.text}</Note>}
      {ask && inviteOnly && (
        <form
          className="mt-4 space-y-3 rounded-2xl border border-ink-200 bg-card-subtle p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await requestInviteAction(email.trim(), note);
            setStatus(res.ok ? { text: `Thank you. We've noted your request and will email ${email.trim()} when there's room.` } : { text: res.error, bad: true });
            if (res.ok) setAsk(false);
          }}
        >
          <TextField label="Anything you'd like us to know? (optional)" value={note} onChange={setNote} maxLength={300} />
          <button type="submit" className="btn btn-outline btn-sm">
            Ask for an invitation
          </button>
        </form>
      )}
    </details>
  );
}
