"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { type PrayerDot } from "@/components/WorldMap";
import PrayerStoryModal from "@/components/PrayerStoryModal";
import { EmptyState } from "@/components/ui/kit";

// The world map pulls in d3-geo + topojson-client (heavy). Load it lazily,
// client-only, so it doesn't sit in the initial /pray/live bundle.
const WorldMap = dynamic(() => import("@/components/WorldMap"), {
  ssr: false,
  loading: () => <div className="skeleton aspect-[2/1] w-full !rounded-3xl" aria-hidden />,
});

export default function PrayLive() {
  const [stories, setStories] = useState<PrayerDot[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [error, setError] = useState<string>("");
  const [active, setActive] = useState<PrayerDot | null>(null);
  const [refreshAt, setRefreshAt] = useState<Date | null>(null);

  function load() {
    setStatus("loading");
    fetch("/api/news/world")
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          setStatus("error");
          setError(data.error || "Couldn't reach the live news sources.");
          return;
        }
        setStories(data.stories ?? []);
        setStatus("ok");
        setRefreshAt(new Date());
      })
      .catch((err) => {
        setStatus("error");
        setError(String(err));
      });
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 5 * 60 * 1000); // auto-refresh every 5 min
    return () => clearInterval(id);
  }, []);

  const firstLoad = status === "loading" && stories.length === 0;

  return (
    <div className="space-y-5">
      <div className="card-subtle flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-5">
        <div className="flex min-w-0 items-center gap-3 text-sm text-ink-700" role="status" aria-live="polite">
          <span
            aria-hidden
            className={`h-2 w-2 shrink-0 rounded-full ${
              status === "error" ? "bg-ink-400" : "bg-flame-500 motion-safe:animate-pulse"
            }`}
          />
          <span className="min-w-0">
            {status === "ok" && (
              <>
                <strong className="tabular font-medium text-ink-900">{stories.length}</strong> prayer point
                {stories.length === 1 ? "" : "s"} across the world right now
                {refreshAt && (
                  <span className="ml-2 text-xs text-ink-500">· refreshed {refreshAt.toLocaleTimeString()}</span>
                )}
              </>
            )}
            {status === "loading" && "Listening to the world…"}
            {status === "error" && "We couldn't reach the news sources."}
          </span>
        </div>
        <button
          type="button"
          onClick={load}
          className="btn btn-outline btn-sm min-h-[40px]"
          disabled={status === "loading"}
        >
          Refresh
        </button>
      </div>

      {status === "error" && stories.length === 0 && (
        <div className="rounded-3xl border border-flame-500/40 bg-flame-50 p-5 text-sm leading-relaxed text-ink-800 md:p-6">
          <p>
            The live news sources are unreachable right now: <em>{error}</em>. Pull-to-refresh in a
            moment, or pray from the{" "}
            <Link href="/pray" className="link-underline text-flame-700">
              Lord's Prayer
            </Link>{" "}
            while we recover.
          </p>
          <button type="button" onClick={load} className="btn btn-outline btn-sm mt-4 min-h-[40px]">
            Try again
          </button>
        </div>
      )}

      <WorldMap stories={stories} onSelect={setActive} />

      {firstLoad && (
        <div className="grid gap-2 md:grid-cols-2" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="card !rounded-2xl p-4">
              <div className="skeleton h-3 w-28" />
              <div className="skeleton mt-2.5 h-4 w-full" />
              <div className="skeleton mt-2 h-4 w-3/5" />
            </div>
          ))}
        </div>
      )}

      {status === "ok" && stories.length === 0 && (
        <EmptyState
          glyph="globe"
          title="No stories on the map just now."
          action={
            <Link href="/pray/nations" className="btn btn-outline">
              Pray for today's nation
            </Link>
          }
        >
          Nothing has come through from the news sources in the last little while. The map refreshes on
          its own every five minutes.
        </EmptyState>
      )}

      <PrayerStoryModal dot={active} onClose={() => setActive(null)} />
    </div>
  );
}
