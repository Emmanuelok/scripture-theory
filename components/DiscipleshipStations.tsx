"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProfile, type JourneyStage } from "@/lib/profile";
import { referenceHref } from "@/lib/reference";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";

// ─── Discipleship stations ─────────────────────────────────────
// Seven stations from "outside" to "reproducing", drawn as one rising road.
// Each station shows who on the reader's own record stands there now; open
// a station to read what it means and jump to those people in the list.

/** JourneyTracker listens for this to open one person's card. */
export const JOURNEY_OPEN_EVENT = "scripture-theory:journey-open";

type Station = {
  id: JourneyStage;
  label: string;
  short: string;
  ref: string;
  glyph: GlyphId;
};

export const STATIONS: Station[] = [
  {
    id: "outside",
    label: "Praying for",
    short: "They don't follow Jesus yet, so we pray for them by name.",
    ref: "1 Timothy 2:1",
    glyph: "hands",
  },
  {
    id: "conversation",
    label: "Conversation",
    short: "Honest spiritual conversation has begun.",
    ref: "Colossians 4:6",
    glyph: "message",
  },
  {
    id: "studying",
    label: "Studying together",
    short: "Opening the Word with them, over a meal or sitting side by side.",
    ref: "Acts 8:30-31",
    glyph: "open-book",
  },
  {
    id: "responded",
    label: "Said yes",
    short: "They have confessed Jesus as Lord and believed.",
    ref: "Romans 10:9",
    glyph: "cross",
  },
  {
    id: "baptized",
    label: "Baptized",
    short: "They have confessed Christ publicly in baptism, where they were buried with Him and raised.",
    ref: "Romans 6:4",
    glyph: "wave",
  },
  {
    id: "community",
    label: "In community",
    short: "They are committed to a local church, not following Jesus on their own.",
    ref: "Hebrews 10:24-25",
    glyph: "church",
  },
  {
    id: "reproducing",
    label: "Reproducing",
    short: "Now walking with someone else through the stations.",
    ref: "2 Timothy 2:2",
    glyph: "tree",
  },
];

// Desktop road: each station sits RISE px higher than the one before it.
const RISE = 16;
const NODE = 56;

export default function DiscipleshipStations() {
  const { profile, mounted } = useProfile();

  const people = useMemo(() => {
    const m = new Map<JourneyStage, { id: string; name: string }[]>();
    for (const d of profile.disciples ?? []) {
      m.set(d.stage, [...(m.get(d.stage) ?? []), { id: d.id, name: d.name }]);
    }
    return m;
  }, [profile.disciples]);

  const total = (profile.disciples ?? []).length;
  // Until the reader picks one, show the furthest station anyone has reached.
  const furthest = mounted
    ? STATIONS.reduce((best, s, i) => ((people.get(s.id)?.length ?? 0) > 0 ? i : best), 0)
    : 0;
  const [picked, setPicked] = useState<number | null>(null);
  const selected = picked ?? furthest;

  function openPerson(id: string) {
    window.dispatchEvent(new CustomEvent<string>(JOURNEY_OPEN_EVENT, { detail: id }));
  }

  function detail(i: number) {
    const s = STATIONS[i];
    const here = mounted ? (people.get(s.id) ?? []) : [];
    const href = referenceHref(s.ref);
    return (
      <>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-[rgb(var(--gold-bright))]">
            Station {i + 1} of {STATIONS.length}
          </span>
          {href ? (
            <Link href={href} className="link-underline text-xs text-white/70 hover:text-white">
              {s.ref}
            </Link>
          ) : (
            <span className="text-xs text-white/70">{s.ref}</span>
          )}
        </div>
        <p className="mt-2 font-serif text-xl leading-snug text-white md:text-2xl">{s.short}</p>
        {here.length > 0 ? (
          <div className="mt-4">
            <div className="text-xs text-white/60">
              {here.length} on your record {here.length === 1 ? "stands" : "stand"} here:
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {here.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openPerson(p.id)}
                  className="btn btn-night btn-sm"
                >
                  {p.name} <span aria-hidden>↓</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-white/60">
            {total > 0
              ? "No one on your record is at this station right now."
              : "Add a name below and it will appear at the first station."}
          </p>
        )}
      </>
    );
  }

  return (
    <figure className="surface-night relative mb-8 overflow-hidden rounded-[2rem] border">
      <span aria-hidden className="night-wash" />
      <figcaption className="relative px-5 pt-6 md:px-8 md:pt-8">
        <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
          The road
        </div>
        <h2 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
          From outside to reproducing
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
          {mounted && total > 0
            ? `${total} ${total === 1 ? "person" : "people"} on your record. Each station shows who stands there today, and you can open one to read what it means.`
            : "Open any of the seven stations to read what it means. The people you add below will appear at the station where they stand."}
        </p>
      </figcaption>

      {/* Wide screens: one rising road */}
      <div className="relative hidden px-8 pb-2 pt-8 md:block">
        <div className="relative" style={{ height: NODE + RISE * (STATIONS.length - 1) + 56 }}>
          <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <line
              x1={`${50 / STATIONS.length}%`}
              y1={RISE * (STATIONS.length - 1) + NODE / 2}
              x2={`${100 - 50 / STATIONS.length}%`}
              y2={NODE / 2}
              stroke="rgb(var(--gold))"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeDasharray="2 7"
              strokeLinecap="round"
            />
          </svg>
          <ol className="relative grid grid-cols-7" aria-label="The seven stations">
            {STATIONS.map((s, i) => {
              const count = mounted ? (people.get(s.id)?.length ?? 0) : 0;
              const isSel = selected === i;
              return (
                <li key={s.id} style={{ paddingTop: RISE * (STATIONS.length - 1 - i) }}>
                  <button
                    type="button"
                    onClick={() => setPicked(i)}
                    aria-pressed={isSel}
                    aria-label={`Station ${i + 1}: ${s.label}${count ? `, ${count} on your record` : ""}`}
                    className="group mx-auto flex w-full flex-col items-center gap-2 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/40"
                  >
                    <span
                      className={[
                        "relative grid place-items-center rounded-full border transition-colors duration-200",
                        isSel
                          ? "border-[rgb(var(--gold-bright))] bg-[rgb(var(--fl-600))] text-white"
                          : count > 0
                            ? "border-[rgb(var(--fl-500))] bg-[rgb(var(--night-soft))] text-[rgb(var(--gold-bright))]"
                            : "border-white/20 bg-[rgb(var(--night))] text-white/55 group-hover:border-white/50 group-hover:text-white",
                      ].join(" ")}
                      style={{ width: NODE, height: NODE }}
                    >
                      <Glyph id={s.glyph} size={24} strokeWidth={1.5} />
                      {count > 0 && (
                        <span className="tabular absolute -end-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full border-2 border-[rgb(var(--night))] bg-white px-1 text-[11px] font-semibold text-[rgb(var(--night))]">
                          {count}
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-center text-xs leading-tight ${
                        isSel ? "font-medium text-white" : "text-white/65"
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6" aria-live="polite">
          <h3 className="sr-only">{STATIONS[selected].label}</h3>
          {detail(selected)}
        </div>
      </div>

      {/* Small screens: the same road, top to bottom, each station opening in place */}
      <ol className="relative px-4 pb-2 pt-5 md:hidden" aria-label="The seven stations">
        {STATIONS.map((s, i) => {
          const count = mounted ? (people.get(s.id)?.length ?? 0) : 0;
          const isSel = selected === i;
          return (
            <li key={s.id} className="relative">
              {i < STATIONS.length - 1 && (
                <span
                  aria-hidden
                  className="absolute bottom-0 start-[1.35rem] top-11 w-px bg-white/15"
                />
              )}
              <button
                type="button"
                onClick={() => setPicked(i)}
                aria-expanded={isSel}
                aria-controls={`station-panel-${s.id}`}
                className="relative flex min-h-[3.5rem] w-full items-center gap-3 rounded-xl py-1.5 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/40"
              >
                <span
                  className={[
                    "grid h-11 w-11 shrink-0 place-items-center rounded-full border",
                    isSel
                      ? "border-[rgb(var(--gold-bright))] bg-[rgb(var(--fl-600))] text-white"
                      : count > 0
                        ? "border-[rgb(var(--fl-500))] bg-[rgb(var(--night-soft))] text-[rgb(var(--gold-bright))]"
                        : "border-white/20 bg-[rgb(var(--night))] text-white/55",
                  ].join(" ")}
                >
                  <Glyph id={s.glyph} size={20} strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block ${isSel ? "font-medium text-white" : "text-white/80"}`}>
                    {s.label}
                  </span>
                  <span className="block text-xs text-white/50">
                    Station {i + 1}
                    {count > 0 ? ` · ${count} on your record` : ""}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`shrink-0 text-white/50 transition-transform duration-200 ${isSel ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </button>
              {isSel && (
                <div
                  id={`station-panel-${s.id}`}
                  className="mb-3 ms-[3.5rem] rounded-2xl border border-white/10 bg-white/[0.05] p-4"
                >
                  {detail(i)}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 pb-6 pt-4 text-xs text-white/55 md:px-8 md:pb-7">
        <span>Start: pray by name</span>
        <span>Multiply: 2 Timothy 2:2</span>
      </p>
    </figure>
  );
}
