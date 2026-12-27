"use client";

import { Pane } from "@/components/ui/Glass";
import { nested } from "@/lib/quote";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTimeBand, useToday } from "@/lib/useToday";
import {
  currentLiturgicalHour,
  dismissToday,
  maybeFireDailyNotification,
  todaysReminder,
  wasDismissedToday,
} from "@/lib/daily-reminder";

/**
 * A gentle daily prompt at the top of /today and the home page.
 *
 *   • Sunday → fellowship reminder (gather with the Body)
 *   • Mon–Sat → four small practices (meditate / read / journal / pray)
 *
 * Dismissible per day; respects the user's notification opt-in if
 * granted, fires a single browser notification on the day's first
 * visit.
 */
export default function DailyRhythmReminder({
  variant = "card",
}: {
  variant?: "card" | "strip";
}) {
  const today = useToday();
  // Re-render when the liturgical-hour band changes (morning → midday → evening → night)
  const hour = useTimeBand(currentLiturgicalHour);
  const [mounted, setMounted] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHidden(wasDismissedToday(today));
    // Try to fire today's browser notification (no-op if not opted in
    // or already fired today)
    maybeFireDailyNotification(today);
  }, [today]);

  // Reset dismissal when the hour band changes — the user gets the next
  // band's reminder even if they dismissed the previous one.
  useEffect(() => {
    setHidden(wasDismissedToday(today));
  }, [hour, today]);

  if (!mounted || hidden) return null;

  const reminder = todaysReminder(today);
  const isSunday = reminder.shape === "sunday";

  function handleDismiss() {
    dismissToday(today);
    setHidden(true);
  }

  if (variant === "strip") {
    return (
      <div
        className={`relative rounded-2xl border p-3 pr-11 md:p-4 md:pr-12 flex flex-wrap items-center gap-x-3 gap-y-2.5 ${
 isSunday
 ? "border-flame-300 bg-flame-50"
 : "border-ink-200 bg-card-subtle"
 }`}
      >
        {/* Wide enough that the buttons drop to their own line before the title breaks. */}
        <div className="flex-1 min-w-[13rem]">
          <div className="text-[13px] text-flame-700">
            {reminder.eyebrow}
          </div>
          <div className="font-serif text-base text-ink-900 mt-0.5">{reminder.title}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {reminder.ctas.slice(0, 2).map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="bg-ink-900 text-ink-50 px-3 py-1 text-xs hover:bg-flame-700"
            >
              {c.label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss for today"
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900"
        >
          <span aria-hidden>✕</span>
        </button>
      </div>
    );
  }

  return (
    <section
      className={`relative overflow-hidden border ${
 isSunday
 ? "border-flame-300 bg-flame-50"
 : "border-ink-200 bg-card"
 }`}
    >
      <button
        onClick={handleDismiss}
        aria-label="Dismiss for today"
        className="absolute right-0 top-0 z-10 grid h-11 w-11 place-items-center bg-[rgb(13_11_10)] text-white"
      >
        ✕
      </button>

      <Pane href={reminder.ctas[0]?.href ?? "/hours"} className="tile-glass" />
      <div className="p-5 md:p-7">
      <div className="eyebrow">{reminder.eyebrow}</div>
      <h2 className="font-display text-2xl md:text-3xl text-ink-900 mt-1 leading-tight">
        {reminder.title}
      </h2>
      <p className="mt-3 text-ink-700 leading-relaxed max-w-2xl">{reminder.body}</p>

      <blockquote className="mt-4 rounded-2xl border-l-2 border-flame-400 bg-card-subtle p-3 md:p-4 text-sm text-ink-800 italic leading-relaxed">
        &ldquo;{nested(reminder.scripture.text)}&rdquo;
        <span className="block mt-1 not-italic text-[13px] text-flame-700">
          {reminder.scripture.ref}
        </span>
      </blockquote>

      <div className="mt-5 flex flex-wrap gap-2">
        {reminder.ctas.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className={`inline-flex items-center px-4 py-1.5 text-sm transition-colors ${
 i === 0
 ? "bg-flame-600 text-[rgb(var(--on-flame))] hover:bg-flame-700"
 : "border border-ink-300 text-ink-800 bg-card hover:border-ink-900"
 }`}
          >
            {c.label}
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}
