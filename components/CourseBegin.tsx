"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { COURSE_WEEKS } from "@/data/course";
import { Glyph } from "@/components/ui/Glyph";
import { PageHero } from "@/components/ui/Tile";
import CourseShell from "@/components/course/CourseShell";
import { StepRail } from "@/components/grow/Steps";
import { jumpToSection } from "@/components/grow/useScrollSpy";
import quotations from "@/data/quotes/components-CourseBegin.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


const STEPS = [
  { id: "letter", label: "A letter" },
  { id: "check", label: "Where you are" },
  { id: "pace", label: "Your pace" },
  { id: "commit", label: "Begin" },
];

type Pace = "intensive" | "standard" | "generous";

/** A short pre-course diagnostic. Never gatekeeping — only pastoral pacing. */
type DxQ = { id: string; question: string };
const DIAGNOSTIC: DxQ[] = [
  { id: "yes-recently", question: "I trusted Christ within the last year." },
  { id: "baptized", question: "I have been baptized." },
  { id: "bible-daily", question: "I read the Bible most days." },
  { id: "church", question: "I'm part of a faithful local church." },
  { id: "share", question: "I have told at least one person about Jesus this year." },
  { id: "season", question: "I am in a hard season right now (loss, illness, exhaustion)." },
];

/** Recommend a pace based on diagnostic answers. */
function recommendPace(answers: Record<string, boolean>): {
  pace: Pace;
  why: string;
} {
  if (answers["season"]) {
    return {
      pace: "generous",
      why: "You named a hard season. The course is still for you, but pace yourself. Generous (24 weeks) lets the Word do its work without rushing you.",
    };
  }
  // If they're brand new (recent yes, no baptism, no daily Bible)
  const veryNew = answers["yes-recently"] && !answers["baptized"] && !answers["bible-daily"];
  if (veryNew) {
    return {
      pace: "standard",
      why: "You're early in the walk. Standard (12 weeks) is the right pace for you: slow enough to grow and fast enough to build a habit.",
    };
  }
  // If they're already mature (Bible daily + church + share), they can go faster
  if (answers["bible-daily"] && answers["church"] && answers["share"]) {
    return {
      pace: "intensive",
      why: "You already have steady habits in your walk with Christ. Intensive (6 weeks) will refresh the foundations and sharpen what you're already living out.",
    };
  }
  return {
    pace: "standard",
    why: "Standard (12 weeks) is the right place to start. You can shift later if you need to.",
  };
}

const PACES: { id: Pace; label: string; sub: string; weeks: string }[] = [
  {
    id: "intensive",
    label: "Intensive",
    sub: "Two weeks of content in each calendar week, so six weeks in all. This suits believers on retreat or sabbatical, or anyone with a pressing need to go faster.",
    weeks: "≈ 6 weeks",
  },
  {
    id: "standard",
    label: "Standard",
    sub: "One week of content in each calendar week, so twelve weeks in all. This is the pace we recommend, and it fits alongside normal life.",
    weeks: "12 weeks",
  },
  {
    id: "generous",
    label: "Generous",
    sub: "One week of content every two calendar weeks, so twenty-four weeks in all. This suits believers in a season of suffering or exhaustion, or those who work shifts.",
    weeks: "≈ 24 weeks",
  },
];

export default function CourseBegin() {
  const { profile, update, mounted } = useProfile();
  const course = profile.course ?? {};
  const [pace, setPace] = useState<Pace>("standard");
  const [committed, setCommitted] = useState(Boolean(course.weekCompletedAt));

  // Diagnostic state — null = unanswered
  const [dxAnswers, setDxAnswers] = useState<Record<string, boolean | null>>(
    Object.fromEntries(DIAGNOSTIC.map((q) => [q.id, null])),
  );
  const allAnswered = useMemo(() => DIAGNOSTIC.every((q) => dxAnswers[q.id] !== null), [dxAnswers]);
  const recommendation = useMemo(() => {
    if (!allAnswered) return null;
    const cleaned: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(dxAnswers)) cleaned[k] = !!v;
    return recommendPace(cleaned);
  }, [dxAnswers, allAnswered]);

  const [step, setStep] = useState(0);

  function go(next: number) {
    setStep(Math.max(0, Math.min(STEPS.length - 1, next)));
    if (typeof window !== "undefined") window.setTimeout(() => jumpToSection("begin-steps"), 0);
  }

  function applyRecommendation() {
    if (recommendation) setPace(recommendation.pace);
    go(2);
  }

  function commit() {
    // Initialize course progress (idempotent — only sets the first-touched date)
    update({
      course: {
        ...course,
        // weeksComplete kept as-is; we don't pre-mark anything
      },
    });
    setCommitted(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const hero = (
    <PageHero
      eyebrow="A doorway"
      title="Begin Foundations"
      titleAccent="of the Faith."
      intro="This is where twelve weeks of careful walking with Christ begin. Read a pastoral letter, choose how you'll pace yourself, and commit before the Lord to walk it. It doesn't need to be dramatic, only honest. He has been waiting for you."
      scripture={bible("Matthew 11:28")}
      scriptureRef="Matthew 11:28"
    />
  );

  if (!mounted) {
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
        current="begin"
        width="narrow"
        header={hero}
      >
        <div className="card-subtle mt-10 p-8" aria-busy="true" aria-label="Loading">
          <div className="skeleton h-4 w-40 rounded" />
          <div className="skeleton mt-4 h-4 w-full rounded" />
          <div className="skeleton mt-2 h-4 w-5/6 rounded" />
        </div>
      </CourseShell>
    );
  }

  if (committed) {
    return (
      <CourseShell
        courseId="foundations"
        variant="course"
        current="begin"
        width="narrow"
        header={hero}
      >
        <div
          className="surface-night relative mt-10 overflow-hidden rounded-[2rem] border p-7 md:p-10"
          role="status"
        >
          <span aria-hidden className="night-wash" />
          <div className="relative">
            <Glyph id="flame" size={44} className="text-[rgb(var(--gold-bright))]" />
            <div className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Begun
            </div>
            <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
              The course is yours now.
            </h2>
            <p className="mt-3 max-w-xl leading-relaxed text-white/75">
              You have committed before the Lord to walk these twelve weeks. He has begun a good
              work in you (Philippians 1:6). Open Week 1 today and begin.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/course/week/1" className="btn btn-primary btn-lg">
                Open Week 1 <span aria-hidden>→</span>
              </Link>
              <button type="button" onClick={() => setCommitted(false)} className="btn btn-night">
                Read the letter again
              </button>
            </div>
          </div>
        </div>
      </CourseShell>
    );
  }

  const answeredCount = DIAGNOSTIC.filter((q) => dxAnswers[q.id] !== null).length;

  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="begin"
      width="narrow"
      header={hero}
    >
      <div id="begin-steps" className="mt-10 scroll-mt-24">
        <StepRail steps={STEPS} current={step} onGo={go} label="Beginning the course" />
      </div>

      <div className="mt-6">
        {/* 1 · Pastoral letter */}
        {step === 0 && (
          <article className="card p-6 md:p-10">
            <div className="eyebrow">A letter, before we begin</div>
            <div className="prose-scripture mt-5 space-y-5 text-lg leading-relaxed text-ink-800">
              <p>Dear believer,</p>
              <p>
                You are about to do something serious and ordinary at the same time. You are sitting
                down for twelve weeks with the Christian Faith — what Christians have believed,
                confessed, sung, prayed, and died for, in every century, on every continent, for two
                thousand years. The course is not original; the gospel is older than any of us. But
                it is yours now.
              </p>
              <p>
                We have built this for you carefully. Each week walks one piece of the Faith: who
                Jesus is, what He did, the Trinity, the Bible, prayer, repentance, the Spirit, the
                Church, the sacraments, witness, suffering, and the long obedience. Each week has a
                short pastoral lesson, seven daily readings, a memory verse, a practice, a journal
                prompt, and a quiz. None of it is busywork; all of it is the kind of food the soul
                grows on.
              </p>
              <p>
                We have two warnings, given in love. First, do not try to do this perfectly. You
                will miss days. Some weeks you will only do the lesson and the quiz; that is enough. The Father is
                not grading you on streaks. Keep walking. Second, do not try to do this alone if you
                can help it. Tell one friend, or one small group, or your pastor that you are
                walking it, and ask them to walk with you. The Christian life is meant to be lived
                together.
              </p>
              <p>
                One more thing. At the end of the twelve weeks there is a final exam and a
                certificate. They are good, and they mark a real walk, but they are not the
                point. What we hope is that twelve weeks from today you would be a believer who
                knows what she believes and why, a man who has begun to pray, or a sister whose Bible
                is open and whose heart is quieter. That is what we are praying for you, right now,
                as you read.
              </p>
              <p className="italic">
                With love and in His name —<br />
                Scripture Theory editorial
              </p>
            </div>
          </article>
        )}

        {/* 2 · Pre-course diagnostic */}
        {step === 1 && (
          <section className="card p-6 md:p-8">
            <div className="eyebrow">Where are you right now?</div>
            <h2 className="mt-2 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
              A short, honest check
            </h2>
            <p className="mt-2 leading-relaxed text-ink-600">
              These six yes/no questions don&rsquo;t decide whether you can take the course. We only
              use them to suggest a pace, and you can skip them if you&rsquo;d rather choose for
              yourself.
            </p>

            <ul className="mt-6 space-y-2.5">
              {DIAGNOSTIC.map((q) => (
                <li
                  key={q.id}
                  className="flex flex-col gap-3 rounded-2xl border border-ink-200 bg-card-subtle p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span id={`dx-${q.id}`} className="min-w-0 flex-1 leading-snug text-ink-800">
                    {q.question}
                  </span>
                  <div
                    role="group"
                    aria-labelledby={`dx-${q.id}`}
                    className="flex shrink-0 items-center gap-1 self-start rounded-full border border-ink-200 bg-card p-1 sm:self-auto"
                  >
                    {(
                      [
                        { v: true, label: "Yes" },
                        { v: false, label: "No" },
                      ] as const
                    ).map((o) => (
                      <button
                        key={o.label}
                        type="button"
                        onClick={() => setDxAnswers((prev) => ({ ...prev, [q.id]: o.v }))}
                        aria-pressed={dxAnswers[q.id] === o.v}
                        className={[
                          "min-h-[2.5rem] min-w-[3.75rem] rounded-full px-4 text-sm transition-colors",
                          dxAnswers[q.id] === o.v
                            ? "bg-ink-900 font-medium text-ink-50"
                            : "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
                        ].join(" ")}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>

            <div aria-live="polite">
              {recommendation ? (
                <div className="mt-6 rounded-2xl border border-flame-300 bg-flame-50/60 p-5">
                  <div className="eyebrow">
                    Suggested pace · {PACES.find((p) => p.id === recommendation.pace)?.label}
                  </div>
                  <p className="mt-2 leading-relaxed text-ink-700">{recommendation.why}</p>
                  <button
                    type="button"
                    onClick={applyRecommendation}
                    className="btn btn-primary mt-4"
                  >
                    Use this pace <span aria-hidden>→</span>
                  </button>
                </div>
              ) : (
                <p className="mt-5 text-sm text-ink-500">
                  {answeredCount} of {DIAGNOSTIC.length} answered. A suggestion appears once all six
                  are in.
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3 · Choose your pace */}
        {step === 2 && (
          <section className="card p-6 md:p-8">
            <div className="eyebrow">Choose your pace</div>
            <h2 className="mt-2 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
              Three paces to choose from
            </h2>
            <p className="mt-2 leading-relaxed text-ink-600">
              Pick one, and change it any time you like. The content of the course stays the same;
              only your pace changes.
            </p>

            <div role="radiogroup" aria-label="Pace" className="mt-6 space-y-2.5">
              {PACES.map((p) => {
                const active = pace === p.id;
                const suggested = recommendation?.pace === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPace(p.id)}
                    className={[
                      "flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-colors",
                      "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/20",
                      active
                        ? "border-flame-500 bg-flame-50/60"
                        : "border-ink-200 bg-card hover:border-ink-400",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden
                      className={[
                        "mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                        active ? "border-flame-600" : "border-ink-300",
                      ].join(" ")}
                    >
                      {active && <span className="h-2.5 w-2.5 rounded-full bg-flame-600" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-serif text-xl text-ink-900">
                          {p.label}
                          {suggested && (
                            <span className="chip chip-flame ms-2 !px-2 !py-0.5 align-middle font-sans text-[10px] uppercase tracking-wider">
                              Suggested
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-flame-700">
                          {p.weeks}
                        </span>
                      </span>
                      <span className="mt-1 block leading-relaxed text-ink-700">{p.sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4 · What's ahead, and the commitment */}
        {step === 3 && (
          <div className="space-y-5">
            <section className="card-subtle p-6 md:p-8">
              <div className="eyebrow">What you&rsquo;ll walk through</div>
              <h2 className="mt-2 font-serif text-2xl leading-snug text-ink-900">
                The twelve weeks ahead
              </h2>
              <ol className="mt-4 grid gap-x-6 gap-y-2 text-ink-700 sm:grid-cols-2">
                {COURSE_WEEKS.map((w) => (
                  <li key={w.week} className="flex items-baseline gap-3">
                    <span className="tabular font-serif text-flame-700">
                      {String(w.week).padStart(2, "0")}
                    </span>
                    <span>{w.title}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-sm text-ink-500">
                Your pace:{" "}
                <span className="font-medium text-ink-800">
                  {PACES.find((p) => p.id === pace)?.label} ·{" "}
                  {PACES.find((p) => p.id === pace)?.weeks}
                </span>
              </p>
            </section>

            <section className="card border-flame-300 bg-flame-50/60 p-6 md:p-8">
              <div className="eyebrow">A small commitment, before God</div>
              <h2 className="mt-2 font-serif text-3xl leading-snug text-ink-900">
                Will you walk it?
              </h2>
              <p className="mt-3 leading-relaxed text-ink-700">
                Give it twelve weeks, five minutes a day or thirty. There are no streaks and no shame,
                only a believer coming to the Father with His Word, day after day, until the season
                closes and a new one opens. Click below to begin.
              </p>
              <button type="button" onClick={commit} className="btn btn-primary btn-lg mt-6">
                I commit to walking it <span aria-hidden>→</span>
              </button>
              <p className="mt-4 text-sm italic text-ink-500">
                &ldquo;{bible("Philippians 1:6 | ^He who … Christ Jesus")}&rdquo; — Philippians 1:6
              </p>
            </section>
          </div>
        )}
      </div>

      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(step - 1)}
          disabled={step === 0}
          className="btn btn-outline"
        >
          <span aria-hidden>←</span> Back
        </button>
        {step < STEPS.length - 1 && (
          <button type="button" onClick={() => go(step + 1)} className="btn btn-dark">
            {step === 0
              ? "Continue"
              : step === 1
                ? allAnswered
                  ? "Choose a pace"
                  : "Skip and choose my own pace"
                : "Continue"}{" "}
            <span aria-hidden>→</span>
          </button>
        )}
      </div>
    </CourseShell>
  );
}
