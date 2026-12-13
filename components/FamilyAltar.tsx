"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/lib/profile";
import { useToday } from "@/lib/useToday";
import {
  altarWeekdays,
  altarPattern,
  ageInfo,
  entryForDate,
  type AgeGroup,
} from "@/data/family-altar";
import { toast } from "@/lib/shell";
import { scrollToPractice, usePracticeBegin } from "@/components/practice/PracticeBegin";
import { ScriptureQuote, SelectCard } from "@/components/practice/parts";

const ALTAR = "family-altar-today";

function ymd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(base: Date, n: number) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

function startOfWeek(d: Date) {
  // Week starts Sunday — matches Date.getDay() === 0
  return addDays(d, -d.getDay());
}

function longDate(d: Date) {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export default function FamilyAltarView() {
  const { profile, update, mounted } = useProfile();
  const log = profile.familyAltar ?? [];

  const [ageGroup, setAgeGroup] = useState<AgeGroup>("kids");
  const today = useToday();
  const [viewDate, setViewDate] = useState<Date>(() => new Date());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("st-family-age");
    if (saved && saved in ageInfo) setAgeGroup(saved as AgeGroup);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("st-family-age", ageGroup);
  }, [ageGroup]);

  const week = useMemo(() => {
    const start = startOfWeek(today);
    return Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      const slot = altarWeekdays[date.getDay()];
      const { entry } = entryForDate(date, slot);
      return { date, slot, entry };
    });
  }, [today]);

  const slot = altarWeekdays[viewDate.getDay()];
  const { entry, index: cycleIndex } = entryForDate(viewDate, slot);
  const ageMeta = ageInfo[ageGroup];
  const content = entry.byAge[ageGroup];

  const viewKey = ymd(viewDate);
  const isToday = ymd(today) === viewKey;
  const doneToday = log.find(
    (l) => l.date === viewKey && l.dayId === slot.id && l.ageGroup === ageGroup
  );

  // "Begin" in the page header: today's gathering.
  usePracticeBegin(() => {
    setViewDate(new Date());
    scrollToPractice(ALTAR);
  });

  if (!mounted) return <div className="skeleton h-64 !rounded-3xl" aria-busy="true" />;

  return (
    <div className="space-y-8">
      <section className="card p-6 md:p-8">
        <div className="eyebrow">Your household</div>
        <h2 className="mt-1 font-serif text-3xl text-ink-900">Who is gathered today?</h2>
        <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {(Object.entries(ageInfo) as [AgeGroup, typeof ageInfo.kids][]).map(([id, info]) => (
            <SelectCard
              key={id}
              selected={ageGroup === id}
              onClick={() => setAgeGroup(id)}
              title={info.label}
              sub={
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
                  {info.range}
                </span>
              }
            />
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-500">{ageMeta.note}</p>
      </section>

      <section
        id={ALTAR}
        tabIndex={-1}
        className="surface-night relative scroll-mt-24 overflow-hidden rounded-[2rem] border p-6 shadow-lift outline-none md:p-9"
      >
        <span aria-hidden className="night-wash" />
        <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
            {isToday ? "Today" : longDate(viewDate)} · {slot.pillar} · {ageMeta.label}
          </div>
          {!isToday && (
            <button type="button" onClick={() => setViewDate(new Date())} className="btn btn-night btn-sm">
              Back to today
            </button>
          )}
        </div>
        <h2 className="mt-2 text-balance font-serif text-3xl leading-snug text-white md:text-4xl">{entry.theme}</h2>
        <p className="mt-2 text-xs italic text-white/65">{slot.pillarBlurb}</p>

        <ScriptureQuote
          className="mt-6"
          tone="night"
          text={entry.scripture.text}
          reference={entry.scripture.ref}
        />

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
            <div className="text-[10px] uppercase font-medium tracking-[0.2em] text-[rgb(var(--gold-bright))]">Sing</div>
            <div className="mt-1 font-serif text-lg text-white">{entry.song}</div>
            <p className="mt-1 text-xs leading-relaxed text-white/65">
              One verse is enough. Sing it slowly, and off-key still counts.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5">
            <div className="text-[10px] uppercase font-medium tracking-[0.2em] text-[rgb(var(--gold-bright))]">Pray</div>
            <p className="mt-1 font-serif italic leading-relaxed text-white/90">"{entry.prayer}"</p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-flame-50 p-5 text-ink-900">
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Ask together</div>
          <p className="mt-1 font-serif text-xl">{content.question}</p>
        </div>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-5">
          <div className="text-[10px] uppercase font-medium tracking-[0.2em] text-[rgb(var(--gold-bright))]">Do</div>
          <p className="mt-1 leading-relaxed text-white/90">{content.activity}</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {doneToday ? (
            <span className="btn btn-night pointer-events-none" role="status">
              Gathered {isToday ? "today" : "this day"} ✓
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                update({
                  familyAltar: [
                    { date: viewKey, dayId: slot.id, ageGroup },
                    ...(log ?? []),
                  ].slice(0, 365),
                });
                toast("Noted on this device only");
              }}
              className="btn btn-primary"
            >
              We gathered {isToday ? "today" : "on this day"} ✓
            </button>
          )}
          <a
            href="#pattern"
            className="btn btn-night"
          >
            How the altar runs ↓
          </a>
        </div>

        <p className="mt-5 text-[10px] uppercase tracking-[0.2em] text-white/50">
          Cycle week {cycleIndex + 1} of {slot.entries.length}
        </p>
        </div>
      </section>

      <section className="reveal">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-serif text-3xl text-ink-900">This week</h2>
          <span className="eyebrow">
            Sun {ymd(week[0].date).slice(5)} – Sat {ymd(week[6].date).slice(5)}
          </span>
        </div>
        <p className="text-sm text-ink-600 mt-1">
          Each day of the week has its own pillar and theme, and the content changes every week. Tap a
          day to revisit yesterday or look ahead.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
          {week.map(({ date, slot: s, entry: e }) => {
            const key = ymd(date);
            const selected = key === viewKey;
            const past = key < ymd(today);
            const future = key > ymd(today);
            const dayLogged = log.some(
              (l) => l.date === key && l.dayId === s.id && l.ageGroup === ageGroup
            );
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setViewDate(date);
                  scrollToPractice(ALTAR);
                }}
                aria-pressed={selected}
                className={`rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25 ${
                  selected
                    ? "border-flame-500 bg-flame-50 shadow-soft"
                    : "border-ink-200 bg-card hover:border-flame-500/60 hover:shadow-soft"
                } ${future ? "opacity-75" : ""}`}
              >
                <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700 flex items-center justify-between">
                  <span>{s.weekday.slice(0, 3)} · {s.pillar}</span>
                  {dayLogged && <span className="text-ink-500">✓</span>}
                </div>
                <div className="font-serif text-ink-900 mt-1 leading-snug line-clamp-2">
                  {e.theme}
                </div>
                <div className="text-xs text-ink-500 mt-1">{e.scripture.ref}</div>
                {past && !dayLogged && (
                  <div className="text-[10px] uppercase tracking-widest text-ink-400 mt-2">
                    Catch up
                  </div>
                )}
                {future && (
                  <div className="text-[10px] uppercase tracking-widest text-ink-400 mt-2">
                    Coming
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section id="pattern" className="reveal scroll-mt-24">
        <h2 className="font-serif text-3xl text-ink-900">The pattern in seven simple steps</h2>
        <p className="text-sm text-ink-600 mt-1">
          It takes ten minutes and follows the same shape every time, so children learn what to expect
          and adults learn that worship is humble and doable.
        </p>
        <ol className="mt-4 space-y-3">
          {altarPattern.map((p, i) => (
            <li key={p.step} className="card flex gap-4 !rounded-2xl p-5">
              <div aria-hidden className="tabular w-9 shrink-0 text-center font-serif text-3xl leading-none text-flame-700">
                {i + 1}
              </div>
              <div>
                <h3 className="font-serif text-lg text-ink-900">{p.step}</h3>
                <p className="text-sm text-ink-700 mt-1 leading-relaxed">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {log.length > 0 && (
        <section className="reveal">
          <h2 className="font-serif text-3xl text-ink-900">Our gatherings</h2>
          <p className="text-sm text-ink-500 mt-1">
            A record of the times this household met around the Word. The meeting itself is the
            reward, so there&apos;s no streak to keep.
          </p>
          <p className="mt-3 text-ink-700">
            <strong className="text-ink-900">{log.length}</strong> gatherings recorded.
          </p>
        </section>
      )}
    </div>
  );
}
