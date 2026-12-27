import type { ReactNode } from "react";
import TodayPanel from "@/components/home/TodayPanel";
import type { TodayData } from "@/lib/today-data";

/* ──────────────────────────────────────────────────────────────────
   HomeToday — everything about today, gathered in one band under the
   hero: the season and the hour's nudge on the left (passed in as
   children), the living Today panel on the right.

   Server component. Today's data arrives as a prop so the heavy
   editorial modules (nations, bible seed, memory) stay on the server;
   the home page revalidates hourly, so this rolls over with the day.
────────────────────────────────────────────────────────────────── */

export default function HomeToday({ today, children }: { today: TodayData; children?: ReactNode }) {
  return (
    <section aria-labelledby="today-title" className="mx-auto max-w-6xl px-5 py-16 md:py-24">
      {/* Phone: words, then the panel, then the strips. Wide: words and strips left, panel right. */}
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:grid-rows-[auto_1fr] lg:gap-y-7">
        <div className="reveal min-w-0 lg:col-start-1 lg:row-start-1 lg:pt-8">
          <h2 id="today-title" className="text-4xl leading-[1.02] text-ink-900 md:text-6xl">
            What today holds
          </h2>
          <p className="lede mt-5">
            Each day brings a verse to sit with, a nation to pray for by name and a new verse to
            hide in your heart, along with the prayer for this hour on your own clock.
          </p>
        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <TodayPanel today={today} />
        </div>

        {children && (
          <div className="min-w-0 space-y-3 lg:col-start-1 lg:row-start-2">{children}</div>
        )}
      </div>
    </section>
  );
}
