"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { listMyIntroRequests, withdrawIntroRequest, type IntroRequest } from "@/lib/pastor";

const STANDING: Record<IntroRequest["status"], string> = {
  pending: "Waiting. No pastor has answered yet.",
  accepted: "A pastor has said they'll be in touch.",
  declined: "A pastor couldn't take this one. You can ask again, or visit a church near you.",
  completed: "A pastor has marked this as done.",
};

/** What this person has asked pastors for, with or without their name, and a way to take it back. */
export default function MyIntroRequests({ className = "" }: { className?: string }) {
  const { user } = useAuth();
  const [list, setList] = useState<IntroRequest[]>([]);
  const load = useCallback(async () => setList(user ? await listMyIntroRequests() : []), [user]);
  useEffect(() => {
    void load();
  }, [load]);
  if (list.length === 0) return null;
  return (
    <section className={`card p-6 md:p-8 ${className}`}>
      <h2 className="font-serif text-2xl text-ink-900">Pastors you&apos;ve asked to meet</h2>
      <ul className="mt-3 divide-y divide-ink-200">
        {list.map((r) => (
          <li key={r.id} className="py-4 text-sm">
            <div className="text-ink-900">
              {[r.target_city, r.target_country].filter(Boolean).join(", ") || "A church you chose"}
              <span className="text-ink-500"> · asked {new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <p className="mt-1 leading-relaxed text-ink-700">{STANDING[r.status]}</p>
            <p className="mt-1 text-xs text-ink-500">
              {r.alias || r.contact ? `They can see: ${[r.alias, r.contact].filter(Boolean).join(", ")}.` : "They can't see your name or how to reach you."}
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm mt-3"
              onClick={async () => {
                if (!window.confirm("Take this request back? It's deleted, and pastors can no longer see it.")) return;
                await withdrawIntroRequest(r.id);
                await load();
              }}
            >
              Take it back
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
