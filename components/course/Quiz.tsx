"use client";

import { useEffect, useRef, useState } from "react";

export type QuizItem = {
  q: string;
  options: string[];
  /** Small label beside the question number, e.g. "Week 4". */
  tag?: string;
};

export type ReviewItem = QuizItem & { correctIndex: number; why: string };

/**
 * QuizRunner — one question at a time, then a review of every answer before
 * anything is submitted. It only collects answers: the parent owns them (so
 * drafts keep autosaving exactly as before) and does all the scoring.
 */
export function QuizRunner({
  eyebrow,
  note,
  questions,
  answers,
  onAnswer,
  onSubmit,
  onExit,
  exitLabel = "Back to the lesson",
  submitLabel = "Submit answers",
}: {
  eyebrow: string;
  note?: string;
  questions: QuizItem[];
  answers: (number | null)[];
  onAnswer: (question: number, option: number) => void;
  onSubmit: () => void;
  onExit: () => void;
  exitLabel?: string;
  submitLabel?: string;
}) {
  const total = questions.length;
  // `total` is the review step. Start at the first unanswered question so a
  // restored draft picks up where the reader stopped.
  const [step, setStep] = useState(() => {
    const first = answers.findIndex((a) => a === null);
    return first === -1 ? total : first;
  });
  const rootRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const moved = useRef(false);

  const answered = answers.filter((a) => a !== null).length;
  const allAnswered = answered === total;
  const reviewing = step >= total;

  function go(next: number) {
    moved.current = true;
    setStep(Math.max(0, Math.min(total, next)));
  }

  // After moving, put the new question at the top and tell assistive tech.
  useEffect(() => {
    if (!moved.current) return;
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Keep the current dot visible in the rail (matters for a 24-question exam).
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const dot = rail.querySelector<HTMLElement>(`[data-step="${step}"]`);
    if (!dot) return;
    rail.scrollTo({ left: dot.offsetLeft - rail.clientWidth / 2 + dot.clientWidth / 2 });
  }, [step]);

  // Keyboard: 1–9 choose, ← → move, Enter goes on.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      const tag = t?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t?.isContentEditable) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(step + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(step - 1);
      } else if (!reviewing && /^[1-9]$/.test(e.key)) {
        const option = Number(e.key) - 1;
        if (option < questions[step].options.length) {
          e.preventDefault();
          onAnswer(step, option);
        }
      } else if (e.key === "Enter" && tag !== "BUTTON" && tag !== "A") {
        if (!reviewing) {
          e.preventDefault();
          go(step + 1);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, reviewing, questions]);

  const q = reviewing ? null : questions[step];
  const picked = reviewing ? null : answers[step];

  return (
    <div ref={rootRef} className="scroll-mt-28">
      <div className="flex items-center justify-between gap-3">
        <div className="eyebrow">{eyebrow}</div>
        <button
          type="button"
          onClick={onExit}
          className="btn btn-ghost btn-sm -me-3 shrink-0 !px-3 !py-2.5"
        >
          {exitLabel}
        </button>
      </div>
      {note && <p className="text-sm leading-relaxed text-ink-600">{note}</p>}

      {/* Where am I, and what is still open? */}
      <nav aria-label="Questions" className="mt-4">
        <ol
          ref={railRef}
          className="-mx-1 flex items-center gap-0.5 overflow-x-auto px-1 py-1 scrollbar-none"
        >
          {questions.map((_, i) => {
            const isCurrent = step === i;
            const isAnswered = answers[i] !== null;
            return (
              <li key={i} className="shrink-0">
                <button
                  type="button"
                  data-step={i}
                  onClick={() => go(i)}
                  aria-current={isCurrent ? "step" : undefined}
                  aria-label={`Question ${i + 1}${isAnswered ? ", answered" : ", not answered"}`}
                  className="grid h-10 w-9 place-items-center focus-visible:outline-none"
                >
                  <span
                    className={[
                      "tabular grid h-8 w-8 place-items-center rounded-full border text-xs transition-colors",
                      isCurrent
                        ? "border-ink-900 bg-ink-900 font-medium text-ink-50"
                        : isAnswered
                          ? "border-flame-300 bg-flame-50 text-flame-700"
                          : "border-ink-200 bg-card text-ink-500 hover:border-ink-400",
                    ].join(" ")}
                  >
                    {i + 1}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="shrink-0 ps-1">
            <button
              type="button"
              data-step={total}
              onClick={() => go(total)}
              aria-current={reviewing ? "step" : undefined}
              className={[
                "h-8 whitespace-nowrap rounded-full border px-3 text-xs transition-colors",
                reviewing
                  ? "border-ink-900 bg-ink-900 font-medium text-ink-50"
                  : "border-ink-200 bg-card text-ink-600 hover:border-ink-400",
              ].join(" ")}
            >
              Review
            </button>
          </li>
        </ol>
        <div
          className="mt-2 h-1 overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-label="Questions answered"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={answered}
        >
          <div
            className="h-full rounded-full bg-flame-500 transition-[width] duration-500 ease-out"
            style={{ width: `${(answered / total) * 100}%` }}
          />
        </div>
      </nav>

      {q ? (
        <div className="card mt-5 p-5 md:mt-6 md:p-8">
          <div className="flex items-baseline justify-between gap-3 text-[11px] font-medium uppercase tracking-[0.18em]">
            <span className="text-flame-700">
              Question {step + 1} of {total}
            </span>
            {q.tag && <span className="text-ink-500">{q.tag}</span>}
          </div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            id={`quiz-q-${step}`}
            className="mt-3 text-balance font-serif text-[1.35rem] leading-snug text-ink-900 outline-none md:text-[1.75rem]"
          >
            {q.q}
          </h2>
          <div
            role="radiogroup"
            aria-labelledby={`quiz-q-${step}`}
            className="mt-5 space-y-2.5 md:mt-6"
          >
            {q.options.map((opt, oi) => {
              const isPicked = picked === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  onClick={() => onAnswer(step, oi)}
                  className={[
                    "flex min-h-[3.25rem] w-full items-center gap-3.5 rounded-2xl border px-4 py-3 text-left text-[15px] leading-snug transition-colors",
                    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/20",
                    isPicked
                      ? "border-flame-500 bg-flame-50 text-ink-900"
                      : "border-ink-200 bg-card text-ink-800 hover:border-ink-400",
                  ].join(" ")}
                >
                  <span
                    aria-hidden
                    className={[
                      "tabular grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-medium transition-colors",
                      isPicked
                        ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                        : "border-ink-300 text-ink-500",
                    ].join(" ")}
                  >
                    {oi + 1}
                  </span>
                  <span className="min-w-0 flex-1">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(step - 1)}
              disabled={step === 0}
              className="btn btn-outline"
            >
              <span aria-hidden>←</span> Back
            </button>
            <div
              className="hidden items-center gap-1.5 text-[11px] text-ink-500 md:flex"
              aria-hidden
            >
              <span className="kbd">1</span>–<span className="kbd">{q.options.length}</span> choose
              <span className="ms-2 kbd">←</span>
              <span className="kbd">→</span> move
            </div>
            <button type="button" onClick={() => go(step + 1)} className="btn btn-dark">
              {step === total - 1
                ? "Review answers"
                : picked === null || picked === undefined
                  ? "Skip for now"
                  : "Next"}{" "}
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="card mt-6 p-5 md:p-8">
          <div className="eyebrow">Before you submit</div>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 font-serif text-2xl leading-snug text-ink-900 outline-none md:text-[1.75rem]"
          >
            Look over your answers.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            {allAnswered
              ? "Change anything you like. Nothing is marked until you submit."
              : `${total - answered} still open. Answer ${total - answered === 1 ? "it" : "them"} and the submit button wakes up.`}
          </p>
          <ol className="mt-5 divide-y divide-ink-200 border-y border-ink-200">
            {questions.map((item, i) => {
              const a = answers[i];
              return (
                <li key={i} className="flex items-start gap-3 py-3.5">
                  <span className="tabular mt-0.5 w-6 shrink-0 text-sm text-ink-500">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm leading-snug text-ink-700">{item.q}</span>
                    {a !== null && a !== undefined ? (
                      <span className="mt-1 block font-medium leading-snug text-ink-900">
                        {item.options[a]}
                      </span>
                    ) : (
                      <span className="mt-1 block text-sm font-medium text-flame-700">
                        Not answered yet
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    className="btn btn-ghost btn-sm shrink-0 !px-3 !py-2.5"
                    aria-label={`${a === null ? "Answer" : "Change"} question ${i + 1}`}
                  >
                    {a === null ? "Answer" : "Change"}
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => go(total - 1)} className="btn btn-outline">
              <span aria-hidden>←</span> Back
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={!allAnswered}
              className="btn btn-primary"
            >
              {submitLabel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * QuizReview — after submitting: every question, what was chosen, what was
 * right, and why. Marks use a shape and a word, never colour alone.
 */
export function QuizReview({
  questions,
  answers,
}: {
  questions: ReviewItem[];
  answers: (number | null)[];
}) {
  const [onlyMissed, setOnlyMissed] = useState(false);
  const missed = questions.filter((q, i) => answers[i] !== q.correctIndex).length;

  return (
    <div>
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-xl text-ink-900">The answers, and why</h3>
        {missed > 0 && (
          <div role="group" aria-label="Which questions to show" className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setOnlyMissed(false)}
              aria-pressed={!onlyMissed}
              className={`chip min-h-[2.5rem] !px-3.5 ${!onlyMissed ? "chip-active" : ""}`}
            >
              All {questions.length}
            </button>
            <button
              type="button"
              onClick={() => setOnlyMissed(true)}
              aria-pressed={onlyMissed}
              className={`chip min-h-[2.5rem] !px-3.5 ${onlyMissed ? "chip-active" : ""}`}
            >
              To revisit · {missed}
            </button>
          </div>
        )}
      </div>
      <ol className="mt-4 space-y-3">
        {questions.map((q, i) => {
          const picked = answers[i];
          const correct = picked === q.correctIndex;
          if (onlyMissed && correct) return null;
          return (
            <li
              key={i}
              className={[
                "rounded-2xl border p-4 md:p-5",
                correct ? "border-ink-200 bg-card" : "border-flame-300 bg-flame-50/60",
              ].join(" ")}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className={[
                    "mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-medium",
                    correct ? "bg-ink-900 text-ink-50" : "border border-flame-500 text-flame-700",
                  ].join(" ")}
                >
                  {correct ? "✓" : "↺"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">
                    Question {i + 1}
                    {q.tag ? ` · ${q.tag}` : ""} · {correct ? "Correct" : "Revisit"}
                  </div>
                  <p className="mt-1 font-serif text-lg leading-snug text-ink-900">{q.q}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-700">
                    <span className="font-medium text-ink-900">Your answer:</span>{" "}
                    {picked !== null && picked !== undefined ? q.options[picked] : "—"}
                  </p>
                  {!correct && (
                    <p className="mt-1 text-sm leading-relaxed text-ink-700">
                      <span className="font-medium text-ink-900">Correct answer:</span>{" "}
                      {q.options[q.correctIndex]}
                    </p>
                  )}
                  <p className="mt-2 text-sm italic leading-relaxed text-ink-600">{q.why}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
