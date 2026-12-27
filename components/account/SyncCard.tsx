"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { callAccount } from "@/lib/auth-client";
import { recoveryProof } from "@/lib/recovery-key";
import {
  SYNC_PREFS_EVENT,
  SYNC_STATE_EVENT,
  chooseKinds,
  chosenKinds,
  clearCloudCopy,
  hasVaultKey,
  isSyncOn,
  lastSync,
  openVault,
  otherSlotSyncing,
  setSyncOn,
  syncNow,
  turnSyncOn,
  type SyncState,
} from "@/lib/cloud-sync";
import { loadSlots } from "@/lib/slots";
import { SYNC_LABELS, isPrivateKind, type SyncKey } from "@/lib/sync-keys";
import { Card, Note, TextField } from "@/components/account/ui";

export default function SyncCard({ userId, hasRecoveryKey }: { userId: string; hasRecoveryKey: boolean }) {
  const [on, setOn] = useState(false);
  const [kinds, setKinds] = useState<SyncKey[]>([]);
  const [state, setState] = useState<SyncState | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  // The private kind someone ticked before this device had the key.
  const [wanted, setWanted] = useState<SyncKey | null>(null);

  useEffect(() => {
    const read = () => {
      setOn(isSyncOn(userId));
      setKinds(chosenKinds().list);
      setState(lastSync());
    };
    read();
    for (const e of [SYNC_PREFS_EVENT, SYNC_STATE_EVENT, "storage"]) window.addEventListener(e, read);
    return () => {
      for (const e of [SYNC_PREFS_EVENT, SYNC_STATE_EVENT, "storage"]) window.removeEventListener(e, read);
    };
  }, [userId]);

  async function flip(next: boolean) {
    setNote(null);
    if (!next) {
      setSyncOn(userId, false);
      setNote({ text: "Sync is off on this device. Nothing more will be sent from here. Your account keeps the last copy until you clear it." });
      return;
    }
    const other = otherSlotSyncing(userId);
    if (other) {
      const name = loadSlots().find((s) => s.id === other)?.name ?? "Someone else";
      setNote({ text: `${name}, who also uses this device, already syncs with this account. Two people in one account would mix your records together, so please make an account of your own.`, bad: true });
      return;
    }
    setBusy(true);
    const s = await turnSyncOn(userId);
    setBusy(false);
    setNote(s.ok ? { text: "Sync is on. What you ticked below is saved to your account and brought in from your other devices." } : { text: s.error ?? "", bad: true });
  }

  function tick(key: SyncKey, extra: SyncKey[], checked: boolean) {
    setNote(null);
    if (checked && isPrivateKind(key) && !hasVaultKey(userId)) {
      setWanted(key);
      return;
    }
    const group = [key, ...extra];
    chooseKinds(checked ? [...kinds, ...group] : kinds.filter((k) => !group.includes(k)));
  }

  const row = ({ key, label, with: extra = [] }: (typeof SYNC_LABELS)[number]) => (
    <li key={key}>
      <label className="flex cursor-pointer items-start gap-3 py-1.5 text-sm text-ink-800">
        <input
          type="checkbox"
          checked={kinds.includes(key)}
          disabled={!on}
          onChange={(e) => tick(key, extra, e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
        />
        <span>{label}</span>
      </label>
    </li>
  );

  const waiting = on ? (state?.waiting ?? []) : [];

  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">Sync</h2>
      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-ink-200 bg-card-subtle p-4">
        <input
          type="checkbox"
          role="switch"
          aria-checked={on}
          checked={on}
          disabled={busy}
          onChange={(e) => void flip(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
        />
        <span>
          <span className="block font-medium text-ink-900">Carry my walk between my devices</span>
          <span className="mt-0.5 block text-sm leading-relaxed text-ink-600">
            Off unless you turn it on, on each device. You choose what is carried, and what you delete on one device is
            deleted on the others. Your Secret Place is never included.
          </span>
        </span>
      </label>
      {note && <Note tone={note.bad ? "problem" : "plain"}>{note.text}</Note>}
      {on && state && !state.ok && <Note tone="problem">{state.error}</Note>}
      {on && state?.ok && !note && <p className="mt-3 text-xs text-ink-500">Last synced {new Date(state.at).toLocaleTimeString()}.</p>}

      {waiting.length > 0 && (
        <OpenVault
          userId={userId}
          text={`Your account holds ${waiting.length === 1 ? "a private kind of record" : "private kinds of record"} this device can't open yet. Enter your recovery key to open ${waiting.length === 1 ? "it" : "them"} here.`}
          onOpen={() => void syncNow(userId)}
        />
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <fieldset disabled={!on} className={on ? "" : "opacity-60"}>
          <legend className="font-medium text-ink-900">Everyday records</legend>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Saved to your account as they are, so the people who run this site could read them. Untick any you&apos;d rather keep here.
          </p>
          <ul className="mt-2">{SYNC_LABELS.filter((l) => !isPrivateKind(l.key)).map(row)}</ul>
        </fieldset>
        <fieldset disabled={!on} className={on ? "" : "opacity-60"}>
          <legend className="font-medium text-ink-900">Private records</legend>
          <p className="mt-1 text-xs leading-relaxed text-ink-500">
            Off until you tick each one. They&apos;re locked on this device before they&apos;re sent, with a key made from your recovery
            key, so we can&apos;t read them. Without that key, nobody can open them for you.
          </p>
          <ul className="mt-2">{SYNC_LABELS.filter((l) => isPrivateKind(l.key)).map(row)}</ul>
          {wanted && !hasRecoveryKey && (
            <Note>To lock these you need a recovery key, which comes with an account that has a passphrase. They stay on this device for now.</Note>
          )}
          {wanted && hasRecoveryKey && (
            <OpenVault
              userId={userId}
              text="Enter your recovery key once, so this device can lock and open your private records."
              onOpen={() => {
                chooseKinds([...kinds, wanted]);
                setWanted(null);
              }}
              onCancel={() => setWanted(null)}
            />
          )}
        </fieldset>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-ink-500">
        Never synced: your Secret Place, Bible highlights and notes, chapters read, reading-plan dates, reminders, searches and
        the books you&apos;ve kept for offline reading. To move everything to another device, use the backup on your{" "}
        <Link href="/me" className="link-underline text-flame-700">
          Me page
        </Link>
        .
      </p>

      <div className="mt-5 border-t border-ink-200 pt-5">
        <button
          type="button"
          disabled={busy}
          className="btn btn-outline btn-sm disabled:opacity-50"
          onClick={async () => {
            if (!window.confirm("Clear everything sync has saved to your account? What's on your devices stays, and they stop syncing.")) return;
            setBusy(true);
            const r = await clearCloudCopy(userId);
            setBusy(false);
            setNote(r.ok ? { text: "Your synced copy has been cleared, and nothing more will be sent." } : { text: r.error ?? "", bad: true });
          }}
        >
          Clear my synced copy
        </button>
      </div>
    </Card>
  );
}

function OpenVault({ userId, text, onOpen, onCancel }: { userId: string; text: string; onOpen: () => void; onCancel?: () => void }) {
  const [key, setKey] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setProblem("");
    const proof = await recoveryProof(key).catch(() => null);
    if (!proof) return setProblem("That doesn't look like a recovery key. It has 7 groups of 4 letters and numbers.");
    setBusy(true);
    // Make sure it's this account's current key before locking anything with it.
    const known = await callAccount("check-recovery-key", { recoveryProof: proof });
    const r = known.ok ? await openVault(userId, key) : known;
    setBusy(false);
    if (r.ok) onOpen();
    else setProblem(r.error ?? "That didn't work. Please try again.");
  }
  return (
    <form onSubmit={submit} className="mt-4 space-y-3 rounded-2xl border border-ink-200 bg-card-subtle p-4">
      <p className="text-sm leading-relaxed text-ink-800">{text} It is used here and never sent.</p>
      <TextField label="Recovery key" value={key} onChange={setKey} autoComplete="off" autoCapitalize="characters" spellCheck={false} required />
      {problem && <Note tone="problem">{problem}</Note>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm disabled:opacity-50">
          {busy ? "Checking…" : "Open"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn btn-ghost btn-sm">
            Not now
          </button>
        )}
      </div>
    </form>
  );
}
