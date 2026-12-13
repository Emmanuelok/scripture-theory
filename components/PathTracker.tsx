"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { STAGES, type Stage } from "@/data/path";
import { useProfile, type PathProgress, type PathStageNum, type PathEvent } from "@/lib/profile";
import { toast } from "@/lib/shell";
import { Glyph } from "@/components/ui/Glyph";
import { EmptyState } from "@/components/ui/kit";
import { Tick } from "@/components/grow/Steps";
import IntroRequestModal from "@/components/IntroRequestModal";

/* ──────────────────────────────────────────────────────────────────
   PathTracker — the believer can actually walk the twelve stages.
   - Mark stage complete / uncomplete
   - Pastor-confirmed flag on stages 3 and 7
   - "Request a pastor introduction" on the body stages
   - Free-text note per stage
   - Append-only event log
────────────────────────────────────────────────────────────────── */

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

type Filter = "all" | "todo" | "done" | "body";

const EVENT_LABEL: Record<PathEvent["type"], string> = {
  completed: "Marked complete",
  uncompleted: "Unmarked",
  pastor_confirmed: "Pastor confirmed",
  pastor_request: "Asked for a pastor introduction",
};

function fmtDate(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function PathTracker() {
  const { profile, update, mounted } = useProfile();
  const path: PathProgress = profile.path ?? {};
  // `undefined` = the reader has not chosen yet, so the current stage is open.
  const [openChoice, setOpenStage] = useState<PathStageNum | null | undefined>(undefined);
  const [introStage, setIntroStage] = useState<PathStageNum | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const railRef = useRef<HTMLOListElement>(null);

  const completed = useMemo(() => new Set(path.completed ?? []), [path.completed]);
  const pastorConfirmed = useMemo(
    () => new Set(path.pastorConfirmed ?? []),
    [path.pastorConfirmed],
  );

  // Current stage = lowest stage not completed; if all done, 12
  const current: PathStageNum = useMemo(() => {
    for (const s of STAGES) if (!completed.has(s.stage)) return s.stage;
    return STAGES[STAGES.length - 1].stage;
  }, [completed]);

  const pctComplete = Math.round((completed.size / STAGES.length) * 100);

  function logEvent(ev: Omit<PathEvent, "id" | "at">) {
    const events = [...(path.events ?? []), { id: newId(), at: new Date().toISOString(), ...ev }];
    return events;
  }

  function setStageComplete(stage: PathStageNum, value: boolean) {
    const nextCompleted = value
      ? Array.from(new Set([...(path.completed ?? []), stage]))
      : (path.completed ?? []).filter((s) => s !== stage);
    const nextCompletedAt = { ...(path.completedAt ?? {}) };
    if (value) nextCompletedAt[stage] = new Date().toISOString();
    else delete nextCompletedAt[stage];
    update({
      path: {
        ...path,
        completed: nextCompleted,
        completedAt: nextCompletedAt,
        events: logEvent({ type: value ? "completed" : "uncompleted", stage }),
      },
    });
    toast(value ? `Stage ${stage} marked complete` : `Stage ${stage} unmarked`);
  }

  function setPastorConfirmed(stage: PathStageNum, value: boolean) {
    const next = value
      ? Array.from(new Set([...(path.pastorConfirmed ?? []), stage]))
      : (path.pastorConfirmed ?? []).filter((s) => s !== stage);
    update({
      path: {
        ...path,
        pastorConfirmed: next,
        events: value ? logEvent({ type: "pastor_confirmed", stage }) : path.events,
      },
    });
  }

  function recordPastorRequest(stage: PathStageNum) {
    update({
      path: {
        ...path,
        events: logEvent({ type: "pastor_request", stage }),
      },
    });
  }

  function saveNote(stage: PathStageNum, body: string) {
    const next = { ...(path.notes ?? {}) };
    if (body.trim()) next[stage] = body.trim();
    else delete next[stage];
    update({ path: { ...path, notes: next } });
  }

  const allDone = completed.size === STAGES.length;
  const openStage: PathStageNum | null =
    openChoice === undefined ? (mounted && !allDone ? current : null) : openChoice;

  // Keep the reader's stage in view inside the trail without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !mounted) return;
    const el = rail.querySelector<HTMLElement>(`[data-stage="${current}"]`);
    if (el) rail.scrollLeft = el.offsetLeft - rail.clientWidth / 2 + el.clientWidth / 2;
  }, [mounted, current]);

  function goToStage(stage: PathStageNum) {
    setFilter("all");
    setOpenStage(stage);
    // Wait a frame so a stage hidden by the filter exists before we scroll to it.
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`path-stage-${stage}`);
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    });
  }

  if (!mounted) {
    return (
      <div aria-busy="true" aria-label="Loading your walk">
        <div className="skeleton h-56 w-full rounded-[2rem]" />
        <div className="skeleton mt-6 h-24 w-full rounded-3xl" />
        <div className="skeleton mt-3 h-24 w-full rounded-3xl" />
      </div>
    );
  }

  const currentStage = allDone ? undefined : STAGES.find((s) => s.stage === current);
  const shown = STAGES.filter((s) =>
    filter === "all"
      ? true
      : filter === "done"
        ? completed.has(s.stage)
        : filter === "todo"
          ? !completed.has(s.stage)
          : s.kind === "body",
  );
  const counts: Record<Filter, number> = {
    all: STAGES.length,
    todo: STAGES.length - completed.size,
    done: completed.size,
    body: STAGES.filter((s) => s.kind === "body").length,
  };
  const events = [...(path.events ?? [])].reverse().slice(0, 12);

  return (
    <div>
      {/* Where you are + the whole trail at a glance */}
      <section
        aria-label="Where you are on The Path"
        className="surface-night relative overflow-hidden rounded-[2rem] border"
      >
        <span aria-hidden className="night-wash" />
        <div className="relative grid items-end gap-5 p-6 md:grid-cols-[1fr_auto] md:p-9">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Where you are now
            </div>
            <h2 className="mt-2 font-serif text-3xl leading-tight text-white md:text-4xl">
              {currentStage
                ? `Stage ${currentStage.stage} · ${currentStage.name}`
                : "All twelve stages walked"}
            </h2>
            {currentStage ? (
              <p className="mt-3 max-w-xl leading-relaxed text-white/70">
                <strong className="font-medium text-white">Next:</strong> {currentStage.nextStep}
              </p>
            ) : (
              <p className="mt-3 max-w-xl leading-relaxed text-white/70">
                Every stage is marked, but The Path does not end here. It turns outward, toward
                the next person.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2.5">
            {currentStage?.href && (
              <Link href={currentStage.href} className="btn btn-primary whitespace-nowrap">
                Take the next step <span aria-hidden>→</span>
              </Link>
            )}
            {currentStage && (
              <button
                type="button"
                onClick={() => goToStage(currentStage.stage)}
                className="btn btn-night whitespace-nowrap"
              >
                Open this stage
              </button>
            )}
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <ol
            ref={railRef}
            aria-label="The twelve stages"
            className="flex gap-1 overflow-x-auto px-4 py-5 scrollbar-none md:px-7 lg:justify-between"
          >
            {STAGES.map((s, i) => {
              const done = completed.has(s.stage);
              const here = !done && s.stage === current;
              return (
                <li key={s.stage} className="relative shrink-0 lg:flex-1">
                  {i > 0 && (
                    <span
                      aria-hidden
                      className={`absolute end-1/2 top-[1.35rem] h-px w-full ${
                        done || here ? "bg-[rgb(var(--fl-500))]" : "bg-white/15"
                      }`}
                    />
                  )}
                  <button
                    type="button"
                    data-stage={s.stage}
                    onClick={() => goToStage(s.stage)}
                    aria-current={here ? "step" : undefined}
                    aria-label={`Stage ${s.stage}: ${s.name}, ${
                      done ? "walked" : here ? "you are here" : "ahead"
                    }${s.kind === "body" ? ", with the local church" : ""}`}
                    className="group relative flex w-[4.75rem] flex-col items-center gap-2 rounded-xl py-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/40 lg:w-full"
                  >
                    <span
                      className={[
                        "tabular relative grid h-11 w-11 place-items-center rounded-full border font-serif text-base transition-colors",
                        done
                          ? "border-[rgb(var(--fl-500))] bg-[rgb(var(--fl-600))] text-white"
                          : here
                            ? "border-[rgb(var(--gold-bright))] bg-[rgb(var(--night))] text-white ring-4 ring-white/15"
                            : "border-white/20 bg-[rgb(var(--night))] text-white/60 group-hover:border-white/50 group-hover:text-white",
                      ].join(" ")}
                    >
                      {done ? <Tick size={16} /> : s.stage}
                      {s.kind === "body" && (
                        <span
                          aria-hidden
                          className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[rgb(var(--night))] bg-[rgb(var(--gold-bright))]"
                        />
                      )}
                    </span>
                    <span
                      className={`line-clamp-2 text-center text-[11px] leading-tight ${
                        here ? "font-medium text-white" : "text-white/60"
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-1 px-6 pb-5 text-xs text-white/60 md:px-9">
            <span className="tabular">
              {completed.size} of {STAGES.length} stages walked
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-2 w-2 rounded-full bg-[rgb(var(--gold-bright))]" />
              Walked with the local church
            </span>
          </div>
        </div>
      </section>

      {/* The stages */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Show stages"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0"
        >
          {(
            [
              ["all", "All stages"],
              ["todo", "Still ahead"],
              ["done", "Walked"],
              ["body", "With the church"],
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
              <span className={`tabular ${filter === id ? "" : "text-ink-500"}`}>{counts[id]}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            glyph="path"
            title={filter === "done" ? "No stage marked yet" : "Nothing left in this view"}
            action={
              <button type="button" onClick={() => setFilter("all")} className="btn btn-outline">
                Show all twelve
              </button>
            }
          >
            {filter === "done"
              ? "When a stage has really happened, open it and mark it. There is no hurry."
              : "Every stage here is already marked."}
          </EmptyState>
        </div>
      ) : (
        <ol className="mt-5 space-y-3">
          {shown.map((s) => {
            const isComplete = completed.has(s.stage);
            const isCurrent = !isComplete && !allDone && s.stage === current;
            const isPastorConfirmed = pastorConfirmed.has(s.stage);
            const isOpen = openStage === s.stage;
            const completedAt = path.completedAt?.[s.stage];
            const note = path.notes?.[s.stage] ?? "";
            return (
              <li key={s.stage} id={`path-stage-${s.stage}`} className="scroll-mt-28">
                <article
                  className={[
                    "card overflow-hidden transition-colors",
                    isCurrent ? "!border-flame-500 shadow-lift" : "",
                    isComplete ? "!border-flame-500/40" : "",
                  ].join(" ")}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenStage(isOpen ? null : s.stage)}
                      aria-expanded={isOpen}
                      aria-controls={`path-stage-panel-${s.stage}`}
                      className="flex w-full items-center gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-flame-500/25 md:p-5"
                    >
                      <span
                        className={[
                          "tabular grid h-12 w-12 shrink-0 place-items-center rounded-2xl border font-serif text-lg md:h-14 md:w-14 md:text-xl",
                          isComplete
                            ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                            : isCurrent
                              ? "border-flame-500 bg-flame-50 text-flame-700"
                              : "border-ink-200 bg-card-subtle text-ink-600",
                        ].join(" ")}
                      >
                        {isComplete ? <Tick size={18} /> : String(s.stage).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-serif text-xl leading-tight text-ink-900 md:text-2xl">
                            <span className="sr-only">Stage {s.stage}: </span>
                            {s.name}
                          </span>
                          {isCurrent && (
                            <span className="chip chip-flame !px-2 !py-0.5 text-[10px] uppercase tracking-wider">
                              You are here
                            </span>
                          )}
                          {isComplete && (
                            <span className="chip !px-2 !py-0.5 text-[10px] uppercase tracking-wider">
                              Walked{completedAt ? ` · ${fmtDate(completedAt)}` : ""}
                            </span>
                          )}
                          {isPastorConfirmed && (
                            <span className="chip chip-flame !px-2 !py-0.5 text-[10px] uppercase tracking-wider">
                              Pastor confirmed
                            </span>
                          )}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-ink-600">
                          {s.focus}
                        </span>
                      </span>
                      <Glyph
                        id={s.glyph}
                        size={32}
                        className={`hidden shrink-0 sm:block ${
                          isComplete || isCurrent ? "text-flame-700/50" : "text-ink-300"
                        }`}
                      />
                      <span
                        aria-hidden
                        className={`shrink-0 text-ink-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      >
                        ▾
                      </span>
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={`path-stage-panel-${s.stage}`}
                      className="space-y-5 border-t border-ink-200/70 p-4 md:p-6"
                    >
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <div className="eyebrow">Scripture</div>
                          <p className="mt-1 text-ink-800">{s.scripture}</p>
                        </div>
                        <div>
                          <div className="eyebrow">
                            {s.kind === "body"
                              ? "Walked with the local church"
                              : "Walked personally"}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-ink-600">
                            {s.kind === "body"
                              ? "This stage cannot be completed alone or online."
                              : "This stage can begin wherever you are."}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-ink-200 bg-card-subtle p-4">
                        <div className="eyebrow">Observable sign</div>
                        <p className="mt-1 font-serif text-lg italic leading-relaxed text-ink-800">
                          &ldquo;{s.observable}&rdquo;
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setStageComplete(s.stage, !isComplete)}
                          aria-pressed={isComplete}
                          className={`btn ${isComplete ? "btn-outline" : "btn-primary"}`}
                        >
                          {isComplete ? (
                            "Unmark"
                          ) : (
                            <>
                              <Tick /> Mark complete
                            </>
                          )}
                        </button>
                        {s.href && (
                          <Link href={s.href} className="btn btn-outline">
                            {s.nextStep.length > 28 ? "Take the next step" : s.nextStep}{" "}
                            <span aria-hidden>→</span>
                          </Link>
                        )}
                      </div>
                      {s.href && s.nextStep.length > 28 && (
                        <p className="-mt-2 text-sm leading-relaxed text-ink-600">
                          <span className="font-medium text-ink-800">Next step:</span> {s.nextStep}
                        </p>
                      )}

                      {s.pastorConfirmable && (
                        <div className="rounded-2xl border border-flame-500/30 bg-flame-50/50 p-4">
                          <div className="eyebrow">Pastor confirmation</div>
                          <p className="mt-1.5 text-sm leading-relaxed text-ink-700">
                            This stage cannot be completed alone. It must happen with a faithful
                            local body, and a pastor&apos;s hand is what makes it real.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => setPastorConfirmed(s.stage, !isPastorConfirmed)}
                              aria-pressed={isPastorConfirmed}
                              className={`btn btn-sm ${isPastorConfirmed ? "btn-outline" : "btn-dark"}`}
                            >
                              {isPastorConfirmed
                                ? "Pastor-confirmed (remove)"
                                : "My pastor has confirmed this"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                recordPastorRequest(s.stage);
                                setIntroStage(s.stage);
                              }}
                              className="btn btn-outline btn-sm"
                            >
                              I need a pastor introduction
                            </button>
                          </div>
                        </div>
                      )}

                      <StageNote
                        key={s.stage}
                        stage={s}
                        saved={note}
                        onSave={(body) => saveNote(s.stage, body)}
                      />
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ol>
      )}

      {events.length > 0 && (
        <details className="card group mt-6 overflow-hidden">
          <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center gap-3 px-5 text-sm font-medium text-ink-800 [&::-webkit-details-marker]:hidden">
            <Glyph id="clock" size={18} className="text-ink-500" />
            Your log
            <span className="tabular text-ink-500">· last {events.length}</span>
            <span
              aria-hidden
              className="ms-auto text-ink-400 transition-transform duration-200 group-open:rotate-180"
            >
              ▾
            </span>
          </summary>
          <ol className="divide-y divide-ink-200/70 border-t border-ink-200/70 text-sm">
            {events.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-baseline gap-x-3 px-5 py-2.5">
                <span className="text-ink-800">
                  {EVENT_LABEL[ev.type]} — Stage {ev.stage},{" "}
                  {STAGES.find((s) => s.stage === ev.stage)?.name}
                </span>
                <span className="ms-auto text-xs text-ink-500">{fmtDate(ev.at)}</span>
              </li>
            ))}
          </ol>
        </details>
      )}

      {/* Pastor-confirmable note */}
      <section className="card mt-6 flex items-start gap-4 p-5 md:p-6">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-flame-50 text-flame-700">
          <Glyph id="house" size={22} strokeWidth={1.6} />
        </span>
        <div>
          <h3 className="font-serif text-lg text-ink-900">A note on pastor confirmation</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-700">
            Stages 3 (Confess &amp; Baptize) and 7 (Belong) cannot honestly be marked complete on
            your own, because they take place in the gathered body. When a pastor confirms them, mark
            &quot;Pastor-confirmed&quot; so the platform knows your walk is real and
            not just self-reported. This platform sits under your local church, not over it.
          </p>
        </div>
      </section>

      {introStage !== null && (
        <IntroRequestModal
          stage={introStage}
          defaultAlias={profile.name ?? profile.secretPlace?.alias}
          onClose={() => setIntroStage(null)}
        />
      )}
    </div>
  );
}

/** One stage's private note. Saves when the reader leaves the field, as before. */
function StageNote({
  stage,
  saved,
  onSave,
}: {
  stage: Stage;
  saved: string;
  onSave: (body: string) => void;
}) {
  const [draft, setDraft] = useState(saved);
  const [justSaved, setJustSaved] = useState(false);
  const id = `path-note-${stage.stage}`;
  return (
    <div>
      <label htmlFor={id} className="eyebrow">
        My note
      </label>
      <textarea
        id={id}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setJustSaved(false);
        }}
        onBlur={() => {
          if (draft.trim() === saved.trim()) return;
          onSave(draft);
          setJustSaved(true);
        }}
        rows={3}
        placeholder="What is the Spirit doing here? What did your pastor say?"
        className="input mt-1.5 leading-relaxed"
      />
      <p className="mt-1.5 text-xs text-ink-500" aria-live="polite">
        {justSaved ? "Saved. " : ""}Kept on this device, and in your account too if you turn on sync.
        Saved when you leave the field.
      </p>
    </div>
  );
}
