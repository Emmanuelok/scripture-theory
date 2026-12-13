"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useProfile } from "@/lib/profile";
import { TRACK, type CourseId } from "@/data/courseTrack";
import { Glyph } from "@/components/ui/Glyph";
import { jumpToSection, useScrollSpy } from "@/components/grow/useScrollSpy";
import {
  COURSE_GLYPH,
  courseContext,
  coursePages,
  readProgress,
  weekHref,
  weekState,
  type CourseContext,
  type CoursePageId,
  type CourseVariant,
  type WeekState,
} from "@/components/course/courseMeta";

export type TocItem = { id: string; label: string };

type ShellProps = {
  courseId: CourseId;
  /** Foundations at /course, everything else at /track/<slug>. Worked out when omitted. */
  variant?: CourseVariant;
  /** Which course page this is, for the page rail. Week pages pass `week` instead. */
  current?: CoursePageId;
  /** The week that is open, if any. */
  week?: number;
  /** The page's own opening (title, lede, actions). Sits above the sticky contents bar. */
  header?: ReactNode;
  /** Sections of this page. Gives a sticky contents list (desktop) / bar (mobile). */
  toc?: TocItem[];
  tocTitle?: string;
  /** Extra, quiet content under the desktop contents list. */
  tocFooter?: ReactNode;
  /** Width of the page when there is no contents list. */
  width?: "narrow" | "prose" | "wide";
  children: ReactNode;
};

/**
 * CourseShell — the frame every course page shares: which course this is,
 * how far along this device is, the weeks, the course's own pages, and
 * (on long pages) where the reader is right now.
 */
export default function CourseShell({
  courseId,
  variant,
  current,
  week,
  header,
  toc,
  tocTitle = "On this page",
  tocFooter,
  width = "wide",
  children,
}: ShellProps) {
  const ctx = courseContext(courseId, variant);
  const ids = toc ? toc.map((t) => t.id) : [];
  const active = useScrollSpy(ids, 132);

  if (!ctx) return null;

  const hasToc = !!toc && toc.length > 0;
  const w = width === "narrow" ? "max-w-3xl" : width === "prose" ? "max-w-4xl" : "max-w-6xl";

  return (
    // The bar keeps one width on every page of a course, so it does not jump
    // as the reader moves between a narrow page and a wide one.
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-5 md:pb-24 md:pt-8">
      <CourseBar ctx={ctx} current={current} week={week} />

      <div
        className={
          hasToc
            ? "lg:grid lg:grid-cols-[minmax(0,1fr)_14rem] lg:gap-14 print:block"
            : `mx-auto ${w} print:max-w-none`
        }
      >
        <div className="min-w-0">
          {header && <div className={hasToc ? "max-w-3xl print:max-w-none" : ""}>{header}</div>}
          {hasToc && <CompactContents items={toc} active={active} title={tocTitle} />}
          <div className={hasToc ? "max-w-3xl print:max-w-none" : ""}>{children}</div>
        </div>

        {hasToc && (
          <aside className="no-print hidden lg:block">
            <div
              className="sticky max-h-[calc(100vh-var(--header-h)-3rem)] overflow-y-auto pb-4 pt-12 scrollbar-none"
              style={{ top: "calc(var(--header-h) + 1rem)" }}
            >
              <nav aria-label={tocTitle}>
                <div className="eyebrow !text-ink-500">{tocTitle}</div>
                <ol className="mt-3 border-s border-ink-200">
                  {toc.map((item) => {
                    const isActive = active === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => jumpToSection(item.id)}
                          aria-current={isActive ? "location" : undefined}
                          className={[
                            "-ms-px flex w-full items-center border-s-2 py-1.5 ps-4 text-left text-sm transition-colors",
                            isActive
                              ? "border-flame-500 font-medium text-ink-900"
                              : "border-transparent text-ink-500 hover:border-ink-300 hover:text-ink-900",
                          ].join(" ")}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
              {tocFooter && <div className="mt-6">{tocFooter}</div>}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

/* ── The course bar ───────────────────────────────────────────── */

const STATE_LABEL: Record<WeekState, string> = {
  done: "completed",
  started: "started",
  fresh: "not opened yet",
};

function CourseBar({
  ctx,
  current,
  week,
}: {
  ctx: CourseContext;
  current?: CoursePageId;
  week?: number;
}) {
  const { profile, mounted } = useProfile();
  const cp = mounted ? readProgress(profile, ctx) : {};
  const { course } = ctx;
  const doneCount = (cp.weeksComplete ?? []).filter((n) => n >= 1 && n <= course.weeks).length;
  const pct = Math.round((doneCount / course.weeks) * 100);
  const position = TRACK.findIndex((c) => c.id === course.id) + 1;

  const railRef = useRef<HTMLOListElement>(null);

  // Bring the open week into view inside the rail without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !week) return;
    const el = rail.querySelector<HTMLElement>(`[data-week="${week}"]`);
    if (!el) return;
    rail.scrollLeft = el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2;
  }, [week]);

  const pages = coursePages(ctx).filter((p) => p.id !== "sent" || cp.passed);

  return (
    <div className="no-print card mb-8 overflow-hidden md:mb-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3.5 md:px-6 md:py-4">
        <Link href={ctx.base} className="group flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
            <Glyph id={COURSE_GLYPH[course.id] ?? "book"} size={22} strokeWidth={1.6} />
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
              Course {position} of {TRACK.length} · {course.weeks} weeks
            </span>
            <span className="block truncate font-serif text-lg leading-snug text-ink-900 md:text-xl">
              {course.title}
            </span>
          </span>
        </Link>

        <div
          className="ms-auto flex items-center gap-3"
          role="img"
          aria-label={
            mounted
              ? `${doneCount} of ${course.weeks} weeks completed on this device`
              : "Course progress"
          }
        >
          <span className="tabular whitespace-nowrap text-xs text-ink-500">
            {mounted ? `${doneCount} of ${course.weeks} weeks` : " "}
          </span>
          <span aria-hidden className="h-1.5 w-20 overflow-hidden rounded-full bg-ink-100 md:w-28">
            <span
              className="block h-full rounded-full bg-flame-500 transition-[width] duration-700 ease-out"
              style={{ width: `${pct}%` }}
            />
          </span>
        </div>
      </div>

      <nav aria-label={`Weeks of ${course.title}`} className="border-t border-ink-200/70">
        <ol
          ref={railRef}
          className="flex items-center gap-1 overflow-x-auto px-3 py-2.5 scrollbar-none md:px-5"
        >
          {course.data.map((w) => {
            const state = weekState(cp, w.week);
            const isCurrent = week === w.week;
            return (
              <li key={w.week} className="shrink-0">
                <Link
                  href={weekHref(ctx, w.week)}
                  data-week={w.week}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`Week ${w.week}: ${w.title} — ${STATE_LABEL[state]}`}
                  title={`Week ${w.week} · ${w.title}`}
                  className="group grid h-11 w-11 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
                >
                  <span
                    className={[
                      "tabular relative grid h-9 w-9 place-items-center rounded-full border text-sm transition-colors duration-200",
                      state === "done"
                        ? "border-flame-600 bg-flame-600 font-medium text-[rgb(var(--on-flame))]"
                        : state === "started"
                          ? "border-flame-500 bg-flame-50 font-medium text-flame-700"
                          : "border-ink-200 bg-card text-ink-500 group-hover:border-ink-400 group-hover:text-ink-900",
                      isCurrent
                        ? "ring-2 ring-ink-900 ring-offset-2 ring-offset-[rgb(var(--card))]"
                        : "",
                    ].join(" ")}
                  >
                    {w.week}
                    {state === "started" && (
                      <span
                        aria-hidden
                        className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-flame-500"
                      />
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
          <li
            aria-hidden
            className="ms-auto hidden shrink-0 items-center gap-4 ps-6 text-[11px] text-ink-500 lg:flex"
          >
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-flame-600" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-flame-500 bg-flame-50" />{" "}
              Started
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-ink-300" /> Not opened
            </span>
          </li>
        </ol>
      </nav>

      <nav
        aria-label={`${course.title} pages`}
        className="border-t border-ink-200/70 bg-card-subtle/60"
      >
        <div className="flex items-center gap-1 overflow-x-auto px-2 scrollbar-none md:px-4">
          {pages.map((p) => {
            const isActive = !week && current === p.id;
            return (
              <Link
                key={p.id}
                href={p.href}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "relative flex h-11 shrink-0 items-center whitespace-nowrap px-3 text-[13px] transition-colors",
                  isActive ? "font-medium text-ink-900" : "text-ink-600 hover:text-ink-900",
                ].join(" ")}
              >
                {p.label}
                <span
                  aria-hidden
                  className={[
                    "absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-flame-500 transition-opacity",
                    isActive ? "opacity-100" : "opacity-0",
                  ].join(" ")}
                />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/* ── Contents, collapsed into one bar on small screens ────────── */

function CompactContents({
  items,
  active,
  title,
}: {
  items: TocItem[];
  active: string | null;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeIndex = items.findIndex((i) => i.id === active);
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="no-print sticky z-30 -mx-5 mt-6 lg:hidden"
      style={{ top: "var(--header-h)" }}
    >
      <div className="border-y border-ink-200/70 bg-ink-50/95 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="course-contents-panel"
          className="flex h-12 w-full items-center gap-3 px-5 text-left"
        >
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
            {title}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink-900">
            {activeItem ? activeItem.label : "Jump to a section"}
          </span>
          <span className="tabular shrink-0 text-xs text-ink-500">
            {activeIndex >= 0 ? `${activeIndex + 1}/${items.length}` : items.length}
          </span>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 text-ink-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
      {open && (
        <div
          id="course-contents-panel"
          className="absolute inset-x-3 top-full mt-2 max-h-[60vh] animate-drop-in overflow-y-auto rounded-2xl border border-ink-200 bg-card p-2 shadow-lift"
        >
          <ol>
            {items.map((item, i) => {
              const isActive = active === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      jumpToSection(item.id);
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={[
                      "flex min-h-[2.75rem] w-full items-center gap-3 rounded-xl px-3 text-left text-sm",
                      isActive
                        ? "bg-flame-50 font-medium text-ink-900"
                        : "text-ink-700 hover:bg-ink-100",
                    ].join(" ")}
                  >
                    <span className="tabular w-5 text-xs text-ink-500">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">{item.label}</span>
                    {isActive && <span className="text-[11px] text-flame-700">You are here</span>}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

/* ── Previous / next week ─────────────────────────────────────── */

export function WeekPager({
  courseId,
  variant,
  week,
}: {
  courseId: CourseId;
  variant?: CourseVariant;
  week: number;
}) {
  const ctx = courseContext(courseId, variant);
  if (!ctx) return null;
  const prev = ctx.course.data.find((w) => w.week === week - 1);
  const next = ctx.course.data.find((w) => w.week === week + 1);

  return (
    <nav aria-label="Previous and next week" className="no-print mt-14 grid gap-3 sm:grid-cols-2">
      <PagerCard
        href={prev ? weekHref(ctx, prev.week) : ctx.base}
        eyebrow={prev ? `Previous · Week ${prev.week}` : "Course"}
        title={prev ? prev.title : `All ${ctx.course.weeks} weeks`}
        dir="back"
      />
      <PagerCard
        href={next ? weekHref(ctx, next.week) : `${ctx.base}/exam`}
        eyebrow={next ? `Next · Week ${next.week}` : "After the last week"}
        title={next ? next.title : "The final exam"}
        dir="forward"
      />
    </nav>
  );
}

function PagerCard({
  href,
  eyebrow,
  title,
  dir,
}: {
  href: string;
  eyebrow: string;
  title: string;
  dir: "back" | "forward";
}) {
  const forward = dir === "forward";
  return (
    <Link
      href={href}
      rel={forward ? "next" : "prev"}
      className={`card card-hover group flex items-center gap-4 p-5 ${forward ? "sm:flex-row-reverse sm:text-right" : ""}`}
    >
      <span
        aria-hidden
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink-200 text-ink-500 transition-all duration-200 group-hover:border-flame-500 group-hover:text-flame-700 ${
          forward ? "group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"
        }`}
      >
        {forward ? "→" : "←"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
          {eyebrow}
        </span>
        <span className="mt-0.5 block font-serif text-lg leading-snug text-ink-900">{title}</span>
      </span>
    </Link>
  );
}
