"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { canon } from "@/data/bible/canon";
import { toast } from "@/lib/shell";
import {
  currentPlanReading,
  loadPlanProgress,
  setDayRead,
  type PlanReading,
} from "@/lib/plan-schedule";

/**
 * Shown under a chapter opened from a reading plan: which day this is,
 * the next chapter of the day if there is one, and "Mark day read" —
 * so the plan can be kept without going back to /read.
 *
 * The plan day is handed over in sessionStorage by the plan page, so it
 * lasts for this tab only and the reader never loads the plans.
 */
export default function PlanReadingBar({ bookId, chapter }: { bookId: string; chapter: number }) {
  const [reading, setReading] = useState<PlanReading | null>(null);
  const [read, setRead] = useState(false);

  useEffect(() => {
    const r = currentPlanReading();
    const here = r?.chapters.some((c) => c.bookId === bookId && c.chapter === chapter);
    setReading(here ? r : null);
    if (here && r) setRead((loadPlanProgress()[r.planId] ?? []).includes(r.day));
  }, [bookId, chapter]);

  if (!reading) return null;

  const index = reading.chapters.findIndex((c) => c.bookId === bookId && c.chapter === chapter);
  const next = reading.chapters[index + 1];
  const nextName = next ? `${canon.find((b) => b.id === next.bookId)?.name ?? next.bookId} ${next.chapter}` : null;
  const many = reading.chapters.length > 1;

  function mark() {
    if (!reading) return;
    setDayRead(reading.planId, reading.day, !read);
    setRead(!read);
    toast(read ? `Day ${reading.day} marked unread` : `Day ${reading.day} read`);
  }

  return (
    <aside
      aria-label="Reading plan"
      className="mt-10 rounded-3xl border border-flame-200 bg-flame-50/60 p-5 md:p-6"
    >
      <div>
        <div className="min-w-0">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
            {reading.planName} · Day {reading.day}
          </div>
          <p className="mt-1 font-serif text-xl leading-snug text-ink-900">{reading.reference}</p>
          {many && (
            <p className="mt-0.5 text-xs text-ink-600">
              Chapter {index + 1} of {reading.chapters.length} today
            </p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {next && (
          <Link href={`/bible/${next.bookId}/${next.chapter}`} className="btn btn-primary">
            Next: {nextName}
            <Icon id="arrow-right" size={16} />
          </Link>
        )}
        <button
          type="button"
          onClick={mark}
          aria-pressed={read}
          className={next ? "btn btn-ghost" : "btn btn-primary"}
        >
          {read ? (
            "Mark unread"
          ) : (
            <>
              <Icon id="check" size={16} />
              Mark day {reading.day} read
            </>
          )}
        </button>
        <Link href={`/read?plan=${reading.planId}#day-${reading.day}`} className="btn btn-ghost">
          Back to the plan
        </Link>
      </div>
    </aside>
  );
}
