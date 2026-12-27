"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  addInvitesAction,
  createInviteCodeAction,
  dismissInviteRequestAction,
  listInviteCodesAction,
  listStaffAction,
  revokeInviteCodeAction,
  setStaffRoleAction,
  listInviteRequestsAction,
  listInvitesAction,
  removeInviteAction,
} from "@/lib/server/actions/first-batch";
import { formatInviteCode } from "@/lib/invite-code";
import { copyText } from "@/components/library/CopyLinkButton";
import type { Invite, InviteCode, InviteRequest, StaffMember } from "@/lib/server/data/first-batch";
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
      <Codes inviteOnly={methods.inviteOnly} />
      <Staff />
      <section className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">Invite people by email address</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          {methods.inviteOnly
            ? "While sign-ups are by invitation, someone who signs in by email or Google needs to be on this list. Someone who makes an account with a name needs a code instead."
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

function Codes({ inviteOnly }: { inviteOnly: boolean }) {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [note, setNote] = useState("");
  const [uses, setUses] = useState("1");
  const [days, setDays] = useState("30");
  const [status, setStatus] = useState("");
  const load = useCallback(async () => setCodes(await listInviteCodesAction()), []);
  useEffect(() => {
    void load();
  }, [load]);
  const state = (c: InviteCode) =>
    c.revoked_at ? "stopped" : c.expires_at && new Date(c.expires_at) < new Date() ? "expired" : c.uses >= c.max_uses ? "used up" : "working";
  return (
    <section className="card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-ink-900">Invitation codes</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        {inviteOnly
          ? "For people with no email address. Whoever has a code can make one account with it, so give it to people you know."
          : "Sign-ups are open to everyone right now, so nobody needs a code. Set SIGNUP_MODE=invite to ask for one."}
      </p>
      <form
        className="mt-5 grid gap-3 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await createInviteCodeAction({ note, maxUses: Number(uses) || 1, days: Number(days) || 0 });
          setStatus(r.ok && r.code ? `New code: ${formatInviteCode(r.code.code)}` : (r.error ?? "That didn't work."));
          setNote("");
          await load();
        }}
      >
        <label className="text-sm text-ink-800 sm:col-span-2">
          Note for yourself (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="For example: youth group" className="input mt-1 text-base" />
        </label>
        <label className="text-sm text-ink-800">
          How many people can use it
          <input type="number" min={1} max={500} value={uses} onChange={(e) => setUses(e.target.value)} className="input mt-1 text-base" />
        </label>
        <label className="text-sm text-ink-800">
          Works for how many days (0 for no end)
          <input type="number" min={0} max={365} value={days} onChange={(e) => setDays(e.target.value)} className="input mt-1 text-base" />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-primary btn-sm min-h-[40px]">
            Make a code
          </button>
          {status && (
            <p role="status" className="mt-3 text-sm text-ink-800">
              {status}
            </p>
          )}
        </div>
      </form>
      {codes.length > 0 && (
        <ul className="mt-5 divide-y divide-ink-200 rounded-2xl border border-ink-200">
          {codes.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="font-mono text-ink-900">{formatInviteCode(c.code)}</span>
                <div className="text-xs text-ink-500">
                  {state(c)} · used {c.uses} of {c.max_uses}
                  {c.expires_at ? ` · until ${day(c.expires_at)}` : ""}
                  {c.note ? ` · ${c.note}` : ""}
                </div>
              </div>
              {state(c) === "working" && (
                <div className="flex gap-2">
                  <button type="button" className="btn btn-outline btn-sm" onClick={async () => setStatus((await copyText(formatInviteCode(c.code))) ? "Copied." : "Couldn't copy.")}>
                    Copy
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={async () => {
                      await revokeInviteCodeAction(c.id);
                      await load();
                    }}
                  >
                    Stop it
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Staff() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState<"moderator" | "admin">("moderator");
  const [status, setStatus] = useState("");
  const load = useCallback(async () => setStaff(await listStaffAction()), []);
  useEffect(() => {
    void load();
  }, [load]);
  async function set(name: string, r: "moderator" | "admin" | null) {
    const res = await setStaffRoleAction(name, r);
    setStatus(res.ok ? "Done." : (res.error ?? "That didn't work."));
    await load();
    return res.ok;
  }
  return (
    <section className="card p-6 md:p-8">
      <h2 className="font-serif text-2xl text-ink-900">People who help</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        A moderator can read the queue and take posts down or let them through. An administrator can also publish testimonies,
        verify churches, invite people, read feedback and give these roles. Give them only to people you know and trust.
      </p>
      <form
        className="mt-5 flex flex-wrap items-end gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          if (role === "admin" && !window.confirm(`Make ${handle} an administrator? They will be able to do everything you can here.`)) return;
          if (await set(handle, role)) setHandle("");
        }}
      >
        <label className="min-w-0 flex-1 basis-48 text-sm text-ink-800">
          Their name on this site
          <input value={handle} onChange={(e) => setHandle(e.target.value)} autoCapitalize="none" spellCheck={false} required className="input mt-1 text-base" />
        </label>
        <label className="text-sm text-ink-800">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value as "moderator" | "admin")} className="input mt-1 text-base">
            <option value="moderator">Moderator</option>
            <option value="admin">Administrator</option>
          </select>
        </label>
        <button type="submit" className="btn btn-primary btn-sm min-h-[44px]">
          Add
        </button>
      </form>
      {status && (
        <p role="status" className="mt-3 text-sm text-ink-800">
          {status}
        </p>
      )}
      {staff.length > 0 && (
        <ul className="mt-5 divide-y divide-ink-200 rounded-2xl border border-ink-200">
          {staff.map((s) => (
            <li key={s.user_id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <span className="text-ink-900">{s.label}</span>
                <div className="text-xs text-ink-500">
                  {s.role === "admin" ? "Administrator" : "Moderator"} since {day(s.granted_at)}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => window.confirm(`Take the role away from ${s.label}?`) && void set(s.label, null)}
              >
                Take away
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminPeople() {
  return (
    <AdminGate>
      <People />
    </AdminGate>
  );
}
