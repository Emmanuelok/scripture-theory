"use client";

import WideCard from "@/components/today/WideCard";
import { SEASON_WINDOW } from "@/lib/pictures";
import { nested } from "@/lib/quote";
import Link from "next/link";
import { calendarDay } from "@/lib/date-helpers";
import { useToday } from "@/lib/useToday";
import { useMemo } from "react";
import { feastOn, nextFeastWithin, seasonOn } from "@/lib/calendar";
import type { SeasonId } from "@/data/calendar";

/* ──────────────────────────────────────────────────────────────────
   SeasonBanner — surfaces the Christian year prominently during the
   major seasons. Stays silent during the long Ordinary stretches so
   it doesn't become noise.

   Major seasons (banner shows): Advent, Christmastide, Holy Week,
   Easter (octave + early weeks), Pentecost week.

   Minor seasons (silent unless a feast is within ~10 days): Epiphany,
   ordinary-pre-lent, ordinary-after-pentecost. Lent shows from Ash
   Wednesday through Easter Saturday.

   On feast days (the dozen we honour ecumenically), the feast takes
   precedence over the season label.
────────────────────────────────────────────────────────────────── */

const MAJOR_SEASONS: SeasonId[] = [
  "advent",
  "christmas",
  "lent",
  "holy-week",
  "easter",
  "pentecost-season",
];

// Tailwind doesn't compose dynamic class names safely, so map seasons to
// fixed class strings.
const SEASON_THEME: Record<
  SeasonId,
  { border: string; bg: string; tag: string; titleAccent: string }
> = {
  advent: {
    border: "border-violet-300",
    bg: "bg-violet-50",
    tag: "text-violet-700",
    titleAccent: "text-violet-800",
  },
  christmas: {
    border: "border-amber-300",
    bg: "bg-amber-50",
    tag: "text-amber-700",
    titleAccent: "text-amber-800",
  },
  epiphany: {
    border: "border-sky-300",
    bg: "bg-sky-50",
    tag: "text-sky-700",
    titleAccent: "text-sky-800",
  },
  "ordinary-pre-lent": {
    border: "border-emerald-300",
    bg: "bg-emerald-50",
    tag: "text-emerald-700",
    titleAccent: "text-emerald-800",
  },
  lent: {
    border: "border-violet-400",
    bg: "bg-violet-100",
    tag: "text-violet-800",
    titleAccent: "text-violet-900",
  },
  "holy-week": {
    border: "border-red-400",
    bg: "bg-red-50",
    tag: "text-red-700",
    titleAccent: "text-red-800",
  },
  easter: {
    border: "border-amber-300",
    bg: "bg-amber-50",
    tag: "text-amber-700",
    titleAccent: "text-amber-800",
  },
  "pentecost-season": {
    border: "border-rose-300",
    bg: "bg-rose-50",
    tag: "text-rose-700",
    titleAccent: "text-rose-800",
  },
  "ordinary-after-pentecost": {
    border: "border-emerald-300",
    bg: "bg-emerald-50",
    tag: "text-emerald-700",
    titleAccent: "text-emerald-800",
  },
};

export default function SeasonBanner({
  variant = "card",
}: {
  variant?: "card" | "strip";
}) {
  const now = useToday();
  // the calendar counts whole days, and the day is the reader's own
  const today = useMemo(() => calendarDay(now), [now]);
  const feast = feastOn(today);
  const { season, daysIn, daysLeft } = seasonOn(today);
  const upcoming = nextFeastWithin(today, 10);

  const isMajor = MAJOR_SEASONS.includes(season.id);
  // Don't surface during long Ordinary stretches unless a feast is near.
  if (!isMajor && !feast && !upcoming) return null;

  const theme = SEASON_THEME[season.id];

  // Feast today wins the headline
  if (feast) {
    // Slim variant for the home strip — keep the page calm
    if (variant === "strip") {
      return (
        <Link
          href="/calendar"
          className={`block rounded-2xl border p-3 md:p-4 hover:border-ink-700 transition-colors ${theme.border} ${theme.bg}`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-3">
              <span className={`text-[13px] st ${theme.tag}`}>
                Feast · today
              </span>
              <span className={`font-serif text-base md:text-lg ${theme.titleAccent}`}>
                {feast.name}
              </span>
            </div>
            <span className="text-[13px] text-ink-600 italic">
              {feast.tagline}
            </span>
          </div>
        </Link>
      );
    }

    return (
      <WideCard glass={SEASON_WINDOW[season.id] ?? "calendar"} label="A feast today" title={feast.name} quote={feast.scripture} actions={<Link href="/calendar" className="btn btn-primary">Open the Christian year</Link>}>
        {feast.tagline}
      </WideCard>
    );
  }

  // Strip variant — slim, for the home page
  if (variant === "strip") {
    return (
      <Link
        href="/calendar"
        className={`block rounded-2xl border p-3 md:p-4 hover:border-ink-700 transition-colors ${theme.border} ${theme.bg}`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-3">
            <span className={`text-[13px] st ${theme.tag}`}>
              Season
            </span>
            <span className={`font-serif text-base md:text-lg ${theme.titleAccent}`}>
              {season.name}
            </span>
          </div>
          <span className="text-[13px] text-ink-600 italic">
            {upcoming
              ? `${upcoming.feast.name} in ${upcoming.in} day${upcoming.in === 1 ? "" : "s"} →`
              : daysLeft > 0
                ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} left →`
                : "Open the Christian year →"}
          </span>
        </div>
      </Link>
    );
  }

  const later = upcoming ? `${upcoming.feast.name} is ${upcoming.in === 1 ? "tomorrow" : `in ${upcoming.in} days`}.` : daysLeft > 0 ? `${daysLeft === 1 ? "One day is" : `${daysLeft} days are`} left of ${season.name}.` : "";
  return (
    <WideCard
      glass={SEASON_WINDOW[season.id] ?? "calendar"}
      label={`${season.name}, day ${daysIn + 1}`}
      title={season.tagline.replace(/\.$/, "")}
      quote={season.scripture}
      actions={<Link href="/calendar" className="btn btn-primary">Open the Christian year</Link>}
    >
      {season.pray[0]} {later && <span className="block pt-2 text-base text-ink-600">{later}</span>}
    </WideCard>
  );
}
