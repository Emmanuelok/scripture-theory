"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProfile, type CourseProgress } from "@/lib/profile";
import { findCourse, type CourseId } from "@/data/courseTrack";
import { EXAM_QUESTION_COUNT } from "@/data/course";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import CourseShell from "@/components/course/CourseShell";

export default function TrackCertificate({ courseId }: { courseId: CourseId }) {
  const course = findCourse(courseId);
  const { profile, update, mounted } = useProfile();
  const cp: CourseProgress = profile.courses?.[courseId] ?? {};

  // The saved name only arrives once the profile has loaded from the device, so
  // it is read on every render; `nameDraft` holds whatever the reader has typed.
  // The Secret Place alias is never used here: the name goes to the server to
  // draw the image, and nothing from the Secret Place leaves this device.
  const [nameDraft, setName] = useState<string | null>(null);
  const name = nameDraft ?? cp.certifiedName ?? profile.name ?? "";
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!mounted || !course) return;
    if (cp.passed && !cp.certifiedAt) {
      const next: CourseProgress = { ...cp, certifiedAt: new Date().toISOString() };
      update({ courses: { ...(profile.courses ?? {}), [courseId]: next } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, cp.passed]);

  const allWeeksDone = course ? (cp.weeksComplete ?? []).length === course.weeks : false;

  const completedDate = useMemo(() => {
    const iso = cp.certifiedAt ?? new Date().toISOString();
    return new Date(iso).toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [cp.certifiedAt]);

  const safeName = name.replace(/[<>]/g, "").slice(0, 60).trim() || "Beloved Believer";
  const certUrl = useMemo(() => {
    if (!course) return "";
    const params = new URLSearchParams();
    if (cp.certifiedAt) {
      params.set(
        "date",
        new Date(cp.certifiedAt).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      );
    }
    if (cp.examScore !== undefined) {
      params.set("score", `${cp.examScore}/${EXAM_QUESTION_COUNT}`);
    }
    const qs = params.toString();
    return `/api/track-cert/${course.slug}/${encodeURIComponent(safeName)}${qs ? `?${qs}` : ""}`;
  }, [course, safeName, cp.certifiedAt, cp.examScore]);

  function persistName() {
    if (!course) return;
    const trimmed = safeName === "Beloved Believer" ? undefined : safeName;
    const next: CourseProgress = { ...cp, certifiedName: trimmed };
    update({ courses: { ...(profile.courses ?? {}), [courseId]: next } });
    setStatus("Saved");
    setTimeout(() => setStatus(""), 1500);
  }

  if (!course) return null;

  const earned = allWeeksDone && !!cp.passed;
  const hero = (
    <div className="no-print">
      <PageHero
        eyebrow={
          mounted && earned ? `Certificate · earned ${completedDate}` : "Certificate of completion"
        }
        title={mounted && earned ? "You've completed" : course.title}
        titleAccent={mounted && earned ? `${course.title}.` : "certificate"}
        intro={course.subtitle}
      />
    </div>
  );

  if (!mounted) {
    return (
      <CourseShell
        courseId={courseId}
        variant="track"
        current="certificate"
        width="prose"
        header={hero}
      >
        <div
          className="skeleton mt-10 aspect-[1600/1100] w-full rounded-3xl"
          aria-busy="true"
          aria-label="Loading"
        />
      </CourseShell>
    );
  }

  if (!earned) {
    const weeksDone = (cp.weeksComplete ?? []).length;
    return (
      <CourseShell
        courseId={courseId}
        variant="track"
        current="certificate"
        width="prose"
        header={hero}
      >
        <div className="card mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-start md:p-8">
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink-100 text-ink-500">
            <Glyph id="wreath" size={28} strokeWidth={1.5} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="eyebrow">Not yet</div>
            <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900">
              The certificate is earned at the end.
            </h2>
            <p className="mt-2 leading-relaxed text-ink-700">
              Complete all {course.weeks} weekly quizzes and pass the final exam, then return here.
            </p>
            <p className="tabular mt-3 text-sm text-ink-500">
              {weeksDone} of {course.weeks} weeks walked · final exam{" "}
              {cp.passed ? "passed" : "not passed yet"}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/track/${course.slug}`} className="btn btn-primary">
                Back to course
              </Link>
              <Link href={`/track/${course.slug}/exam`} className="btn btn-outline">
                Open the final exam
              </Link>
            </div>
          </div>
        </div>
      </CourseShell>
    );
  }

  return (
    <CourseShell
      courseId={courseId}
      variant="track"
      current="certificate"
      width="prose"
      header={hero}
    >
      {/* The certificate — the only thing that prints */}
      <div className="mt-10 overflow-hidden rounded-3xl border border-ink-200 bg-card shadow-lift print:mt-0 print:rounded-none print:border-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={certUrl}
          alt={`${course.title} certificate of completion for ${safeName}`}
          width={1600}
          height={1100}
          className="block h-auto w-full"
        />
      </div>

      {/* Actions */}
      <div className="no-print mt-6 flex flex-wrap items-center gap-2">
        <a href={certUrl} download={`${course.slug}-certificate.png`} className="btn btn-primary">
          <Glyph id="download" size={15} strokeWidth={1.8} /> Download PNG
        </a>
        <a href={certUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          Open full size ↗
        </a>
        <button
          type="button"
          onClick={() => (typeof window !== "undefined" ? window.print() : null)}
          className="btn btn-outline"
        >
          Print
        </button>
      </div>

      {/* Name editor */}
      <div className="no-print card mt-6 p-5 md:p-6">
        <label htmlFor="track-cert-name" className="eyebrow block">
          Your name (written on the certificate)
        </label>
        <input
          id="track-cert-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={persistName}
          placeholder="e.g. Anna O."
          maxLength={60}
          autoComplete="name"
          className="input mt-3"
        />
        <p className="mt-2 text-xs text-ink-500" role="status" aria-live="polite">
          Kept on this device and used only to draw your certificate.{status ? ` · ${status}` : ""}
        </p>
      </div>
    </CourseShell>
  );
}
