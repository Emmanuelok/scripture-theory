import { findCourse, type CourseId, type TrackCourse } from "@/data/courseTrack";
import type { CourseProgress, Profile } from "@/lib/profile";
import type { GlyphId } from "@/components/ui/Glyph";

/**
 * Foundations lives at /course and keeps its progress in `profile.course`;
 * every other course lives at /track/<slug> and keeps it in
 * `profile.courses[id]`. Everything the shared course UI needs to know about
 * that difference is worked out here, once.
 */
export type CourseVariant = "course" | "track";

export type CourseContext = {
  course: TrackCourse;
  variant: CourseVariant;
  /** Root path of the course, without a trailing slash. */
  base: string;
};

export const COURSE_GLYPH: Record<CourseId, GlyphId> = {
  foundations: "cross",
  "story-of-god": "open-book",
  disciplines: "hands",
  sermon: "lamp",
  making: "people",
  knowing: "flame",
};

export function courseContext(courseId: CourseId, variant?: CourseVariant): CourseContext | null {
  const course = findCourse(courseId);
  if (!course) return null;
  const v: CourseVariant = variant ?? (courseId === "foundations" ? "course" : "track");
  return { course, variant: v, base: v === "course" ? "/course" : `/track/${course.slug}` };
}

export function readProgress(profile: Profile, ctx: CourseContext): CourseProgress {
  return (ctx.variant === "course" ? profile.course : profile.courses?.[ctx.course.id]) ?? {};
}

export function weekHref(ctx: CourseContext, week: number) {
  return `${ctx.base}/week/${week}`;
}

/** What the device already knows about a week — nothing is added to storage. */
export type WeekState = "done" | "started" | "fresh";

export function weekState(cp: CourseProgress, week: number): WeekState {
  if ((cp.weeksComplete ?? []).includes(week)) return "done";
  const days = cp.daysComplete?.[week]?.length ?? 0;
  const draft = cp.quizDrafts?.[week]?.some((a) => a !== null) ?? false;
  const tried = cp.quizScores?.[week] != null;
  return days > 0 || draft || tried ? "started" : "fresh";
}

/** The first week not yet completed, or null when every week is done. */
export function nextOpenWeek(ctx: CourseContext, cp: CourseProgress): number | null {
  const done = new Set(cp.weeksComplete ?? []);
  const next = ctx.course.data.find((w) => !done.has(w.week));
  return next ? next.week : null;
}

export type CoursePageId =
  "home" | "begin" | "memory" | "history" | "workbook" | "lead" | "exam" | "certificate" | "sent";

export type CoursePageLink = { id: CoursePageId; label: string; href: string };

/** The pages that belong to a course, in the order a reader meets them. */
export function coursePages(ctx: CourseContext): CoursePageLink[] {
  const b = ctx.base;
  if (ctx.variant === "course") {
    return [
      { id: "home", label: "Overview", href: b },
      { id: "begin", label: "Begin", href: `${b}/begin` },
      { id: "memory", label: "Memory verses", href: `${b}/memory` },
      { id: "history", label: "My history", href: `${b}/history` },
      { id: "workbook", label: "Workbook", href: `${b}/workbook` },
      { id: "lead", label: "Lead a group", href: `${b}/lead` },
      { id: "exam", label: "Final exam", href: `${b}/exam` },
      { id: "certificate", label: "Certificate", href: `${b}/certificate` },
      { id: "sent", label: "Sent", href: `${b}/sent` },
    ];
  }
  return [
    { id: "home", label: "Overview", href: b },
    { id: "workbook", label: "Workbook", href: `${b}/workbook` },
    { id: "exam", label: "Final exam", href: `${b}/exam` },
    { id: "certificate", label: "Certificate", href: `${b}/certificate` },
  ];
}
