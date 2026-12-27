"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/shell";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { ArrowIcon, CheckIcon, LockIcon } from "@/components/library/icons";
import {
  createClaim,
  deleteClaim,
  listMyClaims,
  updateClaim,
  type ChurchClaim,
} from "@/lib/pastor";

/* ──────────────────────────────────────────────────────────────────
   ClaimChurchPanel — pastor signs in, claims their church, and can
   edit or remove the claim. Stored in the Postgres database.
────────────────────────────────────────────────────────────────── */

const empty = {
  church_name: "",
  city: "",
  country: "",
  tradition: "",
  osm_id: "",
  service_times: "",
  contact_email: "",
  pastor_name: "",
  pastor_role: "",
  notes: "",
  evidence: "",
};

type Draft = typeof empty;

export default function ClaimChurchPanel() {
  const { configured, ready, user } = useAuth();
  const [claims, setClaims] = useState<ChurchClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft>(empty);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [statusKind, setStatusKind] = useState<"ok" | "error">("ok");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!configured || !ready || !user) {
      setLoading(false);
      return;
    }
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configured, ready, user]);

  async function refresh() {
    setLoading(true);
    const list = await listMyClaims();
    setClaims(list);
    setLoading(false);
  }

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  function startEdit(c: ChurchClaim) {
    setEditingId(c.id);
    setDraft({
      church_name: c.church_name ?? "",
      city: c.city ?? "",
      country: c.country ?? "",
      tradition: c.tradition ?? "",
      osm_id: c.osm_id ?? "",
      service_times: c.service_times ?? "",
      contact_email: c.contact_email ?? "",
      pastor_name: c.pastor_name ?? "",
      pastor_role: c.pastor_role ?? "",
      notes: c.notes ?? "",
      evidence: c.evidence ?? "",
    });
    setStatus("");
    // Bring the form (not the top of the page) into view and start typing in it.
    window.requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      formRef.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(empty);
    setStatus("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft.church_name || !draft.city || !draft.country) {
      setStatusKind("error");
      setStatus("Church name, city, and country are required.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const payload = {
        ...draft,
        tradition: draft.tradition || null,
        osm_id: draft.osm_id || null,
        service_times: draft.service_times || null,
        contact_email: draft.contact_email || null,
        pastor_name: draft.pastor_name || null,
        pastor_role: draft.pastor_role || null,
        notes: draft.notes || null,
        evidence: draft.evidence || null,
      };
      const res = editingId
        ? await updateClaim(editingId, payload)
        : await createClaim(payload);
      if (!res.ok) {
        setStatusKind("error");
        setStatus(res.error ?? "Could not save.");
      } else {
        setDraft(empty);
        setEditingId(null);
        setStatusKind("ok");
        setStatus(editingId ? "Claim updated." : "Thank you. Someone will check your claim. You'll see the answer here.");
        toast(editingId ? "Claim updated." : "Claim sent for checking.");
        await refresh();
      }
    } catch {
      setStatusKind("error");
      setStatus("Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setConfirmRemove(null);
    setBusy(true);
    try {
      const res = await deleteClaim(id);
      if (!res.ok) {
        setStatusKind("error");
        setStatus(res.error ?? "Could not delete.");
      } else {
        if (editingId === id) cancelEdit();
        setStatusKind("ok");
        setStatus("Claim removed.");
        toast("Claim removed.");
        await refresh();
      }
    } catch {
      setStatusKind("error");
      setStatus("Could not delete.");
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return (
      <Card>
        <div role="status" aria-live="polite">
          <span className="sr-only">Checking whether you're signed in…</span>
          <div className="skeleton h-3 w-28 rounded" />
          <div className="skeleton mt-4 h-7 w-3/5 rounded" />
          <div className="skeleton mt-4 h-4 w-4/5 rounded" />
          <div className="skeleton mt-6 h-11 w-44 rounded-full" />
        </div>
      </Card>
    );
  }

  if (!configured) {
    return (
      <StateCard glyph="settings" eyebrow="Setup needed" title="Pastor accounts aren't yet enabled.">
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Pastor accounts open once the site&apos;s database is connected. Please check back soon.
        </p>
      </StateCard>
    );
  }

  if (!user) {
    return (
      <StateCard
        glyph="key"
        eyebrow="Sign in to claim"
        title="If you're a pastor, deacon or elder, please sign in first."
      >
        <p className="mt-2 text-sm leading-relaxed text-ink-700">
          Your claim is tied to your account, and someone checks it before any newcomer's request reaches you.
        </p>
        <Link href="/account" className="btn btn-primary mt-5">
          Sign in to continue
          <ArrowIcon size={15} />
        </Link>
      </StateCard>
    );
  }

  return (
    <div className="space-y-8">
      {/* Existing claims */}
      {loading && (
        <div aria-hidden className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="card p-5">
              <div className="skeleton h-5 w-2/3 rounded" />
              <div className="skeleton mt-3 h-3.5 w-1/2 rounded" />
              <div className="skeleton mt-5 h-8 w-32 rounded-full" />
            </div>
          ))}
        </div>
      )}

      {!loading && claims.length > 0 && (
        <section aria-labelledby="your-claims">
          <h2 id="your-claims" className="font-serif text-2xl text-ink-900 md:text-3xl">
            Your claimed churches
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {claims.map((c) => (
              <li
                key={c.id}
                className={`card flex flex-col gap-4 p-5 ${
                  editingId === c.id ? "!border-flame-500" : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="min-w-0 font-serif text-xl leading-snug text-ink-900">
                      {c.church_name}
                    </h3>
                    {c.verified ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-flame-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-flame-700">
                        <CheckIcon size={12} />
                        Verified
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-600">
                        {c.status === "refused" ? "Not verified" : c.status === "withdrawn" ? "Withdrawn" : "Being checked"}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-sm text-ink-600">
                    {c.city}, {c.country}
                    {c.tradition && <> · {c.tradition}</>}
                  </div>
                  {c.pastor_name && (
                    <div className="mt-0.5 text-sm text-ink-500">
                      {c.pastor_role || "Pastor"}: {c.pastor_name}
                    </div>
                  )}
                  {c.status === "pending" && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-600">
                      Newcomers&apos; requests open to you once someone has checked that you serve here.
                    </p>
                  )}
                  {c.review_reason && c.status !== "verified" && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-800">
                      Why: {c.review_reason}
                      {c.status === "refused" ? " You can edit how we can check it, and it will be looked at again." : ""}
                    </p>
                  )}
                </div>
                {confirmRemove === c.id ? (
                  <div className="mt-auto flex flex-wrap items-center gap-2" role="group" aria-label={`Remove ${c.church_name}?`}>
                    <span className="mr-1 text-sm text-ink-700">Remove this claim?</span>
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      disabled={busy}
                      className="btn btn-dark btn-sm"
                    >
                      Yes, remove
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(null)}
                      className="btn btn-outline btn-sm"
                    >
                      Keep it
                    </button>
                  </div>
                ) : (
                  <div className="mt-auto flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(c)}
                      className="btn btn-outline btn-sm"
                      aria-label={`Edit ${c.church_name}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemove(c.id)}
                      className="btn btn-ghost btn-sm"
                      aria-label={`Remove ${c.church_name}`}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Form */}
      <Card>
        <div className="eyebrow">{editingId ? "Edit claim" : "Claim a church"}</div>
        <h2 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">
          {editingId ? "Update your church's details." : "Tell us about your church."}
        </h2>
        <p className="mt-2 text-sm text-ink-600">
          You can claim multiple churches if you serve in more than one.
        </p>

        <form ref={formRef} onSubmit={submit} noValidate className="mt-6 scroll-mt-6 space-y-7">
          <FieldGroup legend="The church">
            <Field
              label="Church name"
              required
              value={draft.church_name}
              onChange={(v) => set("church_name", v)}
              placeholder="St. Paul's Anglican, Lagos"
              autoComplete="organization"
            />
            <Field
              label="Tradition"
              value={draft.tradition}
              onChange={(v) => set("tradition", v)}
              placeholder="Anglican / Reformed / Pentecostal …"
            />
            <Field
              label="City"
              required
              value={draft.city}
              onChange={(v) => set("city", v)}
              placeholder="Lagos"
              autoComplete="address-level2"
            />
            <Field
              label="Country"
              required
              value={draft.country}
              onChange={(v) => set("country", v)}
              placeholder="Nigeria"
              autoComplete="country-name"
            />
            <Field
              label="OpenStreetMap ID (optional)"
              value={draft.osm_id}
              onChange={(v) => set("osm_id", v)}
              placeholder="node/12345 or way/67890"
            />
            <Field
              label="Service times"
              value={draft.service_times}
              onChange={(v) => set("service_times", v)}
              placeholder="Sun 9am & 11am · Wed 7pm prayer"
            />
          </FieldGroup>

          <FieldGroup legend="You">
            <Field
              label="Your name"
              value={draft.pastor_name}
              onChange={(v) => set("pastor_name", v)}
              placeholder="Pastor Daniel"
              autoComplete="name"
            />
            <Field
              label="Your role"
              value={draft.pastor_role}
              onChange={(v) => set("pastor_role", v)}
              placeholder="Senior pastor / Elder / Deacon"
            />
            <Field
              label="Contact email"
              type="email"
              value={draft.contact_email}
              onChange={(v) => set("contact_email", v)}
              placeholder="pastor@church.org"
              autoComplete="email"
            />
          </FieldGroup>

          <NotesField value={draft.notes} onChange={(v) => set("notes", v)} />

          <div>
            <label htmlFor="claim-evidence" className="eyebrow block">
              How can we check that you serve here?
            </label>
            <textarea
              id="claim-evidence"
              rows={3}
              maxLength={2000}
              value={draft.evidence}
              onChange={(e) => set("evidence", e.target.value)}
              placeholder="The church's website or public phone number, a page that names you, or someone at your denomination we can ask"
              className="input mt-2 text-base"
            />
            <p className="mt-1.5 text-xs leading-relaxed text-ink-500">
              Only you and our administrators can read this. Please don&apos;t give identity document numbers or photos.
            </p>
          </div>

          {status && (
            <p
              role={statusKind === "error" ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-sm ${
                statusKind === "error"
                  ? "border-flame-500/50 bg-flame-50 text-ink-900"
                  : "border-ink-200 bg-card-subtle text-ink-700"
              }`}
            >
              {status}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-ink-200 pt-5">
            <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-50">
              {busy ? "Saving…" : editingId ? "Update" : "Send my claim"}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="btn btn-outline">
                Cancel
              </button>
            )}
            <Link href="/connect/dashboard" className="btn btn-ghost sm:ml-auto">
              Open dashboard
              <ArrowIcon size={15} />
            </Link>
          </div>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-500">
            <LockIcon size={13} className="mt-0.5 shrink-0" />
            Until an administrator has checked your claim, you can&apos;t see anyone&apos;s request, name or contact. Your claim is
            tied to your sign-in, and you can edit or remove it here at any time. Changing the church, the city, the country
            or your name means it is checked again.
          </p>
        </form>
      </Card>
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="card glow-ring p-6 md:p-9">{children}</div>;
}

function StateCard({
  glyph,
  eyebrow,
  title,
  children,
}: {
  glyph: GlyphId;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          aria-hidden
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700"
        >
          <Glyph id={glyph} size={28} strokeWidth={1.5} />
        </span>
        <div className="min-w-0">
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">{title}</h2>
          {children}
        </div>
      </div>
    </Card>
  );
}

function FieldGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="font-serif text-lg text-ink-900">{legend}</legend>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function NotesField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="eyebrow block">
        Anything else we should know
      </label>
      <textarea
        id={id}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Languages spoken, kids ministry, accessibility…"
        className="input mt-2 text-base"
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="eyebrow block">
        {label}
        {required && <span className="ml-1 normal-case tracking-normal text-ink-500">(required)</span>}
      </label>
      {/* 16px text so iOS doesn't zoom the page when the field takes focus. */}
      <input
        id={id}
        type={type}
        required={required}
        aria-required={required || undefined}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input mt-2 text-base"
      />
    </div>
  );
}
