"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  decideItemAction,
  moderationCountsAction,
  moderationLogAction,
  moderationQueueAction,
} from "@/lib/server/actions/safety";
import { CHECK_LABEL, ITEM_KINDS, KIND_LABEL, REASON_LABEL, type ItemKind, type LogEntry, type QueueItem, type QueueState } from "@/lib/safety";
import { EmptyState } from "@/components/ui/kit";
import AdminGate from "@/components/admin/AdminGate";

const STATES: { key: QueueState; label: string }[] = [
  { key: "waiting", label: "Waiting" },
  { key: "hidden", label: "Taken down" },
  { key: "shown", label: "Showing" },
  { key: "all", label: "All" },
];

const ACTION_LABEL: Record<string, string> = {
  show: "Showed",
  hide: "Took down",
  wait: "Put back to wait",
  answered: "Marked answered",
  delete: "Deleted",
  verified: "Verified",
  refused: "Refused",
  withdrawn: "Withdrew the verification of",
  "make admin": "Made an administrator",
  "make moderator": "Made a moderator",
  "remove role": "Took a role away",
};
const LOG_KIND: Record<string, string> = { ...KIND_LABEL, church_claim: "A church", staff: "People who help" };

type Counts = { kind: ItemKind; waiting: number; reported: number; hidden: number }[];

function Queue() {
  const [state, setState] = useState<QueueState>("waiting");
  const [kind, setKind] = useState<ItemKind | "all">("all");
  const [items, setItems] = useState<QueueItem[] | null>(null);
  const [counts, setCounts] = useState<Counts>([]);
  const [log, setLog] = useState<LogEntry[] | null>(null);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    const [q, c] = await Promise.all([moderationQueueAction(state, kind), moderationCountsAction()]);
    setItems(q);
    setCounts(c);
  }, [state, kind]);
  useEffect(() => {
    setItems(null);
    void load();
  }, [load]);

  async function decide(item: QueueItem, decision: string, reason: string) {
    if (decision === "delete" && !window.confirm("Delete this for good? It can't be brought back. Taking it down is usually better.")) return;
    setProblem("");
    const r = await decideItemAction(item.kind, item.id, decision, reason);
    if (!r.ok) setProblem(r.error ?? "That didn't work.");
    await load();
    if (log) setLog(await moderationLogAction());
  }

  return (
    <div className="space-y-6">
      <div className="card p-5 text-sm leading-relaxed text-ink-700">
        <p>
          Posts that may put someone in danger come first. You can&apos;t see whose account a post belongs to, and you don&apos;t
          need to. Take a post down if it could identify someone who didn&apos;t agree to it, if it asks for money or contact, or
          if it is cruel. Honest grief, doubt and anger belong here.
        </p>
        <p className="mt-2">
          If someone writes about ending their life, let the prayer through unless it describes how. The page they wrote it on
          has already shown them help lines. We have no way to reach them, so please don&apos;t promise that anyone will.
        </p>
      </div>

      <div role="group" aria-label="Which posts" className="flex flex-wrap gap-2">
        {STATES.map((s) => (
          <button key={s.key} type="button" aria-pressed={state === s.key} onClick={() => setState(s.key)} className={`chip min-h-[40px] ${state === s.key ? "chip-active" : ""}`}>
            {s.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Kind of post" className="flex flex-wrap gap-2">
        {(["all", ...ITEM_KINDS] as const).map((k) => {
          const c = counts.find((x) => x.kind === k);
          const n = k === "all" ? counts.reduce((a, x) => a + x.waiting + x.reported, 0) : c ? c.waiting + c.reported : 0;
          return (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`chip min-h-[40px] ${kind === k ? "chip-active" : ""}`}>
              {k === "all" ? "Every kind" : KIND_LABEL[k]}
              {n > 0 ? ` (${n})` : ""}
            </button>
          );
        })}
      </div>

      {problem && (
        <p role="alert" className="rounded-2xl border border-flame-500/60 bg-flame-50 p-4 text-sm text-ink-900">
          {problem}
        </p>
      )}

      {items === null ? (
        <p className="text-sm text-ink-500">Loading…</p>
      ) : items.length === 0 ? (
        <EmptyState glyph="hands" title={state === "waiting" ? "Nothing is waiting." : "Nothing here."} />
      ) : (
        <ul className="space-y-4">
          {items.map((i) => (
            <Item key={`${i.kind}-${i.id}-${i.state}`} item={i} onDecide={decide} />
          ))}
        </ul>
      )}

      <details className="card p-5" onToggle={async (e) => (e.currentTarget as HTMLDetailsElement).open && setLog(await moderationLogAction())}>
        <summary className="cursor-pointer font-medium text-ink-900">What moderators have done</summary>
        <ul className="mt-4 divide-y divide-ink-200 text-sm">
          {(log ?? []).map((l) => (
            <li key={l.id} className="py-3 leading-relaxed text-ink-800">
              <span className="text-ink-500">{new Date(l.at).toLocaleString()}</span> · {l.moderator} ·{" "}
              {ACTION_LABEL[l.action] ?? l.action} · {LOG_KIND[l.kind] ?? l.kind}
              {l.reason ? ` · “${l.reason}”` : ""}
            </li>
          ))}
          {log?.length === 0 && <li className="py-3 text-ink-500">Nothing yet.</li>}
        </ul>
      </details>
    </div>
  );
}

function Item({ item: i, onDecide }: { item: QueueItem; onDecide: (i: QueueItem, decision: string, reason: string) => Promise<void> }) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (decision: string) => {
    setBusy(true);
    await onDecide(i, decision, reason);
    setBusy(false);
  };
  return (
    <li className="card p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="eyebrow">{KIND_LABEL[i.kind]}</div>
          <div className="mt-1 font-serif text-lg text-ink-900">
            {i.shown_name?.trim() || "No name"}
            {i.place ? ` · ${i.place}` : ""}
          </div>
        </div>
        <div className="text-xs text-ink-500">
          {new Date(i.created_at).toLocaleString()}
          {i.edited_at ? " · edited since" : ""} · {i.state === "waiting" ? "waiting" : i.state === "shown" ? "showing" : "taken down"}
          {i.status === "answered" ? ", answered" : ""}
        </div>
      </div>
      {i.parts.map((p) => (
        <div key={p.label} className="mt-3">
          {i.parts.length > 1 && <div className="text-xs text-ink-500">{p.label}</div>}
          <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink-800">{p.text}</p>
        </div>
      ))}
      {i.reasons.length > 0 && (
        <p className="mt-3 text-sm text-ink-700">
          The automatic check noticed: {i.reasons.map((r) => CHECK_LABEL[r] ?? r).join(", ").toLowerCase()}.
        </p>
      )}
      {i.reports.length > 0 && (
        <div className="mt-3 rounded-2xl border border-flame-500/40 bg-flame-50 p-4 text-sm leading-relaxed text-ink-900">
          <div className="font-medium">
            {i.report_count} {i.report_count === 1 ? "report" : "reports"}
          </div>
          <ul className="mt-1 space-y-1">
            {i.reports.map((r, n) => (
              <li key={n}>
                {REASON_LABEL[r.reason] ?? r.reason}
                {r.note ? `: “${r.note}”` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
      <label className="mt-4 block text-xs text-ink-600">
        Why, for the log (other moderators see it, the writer doesn&apos;t)
        <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} className="input mt-1 text-base" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {(i.state !== "shown" || i.reports.length > 0) && (
          <button type="button" disabled={busy} onClick={() => act("show")} className="btn btn-primary btn-sm min-h-[40px] disabled:opacity-50">
            {i.kind === "testimony" ? "Publish it" : i.state === "shown" ? "Keep it up" : "Show it"}
          </button>
        )}
        {i.state !== "hidden" && (
          <button type="button" disabled={busy} onClick={() => act("hide")} className="btn btn-outline btn-sm min-h-[40px] disabled:opacity-50">
            {i.state === "waiting" ? "Don't show it" : "Take it down"}
          </button>
        )}
        {i.state !== "waiting" && (
          <button type="button" disabled={busy} onClick={() => act("wait")} className="btn btn-outline btn-sm min-h-[40px] disabled:opacity-50">
            Put it back to wait
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => act("delete")} className="btn btn-ghost btn-sm min-h-[40px] disabled:opacity-50">
          Delete for good
        </button>
      </div>
      {i.kind === "testimony" && (
        <p className="mt-2 text-xs text-ink-500">
          Only an administrator can publish a story. The city and contact are on the{" "}
          <Link href="/admin/testimonies" className="link-underline text-flame-700">
            testimonies page
          </Link>
          .
        </p>
      )}
    </li>
  );
}

export default function AdminModeration() {
  return (
    <AdminGate moderators>
      <Queue />
    </AdminGate>
  );
}
