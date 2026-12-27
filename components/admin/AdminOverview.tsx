"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { adminOverviewAction, isAdminAction } from "@/lib/server/actions/first-batch";
import type { AdminOverview as Overview } from "@/lib/server/data/first-batch";

/** Counts only. No names, addresses or content appear here. */
export default function AdminOverview() {
  const { configured, ready, user } = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  useEffect(() => {
    if (!configured || !ready || !user) return;
    let cancelled = false;
    setState("loading");
    (async () => {
      if (!(await isAdminAction())) return !cancelled && setState("done");
      const o = await adminOverviewAction();
      if (!cancelled) {
        setData(o);
        setState("done");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [configured, ready, user]);

  if (!data) {
    if (state === "loading") return <p className="text-sm text-ink-500">Loading the numbers…</p>;
    return null;
  }

  const stats: { label: string; value: number; note?: string }[] = [
    { label: "People with an account", value: data.people.total, note: `${data.people.joinedThisWeek} joined in the last 7 days` },
    { label: "Signed in this week", value: data.people.activeThisWeek },
    { label: "Invitations not yet used", value: data.invites.pending, note: `${data.invites.accepted} accepted` },
    { label: "Asking for an invitation", value: data.invites.requests },
    { label: "New feedback", value: data.feedback.new, note: `${data.feedback.total} in total` },
    { label: "Reports to look at", value: data.reports.open },
    { label: "Open prayer requests", value: data.prayer.open, note: `${data.prayer.waiting} waiting, ${data.prayer.hidden} taken down` },
    { label: "Testimonies waiting", value: data.testimonies.pending },
    { label: "Have said yes", value: data.yeses.total, note: `${data.yeses.waiting} waiting for the wall` },
    { label: "Group prayers waiting", value: data.groupPrayers.waiting },
    { label: "Churches to check", value: data.claims.pending },
    { label: "Course groups", value: data.cohorts.total },
  ];

  return (
    <section aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="font-serif text-2xl text-ink-900">
        At a glance
      </h2>
      <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-ink-200 bg-card p-4">
            <dt className="text-xs text-ink-500">{s.label}</dt>
            <dd className="mt-1 font-serif text-3xl tabular-nums text-ink-900">{s.value}</dd>
            {s.note && <dd className="mt-1 text-xs text-ink-500">{s.note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  );
}
