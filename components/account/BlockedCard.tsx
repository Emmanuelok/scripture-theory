"use client";

import { useCallback, useEffect, useState } from "react";
import { listBlockedAction, unblockAction, unhidePostsAction } from "@/lib/server/actions/safety";
import type { BlockedPerson } from "@/lib/safety";
import { Card } from "@/components/account/ui";

/** People this account has blocked, and single posts it has hidden. Shown only when there are some. */
export default function BlockedCard() {
  const [people, setPeople] = useState<BlockedPerson[]>([]);
  const [hidden, setHidden] = useState(0);
  const load = useCallback(async () => {
    const r = await listBlockedAction().catch(() => null);
    if (!r) return;
    setPeople(r.people);
    setHidden(r.hiddenPosts);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  if (!people.length && !hidden) return null;
  return (
    <Card>
      <h2 className="font-serif text-2xl text-ink-900">People you&apos;ve blocked</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-700">
        You don&apos;t see what they post under this name, and they can&apos;t join a group you lead. They aren&apos;t told.
      </p>
      {people.length > 0 && (
        <ul className="mt-3 divide-y divide-ink-200 rounded-2xl border border-ink-200">
          {people.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 p-4 text-sm">
              <span className="min-w-0 break-words text-ink-900">
                {p.label} <span className="text-xs text-ink-500">since {new Date(p.created_at).toLocaleDateString()}</span>
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={async () => {
                  await unblockAction(p.id);
                  await load();
                }}
              >
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
      {hidden > 0 && (
        <p className="mt-4 text-sm text-ink-700">
          You&apos;ve also hidden {hidden} {hidden === 1 ? "post that had" : "posts that had"} no name.{" "}
          <button
            type="button"
            className="link-underline text-flame-700"
            onClick={async () => {
              await unhidePostsAction();
              await load();
            }}
          >
            Show {hidden === 1 ? "it" : "them"} again
          </button>
        </p>
      )}
    </Card>
  );
}
