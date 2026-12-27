"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { firstThirtyDays, type FirstDay } from "@/data/new-believer";
import { Pane } from "@/components/ui/Glass";
import { hang } from "@/lib/pictures";

const DAY_GLASS = Object.fromEntries(hang(firstThirtyDays).map((name, i) => [firstThirtyDays[i].day, name]));
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";
import { toast } from "@/lib/shell";
import { EmptyState } from "@/components/ui/kit";
import { Tick } from "@/components/grow/Steps";

const PROGRESS_BASE = "scripture-theory-firstdays";
const PROGRESS_KEY = () => slotKey(PROGRESS_BASE);

type Saved = { completed: number[]; startedOn: string | null };

function load(): Saved {
  if (typeof window === "undefined") return { completed: [], startedOn: null };
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY());
    if (!raw) return { completed: [], startedOn: null };
    const p = JSON.parse(raw);
    return {
      completed: Array.isArray(p.completed) ? p.completed : [],
      startedOn: typeof p.startedOn === "string" ? p.startedOn : null,
    };
  } catch {
    return { completed: [], startedOn: null };
  }
}

function save(s: Saved) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_KEY(), JSON.stringify(s));
  } catch {
    // Private mode or a full disk: the page still works for this visit.
  }
}

const MOVEMENTS: FirstDay["movement"][] = ["Foundations", "Walk", "Body", "Witness"];

function passageHref(d: FirstDay) {
  return d.verse ? `/verse/${d.bookId}/${d.chapter}/${d.verse}` : `/bible/${d.bookId}/${d.chapter}`;
}

function journalHref(d: FirstDay) {
  return `/secret-place?prompt=${encodeURIComponent(d.step)}&title=${encodeURIComponent(
    `Day ${d.day} — ${d.title}`,
  )}`;
}

export default function NewBelieverPath() {
  const [state, setState] = useState<Saved>({ completed: [], startedOn: null });
  const [mounted, setMounted] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [movement, setMovement] = useState<FirstDay["movement"] | "all">("all");
  const [hideDone, setHideDone] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setState(load());
    setMounted(true);
    if (typeof window === "undefined") return;
    const onSlot = () => setState(load());
    window.addEventListener(SLOT_CHANGE_EVENT, onSlot);
    return () => window.removeEventListener(SLOT_CHANGE_EVENT, onSlot);
  }, []);

  function toggle(day: number) {
    const wasDone = state.completed.includes(day);
    setState((prev) => {
      const completed = prev.completed.includes(day)
        ? prev.completed.filter((d) => d !== day)
        : [...prev.completed, day];
      const startedOn = prev.startedOn ?? new Date().toISOString();
      const next = { completed, startedOn };
      save(next);
      return next;
    });
    toast(wasDone ? `Day ${day} marked not done` : `Day ${day} done`);
  }

  function startOver() {
    const next = { completed: [], startedOn: new Date().toISOString() };
    save(next);
    setState(next);
    setConfirmReset(false);
    toast("Progress reset");
  }

  const total = firstThirtyDays.length;
  const completedCount = mounted
    ? firstThirtyDays.filter((d) => state.completed.includes(d.day)).length
    : 0;
  const pct = Math.round((completedCount / total) * 100);
  // "Today" is simply the first day not yet marked — no calendar, no catching up.
  const today = mounted ? firstThirtyDays.find((d) => !state.completed.includes(d.day)) : undefined;
  const finished = mounted && !today;

  const shown = firstThirtyDays.filter(
    (d) =>
      (movement === "all" || d.movement === movement) &&
      !(hideDone && mounted && state.completed.includes(d.day)),
  );

  return (
    <div>
      {/* ── The one thing to do now ── */}
      <section
        id="today"
        aria-label="Today's step"
        className="surface-night relative scroll-mt-24 overflow-hidden border p-6 md:p-10"
      >
        <div className="relative">
          {!mounted ? (
            <div aria-busy="true" aria-label="Loading your place">
              <div className="h-3 w-40 rounded-full bg-white/10" />
              <div className="mt-4 h-9 w-3/4 rounded-xl bg-white/10" />
              <div className="mt-6 h-24 rounded-2xl bg-white/5" />
            </div>
          ) : finished ? (
            <>
              <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">
                All {total} days walked
              </div>
              <h2 className="mt-3 font-serif text-3xl leading-tight text-white md:text-4xl">
                You kept walking, so keep going
              </h2>
              <p className="mt-4 max-w-2xl leading-relaxed text-white/70">
                The first month is behind you. Next comes a longer, deeper walk, and a local church
                to walk it with.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/course" className="btn btn-primary">
                  Begin Foundations of the Faith <span aria-hidden>→</span>
                </Link>
                <Link href="/connect" className="btn btn-night">
                  Find a local church
                </Link>
              </div>
            </>
          ) : today ? (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[rgb(var(--gold-bright))]">
                <span>
                  {completedCount === 0 ? "Start here" : "Your next step"} · Day {today.day} of{" "}
                  {total}
                </span>
                <span className="text-white/50">{today.movement}</span>
              </div>
              <h2 className="mt-3 text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
                {today.title}
              </h2>
              <p className="mt-1 text-sm text-white/70">{today.reference}</p>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">{today.why}</p>
              <div className="mt-6 max-w-2xl rounded-2xl border border-white/10 bg-white/[0.06] p-4 md:p-5">
                <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">
                  Today&apos;s step
                </div>
                <p className="mt-1.5 leading-relaxed text-white">{today.step}</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href={passageHref(today)} className="btn btn-primary">
                  Open {today.reference} <span aria-hidden>→</span>
                </Link>
                <button type="button" onClick={() => toggle(today.day)} className="btn btn-night">
                  <Tick /> Mark done
                </button>
                <Link href={journalHref(today)} className="btn btn-night">
                  Journal this
                </Link>
              </div>
            </>
          ) : null}

          {mounted && (
            <div className="mt-8 border-t border-white/10 pt-5">
              <div
                className="h-1.5 overflow-hidden bg-white/10"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={completedCount}
                aria-label={`${completedCount} of ${total} days walked`}
              >
                <div
                  className="h-full rounded-full bg-[rgb(var(--fl-500))] transition-[width] duration-700 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-white/60">
                <span className="tabular">
                  {completedCount} of {total} days
                  {state.startedOn &&
                    ` · started ${new Date(state.startedOn).toLocaleDateString(undefined, {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}`}
                </span>
                <span>Saved on this device only</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Every day, for looking ahead or back ── */}
      <section id="days" className="mt-16 scroll-mt-24 md:mt-20">
        <div className="eyebrow">Day by day</div>
        <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight text-ink-900 md:text-4xl">
          The thirty days
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-ink-600">
          Open any day to look ahead, or to return to one you want to sit with again.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <div
            role="group"
            aria-label="Show a week"
            className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0"
          >
            {(["all", ...MOVEMENTS] as const).map((m) => {
              const active = movement === m;
              const count =
                m === "all" ? total : firstThirtyDays.filter((d) => d.movement === m).length;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMovement(m)}
                  className={`chip min-h-[2.75rem] shrink-0 !px-4 !text-[13px] ${active ? "chip-active" : ""}`}
                >
                  {m === "all" ? "All days" : m}
                  <span className={`tabular ${active ? "" : "text-ink-500"}`}>{count}</span>
                </button>
              );
            })}
          </div>
          <label className="flex min-h-[2.75rem] cursor-pointer items-center gap-2 text-sm text-ink-600">
            <input
              type="checkbox"
              checked={hideDone}
              onChange={(e) => setHideDone(e.target.checked)}
              className="h-4 w-4 rounded border-ink-300 accent-[rgb(var(--fl-600))]"
            />
            Hide the days I&apos;ve done
          </label>
        </div>

        {shown.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              glyph="path"
              title="Nothing left to show here"
              action={
                <button
                  type="button"
                  onClick={() => {
                    setHideDone(false);
                    setMovement("all");
                  }}
                  className="btn btn-outline"
                >
                  Show every day
                </button>
              }
            >
              Every day in this view is already marked done.
            </EmptyState>
          </div>
        ) : (
          MOVEMENTS.filter((m) => shown.some((d) => d.movement === m)).map((m) => {
            const all = firstThirtyDays.filter((d) => d.movement === m);
            const days = shown.filter((d) => d.movement === m);
            const moveDone = all.filter((d) => state.completed.includes(d.day)).length;
            return (
              <div key={m} className="mt-8">
                <div className="mb-3 flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-xl text-ink-900">Week of {m}</h3>
                  <span className="tabular text-xs text-ink-500">
                    {mounted ? `${moveDone} of ${all.length} done` : `${all.length} days`}
                  </span>
                </div>
                <ol className="space-y-2.5">
                  {days.map((d) => {
                    const done = mounted && state.completed.includes(d.day);
                    const open = expanded === d.day;
                    const isToday = today?.day === d.day;
                    return (
                      <li
                        key={d.day}
                        className={`overflow-hidden rounded-2xl border transition-colors ${
                          done
                            ? "border-flame-500/40 bg-flame-50/40"
                            : isToday
                              ? "border-flame-500 bg-card"
                              : "border-ink-200 bg-card"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setExpanded(open ? null : d.day)}
                          aria-expanded={open}
                          aria-controls={`first-day-${d.day}`}
                          className="group flex min-h-[5rem] w-full items-stretch gap-4 pr-4 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-flame-500/25"
                        >
                          <span className="relative w-24 shrink-0 md:w-32">
                            <Pane name={DAY_GLASS[d.day]} className="absolute inset-0" />
                            <span
                              className={`tabular absolute left-0 top-0 grid h-8 min-w-[2rem] place-items-center px-1.5 text-[15px] font-semibold ${
                                done ? "bg-[rgb(var(--gold))] text-[rgb(28_23_20)]" : "bg-[rgb(13_11_10)] text-white"
                              }`}
                            >
                              {done ? <Tick /> : d.day}
                            </span>
                          </span>
                          <span className="min-w-0 flex-1 self-center py-3">
                            <span className="block font-display text-xl leading-tight text-ink-900">
                              <span className="sr-only">Day {d.day}: </span>
                              {d.title}
                              {done && <span className="sr-only"> (done)</span>}
                            </span>
                            <span className="mt-0.5 block truncate text-[15px] text-ink-600">
                              {d.reference}
                            </span>
                          </span>
                          {isToday && (
                            <span className="chip chip-flame shrink-0 self-center !px-2 !py-0.5 text-[13px]">
                              Next
                            </span>
                          )}
                          <span
                            aria-hidden
                            className={`shrink-0 self-center text-ink-500 transition-transform duration-200 ${
                              open ? "rotate-180" : ""
                            }`}
                          >
                            ▾
                          </span>
                        </button>
                        {open && (
                          <div
                            id={`first-day-${d.day}`}
                            className="space-y-3 border-t border-ink-200/70 px-4 pb-4 pt-3"
                          >
                            <p className="leading-relaxed text-ink-700">{d.why}</p>
                            <div className="rounded-xl border border-ink-200 bg-card-subtle p-3.5">
                              <div className="eyebrow">Today&apos;s step</div>
                              <p className="mt-1 leading-relaxed text-ink-800">{d.step}</p>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Link href={passageHref(d)} className="btn btn-outline btn-sm">
                                Open {d.reference} <span aria-hidden>→</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => toggle(d.day)}
                                className={`btn btn-sm ${done ? "btn-outline" : "btn-primary"}`}
                              >
                                {done ? "Mark not done" : "Mark done"}
                              </button>
                              <Link href={journalHref(d)} className="btn btn-ghost btn-sm">
                                Journal this <span aria-hidden>→</span>
                              </Link>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            );
          })
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 text-xs leading-relaxed text-ink-500">
          <p className="max-w-xl">
            Your progress is kept on this device only and is never sent to a server. Bookmark this
            page and come back to it each day. You do not need an account.
          </p>
          {completedCount > 0 &&
            (confirmReset ? (
              <span className="flex items-center gap-2" role="group" aria-label="Reset progress?">
                <span className="text-ink-700">Reset your progress through the first 30 days?</span>
                <button type="button" onClick={startOver} className="btn btn-dark btn-sm">
                  Yes, reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Keep it
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[2.75rem] underline hover:text-ink-900"
              >
                Reset progress
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
