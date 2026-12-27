"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import type { CourseWeek } from "@/data/course";
import { referenceHref } from "@/lib/reference";
import { Glyph } from "@/components/ui/Glyph";
import LessonAudio from "@/components/LessonAudio";
import { SECTION_JUMP_EVENT, useScrollSpy } from "@/components/grow/useScrollSpy";
import type { TocItem } from "@/components/course/CourseShell";

const DAY_GLYPHS = ["open-book", "examen", "hands", "rule", "door", "scroll", "sabbath"] as const;

/** The sections a week actually has, in reading order. Shared with the contents list. */
export function weekSections(week: CourseWeek): TocItem[] {
  return [
    { id: "memory", label: "Memory verse" },
    { id: "days", label: "Seven days" },
    { id: "lesson", label: "The teaching" },
    { id: "witnesses", label: "Voices" },
    ...(week.traditions && week.traditions.length > 0
      ? [{ id: "traditions", label: "How the Body has spoken" }]
      : []),
    ...(week.crosswalk && week.crosswalk.length > 0
      ? [{ id: "crosswalk", label: "Historic crosswalk" }]
      : []),
    { id: "reflect", label: "Reflect alone" },
    { id: "discuss", label: "Discuss with others" },
    ...(week.recommendedReading && week.recommendedReading.length > 0
      ? [{ id: "reading", label: "Go deeper" }]
      : []),
    { id: "practice", label: "Practice" },
    { id: "journal", label: "Journal" },
    { id: "quiz", label: "Quiz" },
  ];
}

/**
 * WeekLesson — everything a week teaches, as a stack of sections the reader
 * can fold away. Purely presentational: the parent owns progress.
 */
export default function WeekLesson({
  week,
  courseTitle,
  daysDone,
  onToggleDay,
  daysRootId,
  autoMarksDays = false,
  audio = false,
  children,
}: {
  week: CourseWeek;
  courseTitle: string;
  daysDone: Set<number>;
  onToggleDay: (day: number) => void;
  /** Foundations watches this list to tick off days the reader lingers on. */
  daysRootId?: string;
  autoMarksDays?: boolean;
  audio?: boolean;
  /** The quiz call-to-action / result, rendered as the last section. */
  children?: ReactNode;
}) {
  const sections = weekSections(week);
  const ids = sections.map((s) => s.id);
  const active = useScrollSpy(ids, 132);
  const [closed, setClosed] = useState<Set<string>>(new Set());

  // Jumping to a folded section from the contents list opens it.
  useEffect(() => {
    function onJump(e: Event) {
      const id = (e as CustomEvent<string>).detail;
      setClosed((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
    window.addEventListener(SECTION_JUMP_EVENT, onJump);
    return () => window.removeEventListener(SECTION_JUMP_EVENT, onJump);
  }, []);

  function toggle(id: string) {
    setClosed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const foldable = ids.filter((id) => id !== "quiz");
  const allClosed = foldable.every((id) => closed.has(id));
  const journalTitle = `${courseTitle} · Week ${week.week}: ${week.title}`;
  const anchorHref = referenceHref(week.scripture.ref);

  let n = 0;
  const sec = (id: string) => ({
    id,
    index: ++n,
    open: !closed.has(id),
    active: active === id,
    onToggle: () => toggle(id),
  });

  return (
    <div>
      {/* Anchor scripture */}
      <figure className="surface-night relative mt-8 overflow-hidden rounded-[2rem] border px-6 py-9 md:px-10 md:py-12">
        <span aria-hidden className="night-wash" />
        <div className="relative">
          <figcaption className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            Anchor ·{" "}
            {anchorHref ? (
              <Link href={anchorHref} className="link-underline hover:text-white">
                {week.scripture.ref}
              </Link>
            ) : (
              week.scripture.ref
            )}
          </figcaption>
          <blockquote className="mt-4 font-serif text-xl leading-snug text-white md:text-[1.7rem] md:leading-[1.35]">
            &ldquo;{week.scripture.text}&rdquo;
          </blockquote>
        </div>
      </figure>

      {audio && (
        <div className="no-print mt-6">
          <LessonAudio
            title={`Week ${week.week} · ${week.title}`}
            segments={[
              { label: "Anchor scripture", text: `${week.scripture.ref}. ${week.scripture.text}` },
              { label: "Memory verse", text: `${week.memoryVerse.ref}. ${week.memoryVerse.text}` },
              ...week.lesson.map((p, i) => ({ label: `Lesson, paragraph ${i + 1}`, text: p })),
              { label: "Practice this week", text: week.practice },
              { label: "Journal prompt", text: week.journalPrompt },
            ]}
          />
        </div>
      )}

      <div className="no-print mt-8 flex justify-end">
        <button
          type="button"
          onClick={() => setClosed(allClosed ? new Set() : new Set(foldable))}
          className="btn btn-ghost btn-sm !px-3 !py-2.5"
        >
          {allClosed ? "Open every section" : "Fold every section"}
        </button>
      </div>

      {/* Memory verse */}
      <LessonSection
        {...sec("memory")}
        eyebrow="Hide it in your heart this week"
        title="Memory verse"
      >
        <div className="rounded-3xl border border-flame-300 bg-flame-50/60 p-6 md:p-7">
          <div className="font-serif text-xl text-ink-900">{week.memoryVerse.ref}</div>
          <blockquote className="prose-scripture mt-3 text-lg italic leading-relaxed text-ink-800">
            &ldquo;{week.memoryVerse.text}&rdquo;
          </blockquote>
          <Link
            href={`/memory?ref=${encodeURIComponent(week.memoryVerse.ref)}&text=${encodeURIComponent(week.memoryVerse.text)}&from=BSB`}
            className="no-print btn btn-outline btn-sm mt-5 !px-4 !py-2.5"
          >
            Practice in the memory trainer <span aria-hidden>→</span>
          </Link>
        </div>
      </LessonSection>

      {/* Seven days */}
      <LessonSection
        {...sec("days")}
        eyebrow="One step a day: read, meditate, pray, apply, journal, review, and rest."
        title="The seven days"
        meta={`${daysDone.size} of 7 days`}
      >
        {autoMarksDays && (
          <p className="no-print mb-4 text-sm italic text-ink-500">
            Days you linger on are checked off automatically. You can uncheck any of them if you&rsquo;d rather.
          </p>
        )}
        <ol id={daysRootId} className="space-y-3">
          {week.days.map((d, i) => {
            const href = referenceHref(d.passage);
            const done = daysDone.has(d.day);
            return (
              <li
                key={d.day}
                data-day={d.day}
                className={[
                  "relative overflow-hidden rounded-3xl border p-5 transition-colors md:p-6",
                  done ? "border-flame-300 bg-flame-50/50" : "border-ink-200 bg-card",
                ].join(" ")}
              >
                <span aria-hidden className="absolute end-4 top-4 text-flame-700/15">
                  <Glyph id={DAY_GLYPHS[i % DAY_GLYPHS.length]} size={36} />
                </span>
                <div className="relative flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => onToggleDay(d.day)}
                    aria-pressed={done}
                    aria-label={`Day ${d.day}, ${d.label}: ${done ? "done, mark not done" : "mark done"}`}
                    title={done ? "Mark not done" : "Mark this day done"}
                    className={[
                      "no-print tabular grid h-11 w-11 shrink-0 place-items-center rounded-2xl border font-serif text-base transition-colors",
                      done
                        ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                        : "border-ink-300 bg-card-subtle text-ink-500 hover:border-flame-500 hover:text-flame-700",
                    ].join(" ")}
                  >
                    {done ? "✓" : String(d.day).padStart(2, "0")}
                  </button>
                  <div className="min-w-0 flex-1 pe-8">
                    <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                      Day {d.day} · {d.label}
                    </div>
                    <h3 className="mt-0.5 font-serif text-xl leading-snug text-ink-900">
                      {d.title}
                    </h3>
                    <div className="mt-1.5 text-sm text-ink-500">
                      Passage:{" "}
                      {href ? (
                        <Link href={href} className="link-underline text-flame-700">
                          {d.passage}
                        </Link>
                      ) : (
                        <span>{d.passage}</span>
                      )}
                    </div>
                    <p className="mt-3 leading-relaxed text-ink-700">{d.meditation}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </LessonSection>

      {/* The teaching */}
      <LessonSection {...sec("lesson")} eyebrow="This is a long read, so take it slowly." title="The teaching">
        <div className="prose-scripture text-lg leading-relaxed text-ink-800">
          {week.lesson.map((p, i) => (
            <p key={i} className="mb-5">
              {p}
            </p>
          ))}
        </div>
      </LessonSection>

      {/* Witnesses */}
      <LessonSection
        {...sec("witnesses")}
        eyebrow="The Church has been thinking this through for a long time."
        title="Voices across the centuries"
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {week.witnesses.map((w) => (
            <li key={w.who} className="card-subtle p-5">
              <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                {w.doubt ? "Attributed to " : ""}{w.who} · {w.when}
              </div>
              {w.source && (
                <div className="mt-0.5 text-xs italic text-ink-500">
                  {w.sourceUrl ? (
                    <a
                      href={w.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-flame-700 hover:underline"
                    >
                      {w.source} ↗
                    </a>
                  ) : (
                    w.source
                  )}
                </div>
              )}
              <blockquote className="mt-3 border-s-2 border-flame-500/70 ps-3 text-[15px] italic leading-relaxed text-ink-800">
                &ldquo;{w.quote}&rdquo;
              </blockquote>
              {w.doubt && <p className="mt-2 text-xs leading-relaxed text-ink-600">{w.doubt}</p>}
            </li>
          ))}
        </ul>
      </LessonSection>

      {/* Multi-tradition voices (only on contested weeks) */}
      {week.traditions && week.traditions.length > 0 && (
        <LessonSection
          {...sec("traditions")}
          eyebrow="Christians have legitimately differed on this for centuries. Here their views stand side by side, each one honored, and we don't rule between them."
          title="How the Body has spoken"
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {week.traditions.map((t) => (
              <li key={t.tradition} className="card p-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                  {t.tradition}
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-800">{t.voice}</p>
              </li>
            ))}
          </ul>
        </LessonSection>
      )}

      {/* Crosswalk to historic catechisms */}
      {week.crosswalk && week.crosswalk.length > 0 && (
        <LessonSection
          {...sec("crosswalk")}
          eyebrow="Historic crosswalk"
          title="Where the Church's catechisms cover this theme"
        >
          <ul className="grid gap-2 sm:grid-cols-2">
            {week.crosswalk.map((c, i) => (
              <li key={i} className="rounded-2xl border border-ink-200 bg-card px-4 py-3">
                <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                  {c.catechism}
                </span>
                <div className="mt-0.5 text-ink-800">{c.refs}</div>
              </li>
            ))}
          </ul>
        </LessonSection>
      )}

      {/* Reflection */}
      <LessonSection {...sec("reflect")} eyebrow="Reflect alone" title="Between you and the Spirit">
        <ol className="space-y-3">
          {week.reflection.map((r, i) => (
            <li key={i} className="card flex items-start gap-4 p-5">
              <span className="tabular font-serif text-2xl leading-none text-flame-700">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="leading-relaxed text-ink-800">{r}</p>
                <Link
                  href={`/secret-place?prompt=${encodeURIComponent(r)}&title=${encodeURIComponent(journalTitle)}`}
                  className="no-print mt-2 inline-flex min-h-[2.75rem] items-center gap-2 text-sm text-flame-700"
                >
                  <Glyph id="pen" size={16} strokeWidth={1.7} />
                  <span className="link-underline">Write on this in my Secret Place</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </LessonSection>

      {/* Discussion */}
      <LessonSection
        {...sec("discuss")}
        eyebrow="Discuss with others"
        title="For a small group, a friend, or the family table"
      >
        <ol className="list-decimal space-y-3 ps-6 leading-relaxed text-ink-800 marker:text-flame-700">
          {week.discussion.map((d, i) => (
            <li key={i} className="ps-1">
              {d}
            </li>
          ))}
        </ol>

        {/* Facilitator notes — only for group leaders, folded by default */}
        {week.facilitatorNotes && week.facilitatorNotes.length > 0 && (
          <details className="group mt-6 overflow-hidden rounded-3xl border border-flame-300 bg-flame-50/40">
            <summary className="flex min-h-[3.5rem] cursor-pointer list-none items-center justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                  For the group leader
                </span>
                <span className="mt-0.5 block font-serif text-lg text-ink-900">
                  Facilitator notes
                </span>
              </span>
              <span
                aria-hidden
                className="text-xl text-flame-700 transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <ul className="space-y-2 px-5 pb-5 text-[15px] leading-relaxed text-ink-700">
              {week.facilitatorNotes.map((note, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden className="shrink-0 text-flame-700">
                    ·
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </LessonSection>

      {/* Recommended reading */}
      {week.recommendedReading && week.recommendedReading.length > 0 && (
        <LessonSection
          {...sec("reading")}
          eyebrow="Books that believers have leaned on for centuries."
          title="If you want to go deeper"
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {week.recommendedReading.map((r) => (
              <li key={`${r.title}-${r.author}`} className="card p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-lg leading-snug text-ink-900">{r.title}</h3>
                  {r.when && <span className="shrink-0 text-xs text-ink-500">{r.when}</span>}
                </div>
                <div className="mt-0.5 text-sm text-flame-700">{r.author}</div>
                {r.why && (
                  <p className="mt-2 text-[15px] italic leading-relaxed text-ink-700">{r.why}</p>
                )}
                {r.url && (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-[2.75rem] items-center text-sm text-flame-700 hover:underline"
                  >
                    Read free at CCEL ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </LessonSection>
      )}

      {/* Practice */}
      <LessonSection {...sec("practice")} eyebrow="One concrete step" title="Practice this week">
        <div className="rounded-3xl border border-flame-300 bg-flame-50/60 p-6 md:p-7">
          <p className="font-serif text-xl italic leading-relaxed text-ink-900">{week.practice}</p>
        </div>
      </LessonSection>

      {/* Journal prompt */}
      <LessonSection
        {...sec("journal")}
        eyebrow={`Journal prompt · Week ${week.week}`}
        title="Write it down"
      >
        <div className="card flex items-start gap-4 p-6 md:p-7">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
            <Glyph id="door" size={24} strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-serif text-xl leading-snug text-ink-900">{week.journalPrompt}</p>
            <Link
              href={`/secret-place?prompt=${encodeURIComponent(week.journalPrompt)}&title=${encodeURIComponent(journalTitle)}`}
              className="no-print btn btn-primary mt-5"
            >
              Open my Secret Place with this prompt <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </LessonSection>

      {/* The quiz call-to-action is never folded */}
      <section
        id="quiz"
        className="mt-12 scroll-mt-28 border-t border-ink-200 pt-10 lg:scroll-mt-24"
      >
        {children}
      </section>
    </div>
  );
}

function LessonSection({
  id,
  index,
  eyebrow,
  title,
  meta,
  open,
  active,
  onToggle,
  children,
}: {
  id: string;
  index: number;
  eyebrow?: string;
  title: string;
  meta?: string;
  open: boolean;
  active: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section id={id} className="mt-10 scroll-mt-28 border-t border-ink-200 pt-2 lg:scroll-mt-24">
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-body`}
          className="group flex w-full items-start gap-4 rounded-2xl py-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/20"
        >
          <span
            aria-hidden
            className={[
              "tabular mt-1 w-7 shrink-0 font-serif text-lg transition-colors",
              active ? "text-flame-700" : "text-ink-500",
            ].join(" ")}
          >
            {String(index).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-serif text-2xl leading-tight text-ink-900 md:text-[1.75rem]">
              {title}
            </span>
            {eyebrow && (
              <span className="mt-1 block text-sm italic leading-snug text-ink-500">{eyebrow}</span>
            )}
          </span>
          <span className="no-print mt-1.5 flex shrink-0 items-center gap-3">
            {active && (
              <span className="hidden items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-flame-700 sm:flex">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-flame-500" />
                You are here
              </span>
            )}
            {meta && <span className="tabular text-xs font-medium text-flame-700">{meta}</span>}
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`text-ink-400 transition-transform duration-200 group-hover:text-ink-900 ${open ? "rotate-180" : ""}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
      </h2>
      {/* Folded sections still print. */}
      <div id={`${id}-body`} className={open ? "pb-2 pt-2" : "hidden print:block"}>
        {children}
      </div>
    </section>
  );
}
