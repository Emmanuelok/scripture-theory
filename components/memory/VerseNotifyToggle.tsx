"use client";

import { useEffect, useState } from "react";
import {
  disableVerseNotify,
  enableVerseNotify,
  verseNotifyStatus,
  type VerseNotifyStatus,
} from "@/lib/verse-reminder";
import { toast } from "@/lib/shell";

/**
 * "Send me the verse each day" — the opt-in for the verse-of-the-day
 * notification. Off until the reader turns it on; says plainly how it
 * will arrive on this device.
 */
export default function VerseNotifyToggle({ tone = "night" }: { tone?: "night" | "card" }) {
  const [status, setStatus] = useState<VerseNotifyStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    verseNotifyStatus().then((s) => live && setStatus(s));
    return () => {
      live = false;
    };
  }, []);

  if (!status || status.permission === "unsupported") return null;

  const night = tone === "night";
  const note = night ? "text-white/60" : "text-ink-600";

  async function turnOn() {
    setBusy(true);
    try {
      const next = await enableVerseNotify();
      setStatus(next);
      if (next.on) toast("The verse of the day will come to you");
      else if (next.permission === "denied") toast("Notifications are blocked for this site");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      setStatus(await disableVerseNotify());
      toast("Daily verse notifications off");
    } finally {
      setBusy(false);
    }
  }

  if (status.permission === "denied") {
    return (
      <p className={`text-xs leading-relaxed ${note}`}>
        Notifications are blocked for this site. Allow them in your browser&apos;s site settings to get the
        verse each day.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button
        type="button"
        role="switch"
        aria-checked={status.on}
        onClick={status.on ? turnOff : turnOn}
        disabled={busy}
        className={`btn btn-sm ${night ? "btn-night" : "btn-ghost"} disabled:opacity-60`}
      >
        <span
          aria-hidden
          className={`inline-block h-2 w-2 rounded-full ${status.on ? "bg-emerald-400" : night ? "bg-white/40" : "bg-ink-300"}`}
        />
        {status.on ? "Daily verse: on" : "Send me the verse each day"}
      </button>
      <span className={`text-xs leading-relaxed ${note}`}>
        {status.on
          ? status.background
            ? "It arrives once a day, even with the app closed."
            : "It arrives the first time you open Scripture Theory each day. Install the app on Android or in Chrome or Edge to get it with the app closed."
          : "One notification a day, on this device only. You can turn it off any time."}
      </span>
    </div>
  );
}
