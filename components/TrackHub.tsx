"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { TRACK, meetsPrerequisites, type CourseId, type TrackCourse } from "@/data/courseTrack";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Tick } from "@/components/grow/Steps";
import {
  COURSE_GLYPH,
  courseContext,
  nextOpenWeek,
  readProgress,
  weekHref,
  weekState,
} from "@/components/course/courseMeta";

type Status = "passed" | "walking" | "open" | "locked" | "soon";
type Filter = "all" | "open" | "done";

const STATUS_LABEL: Record<Status, string> = {
  passed: "Completed",
  walking: "In progress",
  open: "Open to you",
  locked: "Opens later",
  soon: "Coming soon",
};

function titles(ids: CourseId[]) {
  return ids.map((p) => TRACK.find((t) => t.id === p)?.title).join(", ");
}

export default function TrackHub() {
  const { profile, mounted } = useProfile();
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<CourseId | null>(null);

  const passedCourses: CourseId[] = useMemo(() => {
    const passed: CourseId[] = [];
    if (profile.course?.passed) passed.push("foundations");
    if (profile.courses?.["story-of-god"]?.passed) passed.push("story-of-god");
    if (profile.courses?.["disciplines"]?.passed) passed.push("disciplines");
    if (profile.courses?.["sermon"]?.passed) passed.push("sermon");
    if (profile.courses?.["making"]?.passed) passed.push("making");
    if (profile.courses?.["knowing"]?.passed) passed.push("knowing");
    return passed;
  }, [profile]);

  const rows = TRACK.map((c, i) => {
    const ctx = courseContext(c.id);
    const cp = mounted && ctx ? readProgress(profile, ctx) : {};
    const unlocked = meetsPrerequisites(c, passedCourses);
    const weeksDone = (cp.weeksComplete ?? []).filter((n) => n >= 1 && n <= c.weeks).length;
    const touched = weeksDone > 0 || c.data.some((w) => weekState(cp, w.week) !== "fresh");
    const status: Status =
      c.status === "coming-soon"
        ? "soon"
        : cp.passed
          ? "passed"
          : !unlocked
            ? "locked"
            : touched
              ? "walking"
              : "open";
    const next = ctx ? nextOpenWeek(ctx, cp) : null;
    return { c, i, ctx, cp, status, weeksDone, next };
  });

  // Where the reader stands on the tract: the first course that is theirs to
  // walk and not yet finished.
  const hereId = mounted
    ? rows.find((r) => r.status === "walking" || r.status === "open")?.c.id
    : undefined;

  const shown = rows.filter((r) =>
    filter === "all"
      ? true
      : filter === "done"
        ? r.status === "passed"
        : r.status === "walking" || r.status === "open",
  );

  const counts: Record<Filter, number> = {
    all: rows.length,
    open: rows.filter((r) => r.status === "walking" || r.status === "open").length,
    done: rows.filter((r) => r.status === "passed").length,
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div
          role="group"
          aria-label="Show courses"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0"
        >
          {(
            [
              ["all", "All courses"],
              ["open", "Open to me"],
              ["done", "Completed"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={`chip min-h-[2.75rem] shrink-0 !px-4 !text-[13px] ${filter === id ? "chip-active" : ""}`}
            >
              {label}
              <span className={`tabular ${filter === id ? "opacity-70" : "text-ink-400"}`}>
                {mounted ? counts[id] : id === "all" ? rows.length : "·"}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs text-ink-500">
          Progress shown here is read from this device. Nothing is ranked or scored against others.
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            glyph="path"
            title={filter === "done" ? "No course completed yet" : "Nothing in this view"}
            action={
              <button type="button" onClick={() => setFilter("all")} className="btn btn-outline">
                Show all courses
              </button>
            }
          >
            {filter === "done"
              ? "A course appears here once you have passed its final exam. There is no hurry."
              : "Every course open to you is already complete."}
          </EmptyState>
        </div>
      ) : (
        <ol className="relative mt-8 space-y-4">
          <span
            aria-hidden
            className="absolute bottom-10 start-[1.35rem] top-10 w-px bg-ink-200 md:start-7"
          />
          {shown.map(({ c, i, ctx, cp, status, weeksDone, next }) => {
            const isHere = hereId === c.id;
            const active = status === "walking" || status === "open" || status === "passed";
            const expanded = openId === c.id;
            const pct = Math.round((weeksDone / c.weeks) * 100);
            const allWeeksDone = weeksDone === c.weeks;
            const primary = primaryAction(c, status, next, allWeeksDone, ctx ? ctx.base : c.href);

            return (
              <li
                key={c.id}
                className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-3 md:gap-5"
              >
                <span
                  className={[
                    "tabular relative z-10 mt-5 grid h-11 w-11 place-items-center rounded-full border font-serif text-lg md:h-14 md:w-14 md:text-xl",
                    status === "passed"
                      ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                      : isHere
                        ? "border-flame-500 bg-flame-50 text-flame-700 ring-4 ring-flame-500/15"
                        : active
                          ? "border-ink-300 bg-card text-ink-800"
                          : "border-dashed border-ink-300 bg-card-subtle text-ink-400",
                  ].join(" ")}
                >
                  {status === "passed" ? <Tick size={18} /> : i + 1}
                  <span className="sr-only">
                    Course {i + 1} of {TRACK.length}
                  </span>
                </span>

                <article
                  className={[
                    "card overflow-hidden",
                    isHere ? "!border-flame-500 shadow-lift" : "",
                    active ? "" : "!bg-card-subtle",
                  ].join(" ")}
                >
                  <div className="p-5 md:p-7">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl ${
                          active ? "bg-flame-50 text-flame-700" : "bg-ink-100 text-ink-400"
                        }`}
                      >
                        <Glyph id={COURSE_GLYPH[c.id] ?? "flame"} size={20} strokeWidth={1.6} />
                      </span>
                      <span className="eyebrow !text-ink-500">
                        Course {i + 1} · {c.weeks} weeks
                      </span>
                      <span className="ms-auto flex flex-wrap items-center gap-2">
                        {isHere && (
                          <span className="chip chip-flame !px-2.5 !py-0.5 text-[10px] uppercase tracking-wider">
                            You are here
                          </span>
                        )}
                        {mounted && (
                          <span
                            className={`chip !px-2.5 !py-0.5 text-[10px] uppercase tracking-wider ${
                              status === "passed" ? "chip-flame" : ""
                            }`}
                          >
                            {status === "locked" && <LockIcon />}
                            {STATUS_LABEL[status]}
                          </span>
                        )}
                      </span>
                    </div>

                    <h2
                      className={`mt-4 font-serif text-2xl leading-tight md:text-3xl ${
                        active ? "text-ink-900" : "text-ink-600"
                      }`}
                    >
                      {c.title}
                    </h2>
                    <p className="mt-1 text-sm italic text-ink-600">{c.subtitle}</p>
                    <p className="mt-3 max-w-2xl leading-relaxed text-ink-700">{c.tagline}</p>

                    {c.prerequisites.length > 0 && (
                      <p className="mt-3 text-sm text-ink-500">
                        Prerequisite: {titles(c.prerequisites)}
                      </p>
                    )}

                    {mounted && (status === "walking" || status === "passed") && (
                      <div className="mt-5 max-w-md">
                        <div
                          className="h-1.5 overflow-hidden rounded-full bg-ink-100"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={c.weeks}
                          aria-valuenow={weeksDone}
                          aria-label={`${weeksDone} of ${c.weeks} weeks completed`}
                        >
                          <div
                            className="h-full rounded-full bg-flame-500 transition-[width] duration-700 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="tabular mt-1.5 text-xs text-ink-500">
                          {weeksDone} of {c.weeks} weeks
                          {cp.passed ? " · final exam passed" : ""}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-2.5">
                      {primary ? (
                        <Link
                          href={primary.href}
                          className={`btn ${status === "passed" ? "btn-outline" : "btn-primary"}`}
                        >
                          {primary.label} <span aria-hidden>→</span>
                        </Link>
                      ) : status === "soon" ? (
                        <span className="text-sm text-ink-500">Coming soon</span>
                      ) : (
                        <span className="flex items-center gap-2 text-sm text-ink-600">
                          <LockIcon /> Pass {titles(c.prerequisites)} first
                        </span>
                      )}
                      {status === "passed" && ctx && (
                        <Link href={`${ctx.base}/certificate`} className="btn btn-ghost">
                          Certificate
                        </Link>
                      )}
                      {c.data.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setOpenId(expanded ? null : c.id)}
                          aria-expanded={expanded}
                          aria-controls={`track-weeks-${c.id}`}
                          className="btn btn-ghost ms-auto"
                        >
                          {expanded ? "Hide the weeks" : `See the ${c.weeks} weeks`}
                          <span
                            aria-hidden
                            className={`transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                          >
                            ▾
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {expanded && ctx && (
                    <ol
                      id={`track-weeks-${c.id}`}
                      className="grid gap-x-6 border-t border-ink-200/70 bg-card-subtle/60 px-5 py-4 sm:grid-cols-2 md:px-7"
                    >
                      {c.data.map((w) => {
                        const ws = weekState(cp, w.week);
                        const row = (
                          <>
                            <span
                              className={`tabular grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs ${
                                ws === "done"
                                  ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                                  : ws === "started"
                                    ? "border-flame-500 bg-flame-50 text-flame-700"
                                    : "border-ink-200 text-ink-500"
                              }`}
                            >
                              {ws === "done" ? <Tick size={12} /> : w.week}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-sm text-ink-800">
                              {w.title}
                            </span>
                            {ws !== "fresh" && (
                              <span className="shrink-0 text-[11px] text-ink-500">
                                {ws === "done" ? "Completed" : "Started"}
                              </span>
                            )}
                          </>
                        );
                        return (
                          <li key={w.week}>
                            {status === "locked" ? (
                              <div className="flex min-h-[2.75rem] items-center gap-3 opacity-70">
                                {row}
                              </div>
                            ) : (
                              <Link
                                href={weekHref(ctx, w.week)}
                                className="flex min-h-[2.75rem] items-center gap-3 rounded-lg hover:text-flame-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/20"
                              >
                                {row}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-8 rounded-3xl border border-dashed border-ink-200 bg-card-subtle p-5 text-center text-sm italic text-ink-600 md:p-6">
        More courses are coming — Disciplines of the Faith, the Sermon on the Mount in twelve weeks,
        Romans, the prophets, and others. Hand on what you have walked.
      </p>
    </div>
  );
}

function primaryAction(
  c: TrackCourse,
  status: Status,
  next: number | null,
  allWeeksDone: boolean,
  base: string,
): { href: string; label: string } | null {
  if (c.status !== "live") return null;
  if (status === "passed") return { href: c.href, label: "Open the course" };
  if (status === "walking") {
    if (allWeeksDone || next === null)
      return { href: `${base}/exam`, label: "Take the final exam" };
    return { href: `${base}/week/${next}`, label: `Continue · Week ${next}` };
  }
  if (status === "open") return { href: c.href, label: "Begin" };
  return null;
}

function LockIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <rect x="3" y="7" width="10" height="7" rx="1.6" />
      <path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2" />
    </svg>
  );
}
