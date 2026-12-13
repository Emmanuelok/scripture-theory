"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { readingPlans } from "@/data/readings";
import { localizedPlan, localizedDay } from "@/data/readings-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { referenceHref } from "@/lib/reference";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { toast } from "@/lib/shell";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";

type Progress = Record<string, number[]>;

const STORAGE_BASE = "scripture-theory-progress";
const LOCALE_STORAGE = "scripture-theory-locale";

function loadProgress(): Progress {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(slotKey(STORAGE_BASE));
    return raw ? (JSON.parse(raw) as Progress) : {};
  } catch {
    return {};
  }
}

function saveProgress(p: Progress) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(slotKey(STORAGE_BASE), JSON.stringify(p));
}

export default function ReadingPlanView() {
  const [activeId, setActiveId] = useState(readingPlans[0].id);
  const [progress, setProgress] = useState<Progress>({});
  const [locale, setLocale] = useState<LocaleCode>("en");
  const [mounted, setMounted] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(LOCALE_STORAGE) as LocaleCode | null;
      if (saved && locales[saved]) setLocale(saved);
      // Deep-link: /read?plan=<id> pre-selects a plan (e.g. from the
      // "where you left off" strip on /today).
      const wanted = new URLSearchParams(window.location.search).get("plan");
      if (wanted && readingPlans.some((p) => p.id === wanted)) setActiveId(wanted);
    }
    setMounted(true);
    if (typeof window === "undefined") return;
    const onSlot = () => setProgress(loadProgress());
    window.addEventListener(SLOT_CHANGE_EVENT, onSlot);
    return () => window.removeEventListener(SLOT_CHANGE_EVENT, onSlot);
  }, []);

  const plan = useMemo(
    () => readingPlans.find((p) => p.id === activeId) ?? readingPlans[0],
    [activeId]
  );
  const i18nPlan = useMemo(() => localizedPlan(locale, plan.id), [locale, plan.id]);
  const planName = i18nPlan?.name ?? plan.name;
  const planTagline = i18nPlan?.tagline ?? plan.tagline;
  const planDescription = i18nPlan?.description ?? plan.description;
  const dir = locales[locale].meta.dir;

  const done = useMemo(() => progress[plan.id] ?? [], [progress, plan.id]);
  const nextDay = useMemo(() => {
    for (const d of plan.days) if (!done.includes(d.day)) return d;
    return plan.days[plan.days.length - 1];
  }, [plan, done]);
  const nextLocalized = localizedDay(locale, plan.id, nextDay.day);
  const nextReference = nextLocalized?.reference ?? nextDay.reference;
  const nextTitle = nextLocalized?.title ?? nextDay.title;
  const nextMeditation = nextLocalized?.meditation ?? nextDay.meditation;
  const nextHref = referenceHref(nextDay.reference);

  function pick(id: string) {
    setActiveId(id);
    setUnreadOnly(false);
    // Keep the address in step so the chosen plan survives a refresh or a shared link.
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("plan", id);
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* the plan still switches */
    }
  }

  function toggle(day: number) {
    const wasDone = (progress[plan.id] ?? []).includes(day);
    setProgress((prev) => {
      const list = new Set(prev[plan.id] ?? []);
      if (list.has(day)) list.delete(day);
      else list.add(day);
      const next = { ...prev, [plan.id]: Array.from(list).sort((a, b) => a - b) };
      saveProgress(next);
      return next;
    });
    toast(wasDone ? `Day ${day} marked unread` : `Day ${day} read`);
  }

  const complete = done.length >= plan.totalDays;
  const percent = Math.round((done.length / plan.totalDays) * 100);
  const days = unreadOnly ? plan.days.filter((d) => !done.includes(d.day)) : plan.days;

  return (
    <div className="space-y-6">
      {/* Choose a plan */}
      <div
        className="mask-fade-r -mx-5 flex gap-3 overflow-x-auto px-5 pb-1 scrollbar-none md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:[mask-image:none]"
        role="group"
        aria-label="Reading plans"
      >
        {readingPlans.map((p) => {
          const local = localizedPlan(locale, p.id);
          const count = mounted ? (progress[p.id]?.length ?? 0) : 0;
          const active = p.id === activeId;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => pick(p.id)}
              aria-pressed={active}
              lang={locale}
              className={`w-[15.5rem] shrink-0 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 md:w-auto ${
                active
                  ? "border-ink-900 bg-ink-900 text-ink-50 shadow-lift"
                  : "border-ink-200 bg-card text-ink-900 hover:border-ink-400"
              }`}
            >
              <span className="block font-serif text-lg leading-tight">{local?.name ?? p.name}</span>
              <span className={`mt-1 block text-xs leading-snug ${active ? "text-ink-300" : "text-ink-500"}`}>
                {local?.tagline ?? p.tagline}
              </span>
              <span
                className={`tabular mt-3 flex items-center gap-2 text-[11px] ${active ? "text-ink-300" : "text-ink-500"}`}
              >
                <span
                  aria-hidden
                  className={`h-1 flex-1 overflow-hidden rounded-full ${active ? "bg-ink-50/20" : "bg-ink-100"}`}
                >
                  <span
                    className="block h-full rounded-full bg-flame-500 transition-[width] duration-500"
                    style={{ width: `${Math.round((count / p.totalDays) * 100)}%` }}
                  />
                </span>
                {count > 0 ? `${count} / ${p.totalDays}` : `${p.totalDays} days`}
              </span>
            </button>
          );
        })}
        <span aria-hidden className="w-2 shrink-0 md:hidden" />
      </div>

      <div className="card p-5 md:p-8" dir={dir} lang={locale}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-serif text-3xl leading-tight text-ink-900">{planName}</h2>
            <p className="mt-1 text-ink-500">{planTagline}</p>
          </div>
          <span className="tabular text-xs font-medium uppercase tracking-[0.18em] text-ink-500">
            {mounted ? `${done.length} / ${plan.totalDays} read` : `${plan.totalDays} days`}
          </span>
        </div>
        <p className="mt-4 leading-relaxed text-ink-700">{planDescription}</p>

        <div
          className="mt-5 h-2 overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={plan.totalDays}
          aria-valuenow={mounted ? done.length : 0}
          aria-label={`${planName}: ${done.length} of ${plan.totalDays} days read`}
        >
          <div
            className="h-full rounded-full bg-flame-500 transition-[width] duration-500 ease-out"
            style={{ width: `${mounted ? percent : 0}%` }}
          />
        </div>

        {mounted && complete && (
          <Link href={`/read/cert/${plan.id}`} className="btn btn-primary mt-5">
            <Glyph id="scroll" size={16} />
            Open your certificate
            <Icon id="arrow-right" size={16} />
          </Link>
        )}

        <div className="surface-night relative mt-7 overflow-hidden rounded-3xl border p-5 md:p-7">
          <span aria-hidden className="night-wash" />
          <div className="relative">
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Today&apos;s reading
            </div>
            <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-serif text-2xl leading-tight text-white md:text-3xl">
                Day {nextDay.day} —{" "}
                {nextHref ? (
                  <Link href={nextHref} className="link-underline hover:text-[rgb(var(--gold-bright))]">
                    {nextReference}
                  </Link>
                ) : (
                  nextReference
                )}
              </h3>
              <span className="text-sm text-white/70">{nextTitle}</span>
            </div>
            <p className="mt-3 max-w-2xl leading-relaxed text-white/85">{nextMeditation}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {nextHref && (
                <Link href={nextHref} className="btn btn-primary min-h-[2.75rem]">
                  Open in the Bible
                  <Icon id="arrow-right" size={16} />
                </Link>
              )}
              {mounted && (
                <button
                  type="button"
                  onClick={() => toggle(nextDay.day)}
                  aria-pressed={done.includes(nextDay.day)}
                  className="btn btn-night min-h-[2.75rem]"
                >
                  {done.includes(nextDay.day) ? (
                    "Mark unread"
                  ) : (
                    <>
                      <Icon id="check" size={16} />
                      Mark today read
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card-subtle p-4 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-500">Plan overview</div>
          <div className="flex flex-wrap items-center gap-1.5">
            {mounted && !complete && (
              <a href={`#day-${nextDay.day}`} className="chip h-10 !px-3.5 !text-[13px]">
                Jump to day {nextDay.day}
              </a>
            )}
            {mounted && done.length > 0 && !complete && (
              <button
                type="button"
                aria-pressed={unreadOnly}
                onClick={() => setUnreadOnly((v) => !v)}
                className={`chip h-10 !px-3.5 !text-[13px] ${unreadOnly ? "chip-active" : ""}`}
              >
                Unread only
              </button>
            )}
          </div>
        </div>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((d) => {
            const isDone = done.includes(d.day);
            const isNext = mounted && !complete && d.day === nextDay.day;
            const local = localizedDay(locale, plan.id, d.day);
            const ref = local?.reference ?? d.reference;
            const title = local?.title ?? d.title;
            const href = referenceHref(d.reference);
            const text = (
              <>
                <span className="flex items-baseline justify-between gap-2">
                  <span className="whitespace-nowrap font-medium text-ink-900">Day {d.day}</span>
                  <span className="truncate text-xs text-ink-500">{ref}</span>
                </span>
                <span className="mt-0.5 block text-xs text-ink-500">{title}</span>
              </>
            );
            return (
              <li
                key={d.day}
                id={`day-${d.day}`}
                className={`flex scroll-mt-28 items-stretch rounded-2xl border transition-colors ${
                  isDone ? "border-flame-200 bg-flame-50" : "border-ink-200 bg-card"
                } ${isNext ? "!border-flame-500 ring-2 ring-flame-500/20" : ""}`}
                lang={locale}
                dir={dir}
              >
                <button
                  type="button"
                  onClick={() => mounted && toggle(d.day)}
                  aria-pressed={isDone}
                  aria-label={`Day ${d.day}, ${ref} — ${isDone ? "read; mark unread" : "mark as read"}`}
                  className="grid w-12 shrink-0 place-items-center rounded-l-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
                >
                  <span
                    className={`grid h-6 w-6 place-items-center rounded-full border transition-colors ${
                      isDone
                        ? "border-flame-600 bg-flame-600 text-[rgb(var(--on-flame))]"
                        : "border-ink-300 bg-card text-transparent"
                    }`}
                  >
                    <Icon id="check" size={13} strokeWidth={2.6} />
                  </span>
                </button>
                {href ? (
                  <Link
                    href={href}
                    className="min-w-0 flex-1 rounded-r-2xl py-2.5 pr-3.5 text-sm hover:text-flame-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
                  >
                    {text}
                  </Link>
                ) : (
                  <span className="min-w-0 flex-1 py-2.5 pr-3.5 text-sm">{text}</span>
                )}
              </li>
            );
          })}
        </ol>
        {unreadOnly && days.length === 0 && (
          <p className="py-6 text-center text-sm text-ink-600">Every day of this plan is read.</p>
        )}
        <p className="mt-4 text-xs text-ink-500">
          Progress is saved on this device. Sign-in and cross-device sync arrive in Q2 — for now,
          your rhythm with Jesus lives quietly in your own browser.
        </p>
      </div>
    </div>
  );
}
