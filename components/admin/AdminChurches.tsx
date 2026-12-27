"use client";

import { useCallback, useEffect, useState } from "react";
import { adminListClaims, adminReviewClaim, type AdminClaim, type ClaimStatus } from "@/lib/pastor";
import { EmptyState } from "@/components/ui/kit";
import AdminGate from "@/components/admin/AdminGate";

const TABS: { key: ClaimStatus | "all"; label: string }[] = [
  { key: "pending", label: "Waiting" },
  { key: "verified", label: "Verified" },
  { key: "refused", label: "Refused" },
  { key: "withdrawn", label: "Withdrawn" },
  { key: "all", label: "All" },
];

function Claims() {
  const [tab, setTab] = useState<ClaimStatus | "all">("pending");
  const [claims, setClaims] = useState<AdminClaim[] | null>(null);
  const load = useCallback(async () => setClaims(await adminListClaims(tab)), [tab]);
  useEffect(() => {
    setClaims(null);
    void load();
  }, [load]);
  return (
    <div className="space-y-6">
      <div className="card p-5 text-sm leading-relaxed text-ink-700">
        <p>
          A verified claimant can see the name, contact and note of newcomers who ask for a church in that city. Until you verify
          a claim, the database gives them nothing.
        </p>
        <p className="mt-2">
          Check it yourself, with details you found rather than ones the claimant gave: call the church on the number on its own
          website or sign, or ask its denomination, and speak to someone other than the claimant. If you can&apos;t confirm it,
          leave it waiting or refuse it with a reason they can act on.
        </p>
      </div>
      <div role="group" aria-label="Which claims" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)} className={`chip min-h-[40px] ${tab === t.key ? "chip-active" : ""}`}>
            {t.label}
          </button>
        ))}
      </div>
      {claims === null ? (
        <p className="text-sm text-ink-500">Loading…</p>
      ) : claims.length === 0 ? (
        <EmptyState glyph="church" title={tab === "pending" ? "No church is waiting." : "Nothing here."} />
      ) : (
        <ul className="space-y-4">
          {claims.map((c) => (
            <Claim key={`${c.id}-${c.status}`} claim={c} onDone={load} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Claim({ claim: c, onDone }: { claim: AdminClaim; onDone: () => Promise<void> }) {
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  async function review(status: "verified" | "refused" | "withdrawn") {
    setProblem("");
    if (status !== "verified" && !reason.trim()) return setProblem("Please write a reason. The claimant will see it.");
    if (status === "verified" && !window.confirm(`Verify ${c.church_name}? They will then see newcomers' contact details in ${c.city}.`)) return;
    setBusy(true);
    const r = await adminReviewClaim(c.id, status, reason);
    setBusy(false);
    if (!r.ok) return setProblem(r.error ?? "That didn't work.");
    await onDone();
  }
  const facts: [string, string | null][] = [
    ["Who they say they are", [c.pastor_name, c.pastor_role].filter(Boolean).join(", ") || null],
    ["Their name on this site", c.claimant],
    ["Church tradition", c.tradition],
    ["Contact they gave", c.contact_email],
    ["Service times", c.service_times],
    ["On OpenStreetMap", c.osm_id],
    ["Notes", c.notes],
    ["How to check, in their words", c.evidence],
    ["Reason you gave", c.review_reason],
  ];
  return (
    <li className="card p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-serif text-xl text-ink-900">
          {c.church_name} · {c.city}, {c.country}
        </h2>
        <span className="text-xs text-ink-500">
          {c.status}
          {c.reviewed_at ? ` ${new Date(c.reviewed_at).toLocaleDateString()}` : ""} · claimed {new Date(c.created_at).toLocaleDateString()}
        </span>
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        {facts
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-ink-500">{k}</dt>
              <dd className="whitespace-pre-wrap break-words text-ink-800">{v}</dd>
            </div>
          ))}
      </dl>
      <label className="mt-4 block text-xs text-ink-600">
        Reason (needed to refuse or withdraw, and the claimant sees it)
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={500} className="input mt-1 text-base" />
      </label>
      {problem && (
        <p role="alert" className="mt-2 text-sm text-flame-700">
          {problem}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {c.status !== "verified" && (
          <button type="button" disabled={busy} onClick={() => review("verified")} className="btn btn-primary btn-sm min-h-[40px] disabled:opacity-50">
            I&apos;ve checked it. Verify
          </button>
        )}
        {c.status === "pending" && (
          <button type="button" disabled={busy} onClick={() => review("refused")} className="btn btn-outline btn-sm min-h-[40px] disabled:opacity-50">
            Refuse
          </button>
        )}
        {c.status === "verified" && (
          <button type="button" disabled={busy} onClick={() => review("withdrawn")} className="btn btn-outline btn-sm min-h-[40px] disabled:opacity-50">
            Withdraw the verification
          </button>
        )}
      </div>
    </li>
  );
}

export default function AdminChurches() {
  return (
    <AdminGate>
      <Claims />
    </AdminGate>
  );
}
