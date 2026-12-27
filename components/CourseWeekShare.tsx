"use client";

import { pictureFor } from "@/lib/pictures";
import { nested } from "@/lib/quote";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { WEEKLY_QUIZ_PASS, type CourseWeek } from "@/data/course";
import { PageHero } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { toast } from "@/lib/shell";
import CourseShell from "@/components/course/CourseShell";

export default function CourseWeekShare({ week }: { week: CourseWeek }) {
  const { profile, mounted } = useProfile();
  const course = profile.course ?? {};
  const score = course.quizScores?.[week.week];
  const done = (course.weeksComplete ?? []).includes(week.week);

  const certifiedName = (course.certifiedName ?? "").trim();
  const [name, setName] = useState<string>(certifiedName);

  useEffect(() => {
    if (mounted && certifiedName && !name) setName(certifiedName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, certifiedName]);

  // The score is the reader's to show or keep; on by default, as before.
  const [includeScore, setIncludeScore] = useState(true);

  const safeName = name.replace(/[<>]/g, "").slice(0, 60).trim();
  const scoreText = score !== undefined && includeScore ? `${score}/${week.quiz.length}` : "";

  const cardUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (safeName) params.set("name", safeName);
    if (scoreText) params.set("score", scoreText);
    const qs = params.toString();
    return `/api/course-card/${week.week}${qs ? `?${qs}` : ""}`;
  }, [week.week, safeName, scoreText]);

  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    setShareUrl(`${window.location.origin}/course/week/${week.week}/share`);
  }, [week.week]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast("Link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("Couldn't copy the link");
    }
  }

  async function nativeShare() {
    if (typeof navigator === "undefined" || !navigator.share) return;
    try {
      await navigator.share({
        title: `Foundations Week ${week.week} · ${week.title}`,
        text: `"${week.memoryVerse.text}" — ${week.memoryVerse.ref}`,
        url: shareUrl,
      });
    } catch {
      /* user cancelled */
    }
  }

  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      week={week.week}
      width="prose"
      header={
        <PageHero
          window={pictureFor({ title: week.title, reference: week.scripture.ref, about: week.tagline })}
          eyebrow={`Foundations · Week ${week.week} of 12`}
          title={`Share Week ${week.week}`}
          intro={
            done
              ? "You walked this week, so encourage someone else to walk it too. The card shows only the memory verse and the title."
              : "You can preview the share card here. Once you pass the week's quiz, your score will appear on it."
          }
          actions={
            <Link href={`/course/week/${week.week}`} className="btn btn-outline">
              <span aria-hidden>←</span> Week {week.week} · {week.title}
            </Link>
          }
        />
      }
    >
      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        {/* Live preview */}
        <div className="card overflow-hidden p-2.5 md:p-3">
          <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl bg-night">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cardUrl}
              alt={`Share card for Foundations week ${week.week}: ${week.title}, with the memory verse ${week.memoryVerse.ref}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-4">
          {/* Name (writes on the card) */}
          <div className="card p-5">
            <label htmlFor="share-name" className="eyebrow block">
              Your name (optional · written on the card)
            </label>
            <input
              id="share-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Anna O."
              autoComplete="name"
              className="input mt-3"
              maxLength={60}
            />
            <p className="mt-2 text-xs italic text-ink-500">
              Used only to draw the card. Leave blank for an anonymous card.
            </p>
            {score !== undefined && (
              <label className="mt-4 flex min-h-[2.75rem] cursor-pointer items-center gap-3 border-t border-ink-200 pt-4 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={includeScore}
                  onChange={(e) => setIncludeScore(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[rgb(var(--flame-600))]"
                />
                <span>
                  Show my quiz score on the card{" "}
                  <span className="tabular text-ink-500">
                    ({score}/{week.quiz.length}
                    {score >= WEEKLY_QUIZ_PASS ? " · passed" : ""})
                  </span>
                </span>
              </label>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            {canShare && (
              <button type="button" onClick={nativeShare} className="btn btn-primary">
                Share this week <span aria-hidden>→</span>
              </button>
            )}
            <button
              type="button"
              onClick={copyLink}
              className={canShare ? "btn btn-outline" : "btn btn-primary"}
            >
              {copied ? "Link copied ✓" : "Copy share link"}
            </button>
            <a
              href={cardUrl}
              download={`foundations-week-${week.week}.png`}
              className="btn btn-outline"
            >
              <Glyph id="download" size={15} strokeWidth={1.8} /> Download PNG
            </a>
            <a href={cardUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              Open card image ↗
            </a>
          </div>
        </div>
      </div>

      {/* What gets shared */}
      <div className="card mt-10 flex items-start gap-4 border-flame-300 bg-flame-50/60 p-6 md:p-7">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-card text-flame-700">
          <Glyph id="lamp" size={24} strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-serif text-2xl text-ink-900">A simple invitation</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink-700">
            The card carries Christ&rsquo;s word and a week of walking, without boasting or a
            polished picture of your life. When someone you love sees it, they&rsquo;re
            seeing the memory verse you&rsquo;re hiding in your heart. Pass on what was given
            freely.
          </p>
        </div>
      </div>

      {/* Memory + anchor */}
      <article className="card mt-6 grid gap-8 p-6 md:grid-cols-2 md:p-8">
        <div>
          <div className="eyebrow">Anchor · {week.scripture.ref}</div>
          <blockquote className="mt-3 font-serif text-lg italic leading-relaxed text-ink-800">
            &ldquo;{nested(week.scripture.text)}&rdquo;
          </blockquote>
        </div>
        <div>
          <div className="eyebrow">Memory · {week.memoryVerse.ref}</div>
          <blockquote className="mt-3 font-serif text-lg italic leading-relaxed text-ink-800">
            &ldquo;{nested(week.memoryVerse.text)}&rdquo;
          </blockquote>
        </div>
      </article>
    </CourseShell>
  );
}
