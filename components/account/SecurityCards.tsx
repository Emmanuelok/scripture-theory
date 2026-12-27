"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { callAccount } from "@/lib/auth-client";
import { newRecoveryKey, recoveryProof } from "@/lib/recovery-key";
import { hasVaultKey, lockForNewKey } from "@/lib/cloud-sync";
import type { AccountStatus } from "@/lib/server/handle-accounts";
import { Card, Note, TextField, TickBox } from "@/components/account/ui";

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

/** Shown before anything else to people who came in by email or Google. */
export function AgeCard({ onDone }: { onDone: () => void }) {
  const [over16, setOver16] = useState(false);
  const [problem, setProblem] = useState("");
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">One thing first</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        Accounts are for people aged 16 and over. If you&apos;re younger, everything on this device is still yours to use without one.
      </p>
      <div className="mt-4">
        <TickBox checked={over16} onChange={setOver16}>
          I&apos;m 16 or over. We keep only that you ticked this box and when, never your birthday.
        </TickBox>
      </div>
      {problem && <Note tone="problem">{problem}</Note>}
      <button
        type="button"
        disabled={!over16}
        className="btn btn-primary mt-4 disabled:opacity-50"
        onClick={async () => {
          const r = await callAccount("confirm-age", { over16: true });
          if (r.ok) onDone();
          else setProblem(r.error);
        }}
      >
        Continue
      </button>
    </Card>
  );
}

export function ClaimAdminCard({ onDone }: { onDone: () => void }) {
  const [code, setCode] = useState("");
  const [problem, setProblem] = useState("");
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">Become an administrator</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        Your name is set aside for an administrator in this site&apos;s settings. Enter the one-time code that was set there.
      </p>
      <form
        className="mt-4 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await callAccount("claim-admin", { code });
          if (r.ok) onDone();
          else setProblem(r.error);
        }}
      >
        <TextField label="Administrator's code" value={code} onChange={setCode} secret autoComplete="off" required />
        {problem && <Note tone="problem">{problem}</Note>}
        <button type="submit" className="btn btn-primary">
          Use the code
        </button>
      </form>
    </Card>
  );
}

function PassphraseForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [status, setStatus] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await callAccount("passphrase", { current, next });
    setBusy(false);
    setStatus(r.ok ? { text: "Your passphrase is changed, and every other device is signed out." } : { text: r.error, bad: true });
    if (r.ok) {
      setCurrent("");
      setNext("");
    }
  }
  return (
    <details className="border-t border-ink-200 py-4">
      <summary className="cursor-pointer font-medium text-ink-900">Change my passphrase</summary>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <TextField label="Current passphrase" value={current} onChange={setCurrent} secret autoComplete="current-password" required />
        <TextField label="New passphrase" value={next} onChange={setNext} secret autoComplete="new-password" required hint="At least 10 characters." />
        {status && <Note tone={status.bad ? "problem" : "plain"}>{status.text}</Note>}
        <button type="submit" disabled={busy} className="btn btn-outline disabled:opacity-50">
          Change it
        </button>
      </form>
    </details>
  );
}

function RecoveryKeyForm({ userId, status: account, onNewKey }: { userId: string; status: AccountStatus; onNewKey: (key: string) => void }) {
  const [passphrase, setPassphrase] = useState("");
  const [problem, setProblem] = useState("");
  const [lockedOut, setLockedOut] = useState(false);
  const [clear, setClear] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      const key = newRecoveryKey();
      const r = await callAccount("recovery-key", {
        passphrase,
        recoveryProof: await recoveryProof(key),
        wrappedKey: (await lockForNewKey(userId, key)) ?? undefined,
        clearLocked: clear || undefined,
      });
      if (r.ok) onNewKey(key);
      else {
        setProblem(r.error);
        setLockedOut(r.code === "LOCKED_RECORDS");
      }
    } catch (err) {
      setProblem(err instanceof Error ? err.message : "That didn't work. Please try again.");
    }
    setBusy(false);
  }
  return (
    <details className="border-t border-ink-200 py-4">
      <summary className="cursor-pointer font-medium text-ink-900">
        {account.hasRecoveryKey ? "Make a new recovery key" : "Make a recovery key"}
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        {account.recoveryKeyMadeAt
          ? `Your current key was made on ${new Date(account.recoveryKeyMadeAt).toLocaleDateString()}. A new one replaces it, and the old one stops working.`
          : "You don't have one yet."}
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <TextField label="Your passphrase" value={passphrase} onChange={setPassphrase} secret autoComplete="current-password" required />
        {problem && <Note tone="problem">{problem}</Note>}
        {lockedOut && !hasVaultKey(userId) && (
          <TickBox checked={clear} onChange={setClear}>
            Clear the locked copies from my account. What&apos;s on my devices stays.
          </TickBox>
        )}
        <button type="submit" disabled={busy} className="btn btn-outline disabled:opacity-50">
          Show me a new key
        </button>
      </form>
    </details>
  );
}

type Session = { id: string; created: string; used: string; current: boolean };

function Sessions({ onSignedOut }: { onSignedOut: () => Promise<void> }) {
  const [list, setList] = useState<Session[] | null>(null);
  const [problem, setProblem] = useState("");
  const load = useCallback(async () => {
    const r = await callAccount<{ sessions: Session[] }>("sessions");
    if (r.ok) setList(r.data.sessions);
    else setProblem(r.error);
  }, []);
  async function end(id?: string) {
    const r = await callAccount("sessions/end", id ? { id } : {});
    if (!r.ok) setProblem(r.error);
    await load();
  }
  return (
    <details className="border-t border-ink-200 py-4" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && void load()}>
      <summary className="cursor-pointer font-medium text-ink-900">Where I&apos;m signed in</summary>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        We don&apos;t keep which phone or computer each one is, or where, so you&apos;ll see only dates. If one isn&apos;t yours, end it and
        change your passphrase.
      </p>
      {problem && <Note tone="problem">{problem}</Note>}
      <ul className="mt-3 divide-y divide-ink-200 rounded-2xl border border-ink-200">
        {(list ?? []).map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div>
              <div className="text-ink-900">{s.current ? "This device" : "Another device"}</div>
              <div className="text-xs text-ink-500">
                Signed in {when(s.created)}. Last used {when(s.used)}.
              </div>
            </div>
            {!s.current && (
              <button type="button" onClick={() => end(s.id)} className="btn btn-outline btn-sm">
                End
              </button>
            )}
          </li>
        ))}
        {list === null && <li className="p-4 text-sm text-ink-500">Loading…</li>}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {(list?.length ?? 0) > 1 && (
          <button type="button" onClick={() => end()} className="btn btn-outline btn-sm">
            End all the others
          </button>
        )}
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={async () => {
            if (!window.confirm("Sign out on every device, this one too?")) return;
            const r = await callAccount("sign-out-everywhere", {});
            if (r.ok) await onSignedOut();
            else setProblem(r.error);
          }}
        >
          Sign out everywhere
        </button>
      </div>
    </details>
  );
}

export function SecurityCard({
  userId,
  status,
  onNewKey,
  onSignedOut,
}: {
  userId: string;
  status: AccountStatus;
  onNewKey: (key: string) => void;
  onSignedOut: () => Promise<void>;
}) {
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">Keeping your account safe</h2>
      {status.hasPassphrase && !status.hasRecoveryKey && (
        <Note tone="problem">You have no recovery key. If you forget your passphrase, there will be no way back in. Please make one now.</Note>
      )}
      <div className="mt-4">
        {status.hasPassphrase && <RecoveryKeyForm userId={userId} status={status} onNewKey={onNewKey} />}
        {status.hasPassphrase && <PassphraseForm />}
        <Sessions onSignedOut={onSignedOut} />
      </div>
    </Card>
  );
}
