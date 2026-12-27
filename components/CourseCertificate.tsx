"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { COURSE_WEEKS, EXAM_QUESTION_COUNT } from "@/data/course";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import CourseShell from "@/components/course/CourseShell";
import quotations from "@/data/quotes/components-CourseCertificate.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export default function CourseCertificate() {
  const { profile, update, mounted } = useProfile();
  const course = profile.course ?? {};

  // The saved name only arrives once the profile has loaded from the device, so
  // it is read on every render; `nameDraft` holds whatever the reader has typed.
  // The Secret Place alias is never used here: the name goes to the server to
  // draw the image, and nothing from the Secret Place leaves this device.
  const [nameDraft, setName] = useState<string | null>(null);
  const name = nameDraft ?? course.certifiedName ?? profile.name ?? "";
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!mounted) return;
    if (course.passed && !course.certifiedAt) {
      // Stamp the cert date on first arrival
      update({
        course: {
          ...course,
          certifiedAt: new Date().toISOString(),
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, course.passed]);

  const allWeeksDone = (course.weeksComplete ?? []).length === COURSE_WEEKS.length;

  const completedDate = useMemo(() => {
    const iso = course.certifiedAt ?? new Date().toISOString();
    return new Date(iso).toLocaleDateString(undefined, {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [course.certifiedAt]);

  const hero = (
    <div className="no-print">
      <PageHero
        eyebrow="Certificate of completion"
        title="A good work"
        titleAccent="begun in you"
        intro="This certificate marks the completion of the twelve weeks of Foundations of the Faith. The course ends, but the walk goes on for life. Print it, give it away, and then go and disciple someone else."
        scripture={bible("Philippians 1:6 | ^He who … Christ Jesus")}
        scriptureRef="Philippians 1:6"
      />
    </div>
  );

  if (!mounted) {
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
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

  if (!allWeeksDone || !course.passed) {
    const weeksDone = (course.weeksComplete ?? []).length;
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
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
              Complete all twelve weekly quizzes and pass the final exam, then return here.
            </p>
            <ol className="mt-5 space-y-2 text-sm text-ink-700">
              <li className="flex items-center gap-3">
                <StepMark done={allWeeksDone} />
                <span>
                  Twelve weeks walked{" "}
                  <span className="tabular text-ink-500">
                    ({weeksDone} of {COURSE_WEEKS.length})
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <StepMark done={!!course.passed} />
                <span>Final exam passed</span>
              </li>
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/course" className="btn btn-primary">
                Back to the course <span aria-hidden>→</span>
              </Link>
              {allWeeksDone && (
                <Link href="/course/exam" className="btn btn-outline">
                  Take the final exam <span aria-hidden>→</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </CourseShell>
    );
  }

  const cleanName = (name || "Beloved Believer").trim().slice(0, 60);
  const score = course.examScore;
  const scoreString = score != null ? `${score}/${EXAM_QUESTION_COUNT}` : "";
  const dateString = completedDate;

  const certUrl = `/api/certificate/${encodeURIComponent(cleanName)}?date=${encodeURIComponent(
    dateString,
  )}${score != null ? `&score=${encodeURIComponent(scoreString)}` : ""}`;

  function saveName() {
    update({
      course: {
        ...course,
        certifiedName: cleanName,
      },
    });
    setStatus("Name saved on this device.");
  }

  async function download() {
    try {
      const r = await fetch(certUrl);
      const blob = await r.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `scripture-theory-certificate-${cleanName.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
      URL.revokeObjectURL(a.href);
      setStatus("Downloaded.");
    } catch {
      setStatus("Could not download. Right-click the image below and save.");
    }
  }

  async function share() {
    try {
      const r = await fetch(certUrl);
      const blob = await r.blob();
      const file = new File([blob], "scripture-theory-certificate.png", { type: "image/png" });
      const data: ShareData = {
        title: "Foundations of the Faith certificate",
        text: `I completed Foundations of the Faith on Scripture Theory.`,
        files: [file],
      };
      if (navigator.canShare?.(data) && navigator.share) {
        await navigator.share(data);
        setStatus("Shared.");
      } else if (navigator.share) {
        await navigator.share({ title: data.title, text: data.text });
      }
    } catch (e) {
      if ((e as Error)?.name !== "AbortError") setStatus("Share canceled.");
    }
  }

  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="certificate"
      width="prose"
      header={hero}
    >
      {/* The certificate — the only thing that prints */}
      <div className="mt-10 overflow-hidden rounded-3xl border border-ink-200 bg-card shadow-lift print:mt-0 print:rounded-none print:border-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={certUrl}
          alt={`Foundations of the Faith certificate of completion for ${cleanName}, ${dateString}`}
          width={1600}
          height={1100}
          className="block h-auto w-full"
        />
      </div>

      {/* Actions */}
      <div className="no-print mt-6 flex flex-wrap items-center gap-2">
        <button type="button" onClick={share} className="btn btn-primary">
          Share…
        </button>
        <button type="button" onClick={download} className="btn btn-outline">
          <Glyph id="download" size={15} strokeWidth={1.8} /> Download
        </button>
        <button
          type="button"
          onClick={() => (typeof window !== "undefined" ? window.print() : null)}
          className="btn btn-outline"
        >
          Print
        </button>
        <Link href="/disciple" className="btn btn-ghost sm:ms-auto">
          Next: walk The Path <span aria-hidden>→</span>
        </Link>
      </div>
      <p
        className="no-print mt-3 min-h-[1.25rem] text-sm text-ink-500"
        role="status"
        aria-live="polite"
      >
        {status}
      </p>

      {/* Name field */}
      <section className="no-print card mt-4 p-5 md:p-6">
        <label htmlFor="cert-name" className="eyebrow block">
          The name on your certificate
        </label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            id="cert-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveName();
            }}
            maxLength={60}
            placeholder="Your name"
            autoComplete="name"
            className="input min-w-0 flex-1"
          />
          <button type="button" onClick={saveName} className="btn btn-dark shrink-0">
            Save name
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-500">
          Saved on this device, and to your account if you turn on sync. The picture above updates as you type.
        </p>
      </section>

      <p className="mx-auto mt-10 max-w-xl text-center text-xs italic leading-relaxed text-ink-500 print:mt-6">
        This certificate is issued by Scripture Theory. It is not a degree, ordination, or academic
        credential, but a record that you faithfully completed an introductory course. The Spirit
        grows the disciple; we only help you start.
      </p>
    </CourseShell>
  );
}

function StepMark({ done }: { done: boolean }) {
  return (
    <span
      className={[
        "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs",
        done
          ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
          : "border-ink-300 text-ink-500",
      ].join(" ")}
    >
      <span aria-hidden>{done ? "✓" : ""}</span>
      <span className="sr-only">{done ? "Done:" : "Still to do:"}</span>
    </span>
  );
}
