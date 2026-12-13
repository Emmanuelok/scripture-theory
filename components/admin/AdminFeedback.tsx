"use client";

import { useCallback, useEffect, useState } from "react";
import { deleteFeedbackAction, listFeedbackAction, setFeedbackStatusAction } from "@/lib/server/actions/first-batch";
import type { FeedbackItem, FeedbackStatus } from "@/lib/server/data/first-batch";
import AdminGate from "@/components/admin/AdminGate";

const TABS: { key: FeedbackStatus | "all"; label: string }[] = [
  { key: "new", label: "New" },
  { key: "read", label: "Read" },
  { key: "done", label: "Done" },
  { key: "all", label: "All" },
];

const KIND_LABEL: Record<FeedbackItem["kind"], string> = {
  idea: "Idea",
  problem: "Something's wrong",
  thanks: "Thanks",
  other: "Other",
};

function Inbox() {
  const [tab, setTab] = useState<FeedbackStatus | "all">("new");
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setItems(await listFeedbackAction(tab));
  }, [tab]);

  useEffect(() => {
    setItems(null);
    load();
  }, [load]);

  async function setStatus(id: string, status: FeedbackStatus) {
    setBusy(id);
    await setFeedbackStatusAction(id, status);
    setBusy(null);
    load();
  }

  return (
    <div>
      <div role="tablist" aria-label="Filter feedback" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              tab === t.key ? "bg-ink-900 text-ink-50" : "border border-ink-300 text-ink-700 hover:border-ink-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {items === null ? (
        <p className="mt-6 text-sm text-ink-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-6 text-sm text-ink-500">Nothing here.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {items.map((f) => (
            <li key={f.id} className="rounded-2xl border border-ink-200 bg-card p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-500">
                <span>
                  <span className="font-medium text-flame-700">{KIND_LABEL[f.kind]}</span>
                  {" · "}
                  {new Date(f.created_at).toLocaleString()}
                  {f.page ? ` · from ${f.page}` : ""}
                  {f.from_member ? " · signed in" : " · visitor"}
                </span>
                <span>{f.status === "new" ? "New" : f.status === "read" ? "Read" : "Done"}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink-900">{f.body}</p>
              {f.contact && (
                <p className="mt-2 text-xs text-ink-600">
                  Would like a reply at <a className="underline" href={`mailto:${f.contact}`}>{f.contact}</a>
                </p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {f.status !== "read" && (
                  <button disabled={busy === f.id} onClick={() => setStatus(f.id, "read")} className="rounded-full border border-ink-300 px-3 py-1 text-xs text-ink-700 hover:border-ink-900">
                    Mark read
                  </button>
                )}
                {f.status !== "done" && (
                  <button disabled={busy === f.id} onClick={() => setStatus(f.id, "done")} className="rounded-full border border-ink-300 px-3 py-1 text-xs text-ink-700 hover:border-ink-900">
                    Mark done
                  </button>
                )}
                <button
                  disabled={busy === f.id}
                  onClick={async () => {
                    if (!window.confirm("Delete this message for good?")) return;
                    setBusy(f.id);
                    await deleteFeedbackAction(f.id);
                    setBusy(null);
                    load();
                  }}
                  className="rounded-full border border-ink-300 px-3 py-1 text-xs text-ink-500 hover:border-ink-900 hover:text-ink-900"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminFeedback() {
  return (
    <AdminGate>
      <Inbox />
    </AdminGate>
  );
}
