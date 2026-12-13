"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  addInvitesAction,
  dismissInviteRequestAction,
  listInviteRequestsAction,
  listInvitesAction,
  removeInviteAction,
} from "@/lib/server/actions/first-batch";
import type { Invite, InviteRequest } from "@/lib/server/data/first-batch";
import AdminGate from "@/components/admin/AdminGate";

const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

function People() {
  const { methods } = useAuth();
  const [invites, setInvites] = useState<Invite[]>([]);
  const [requests, setRequests] = useState<InviteRequest[]>([]);
  const [addresses, setAddresses] = useState("");
  const [note, setNote] = useState("");
  const [sendEmails, setSendEmails] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    const [i, r] = await Promise.all([listInvitesAction(), listInviteRequestsAction()]);
    setInvites(i);
    setRequests(r);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function invite(list: string, withEmail: boolean) {
    setBusy(true);
    setStatus("");
    const res = await addInvitesAction(list, note, withEmail);
    setBusy(false);
    if (!res.ok) return setStatus(res.error ?? "That didn't work.");
    const parts = [`Added ${res.added} ${res.added === 1 ? "address" : "addresses"}.`];
    if (res.skipped.length) parts.push(`Skipped ${res.skipped.join(", ")} (not a valid address).`);
    if (withEmail && res.added) parts.push(methods.email ? "Invitation emails are on their way." : "Email isn't set up yet, so no invitations were sent.");
    setStatus(parts.join(" "));
    setAddresses("");
    load();
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">Invite people</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          {methods.inviteOnly
            ? "Only addresses on this list (and admins) can create an account while sign-ups are invite-only."
            : "Sign-ups are open to everyone right now, so this list is only a record. Set SIGNUP_MODE=invite to limit new accounts to it."}
        </p>
        <form
          className="mt-5 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (addresses.trim()) invite(addresses, sendEmails);
          }}
        >
          <label className="block text-sm text-ink-800" htmlFor="invite-addresses">
            Email addresses, separated by commas or new lines
          </label>
          <textarea
            id="invite-addresses"
            rows={3}
            value={addresses}
            onChange={(e) => setAddresses(e.target.value)}
            className="w-full rounded-2xl border border-ink-200 bg-card px-4 py-3 text-sm text-ink-900 focus:border-flame-500 focus:outline-none"
          />
          <label className="block text-sm text-ink-800" htmlFor="invite-note">
            Note for yourself (optional)
          </label>
          <input
            id="invite-note"
            value={note}
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            placeholder="For example: Grace Church small group"
            className="w-full rounded-2xl border border-ink-200 bg-card px-4 py-2 text-sm text-ink-900 focus:border-flame-500 focus:outline-none"
          />
          <label className="flex items-center gap-2 text-sm text-ink-800">
            <input type="checkbox" checked={sendEmails} onChange={(e) => setSendEmails(e.target.checked)} />
            Email each new address an invitation
          </label>
          <button
            type="submit"
            disabled={busy || !addresses.trim()}
            className="inline-flex items-center rounded-full bg-flame-600 px-5 py-2 text-sm text-ink-50 hover:bg-flame-700 disabled:opacity-50"
          >
            {busy ? "Adding…" : "Add to the list"}
          </button>
          {status && (
            <p role="status" className="text-sm text-ink-700">
              {status}
            </p>
          )}
        </form>
      </section>

      <section>
        <h2 className="font-serif text-2xl text-ink-900">Asking for an invitation ({requests.length})</h2>
        {requests.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">Nobody is waiting.</p>
        ) : (
          <ul className="mt-4 divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-card">
            {requests.map((r) => (
              <li key={r.email} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="text-sm text-ink-900">{r.email}</div>
                  <div className="text-xs text-ink-500">
                    Asked {day(r.created_at)}
                    {r.note ? ` · “${r.note}”` : ""}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => invite(r.email, true)}
                    className="rounded-full bg-flame-600 px-4 py-1.5 text-xs text-ink-50 hover:bg-flame-700 disabled:opacity-50"
                  >
                    Invite
                  </button>
                  <button
                    disabled={busy}
                    onClick={async () => {
                      await dismissInviteRequestAction(r.email);
                      load();
                    }}
                    className="rounded-full border border-ink-300 px-4 py-1.5 text-xs text-ink-700 hover:border-ink-900 disabled:opacity-50"
                  >
                    Dismiss
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="font-serif text-2xl text-ink-900">Invited ({invites.length})</h2>
        {invites.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">No one has been invited yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-card">
            {invites.map((i) => (
              <li key={i.email} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="text-sm text-ink-900">{i.email}</div>
                  <div className="text-xs text-ink-500">
                    {i.accepted_at ? `Joined ${day(i.accepted_at)}` : `Invited ${day(i.created_at)}, not joined yet`}
                    {i.note ? ` · ${i.note}` : ""}
                  </div>
                </div>
                {!i.accepted_at && (
                  <button
                    disabled={busy}
                    onClick={async () => {
                      if (!window.confirm(`Remove ${i.email} from the invite list?`)) return;
                      await removeInviteAction(i.email);
                      load();
                    }}
                    className="rounded-full border border-ink-300 px-4 py-1.5 text-xs text-ink-700 hover:border-ink-900 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function AdminPeople() {
  return (
    <AdminGate>
      <People />
    </AdminGate>
  );
}
