"use client";

import { useEffect, useState } from "react";

/**
 * Connection status + a retry button for the offline fallback. Kept tiny on purpose: this page is
 * served from the service worker cache, so it should need as little as possible to work.
 */
export default function OfflineRetry() {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
        Try again
      </button>
      <span
        role="status"
        className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-card px-3.5 py-2 text-sm text-ink-700"
      >
        <span
          aria-hidden
          className={`h-2 w-2 rounded-full ${online ? "bg-emerald-500" : "bg-ink-400"}`}
        />
        {online === null
          ? "Checking the connection…"
          : online
            ? "You're back online. Try again"
            : "Still offline"}
      </span>
    </div>
  );
}
