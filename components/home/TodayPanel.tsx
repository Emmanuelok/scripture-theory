"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { offices, whichOfficeNow } from "@/data/hours";
import { flagEmoji } from "@/lib/flags";
import { toast } from "@/lib/shell";
import type { TodayData } from "@/lib/today-data";

/* ──────────────────────────────────────────────────────────────────
   TodayPanel — what today actually holds, in one living panel: the
   verse, the nation the whole Body is praying for, the memory verse of
   the day, and the hour of prayer on the reader's own clock.

   Today's data arrives as a prop (computed on the server, revalidated
   hourly); only the clock is read on the device.
────────────────────────────────────────────────────────────────── */

type TabId = "verse" | "nation" | "memory" | "hour";
const TABS: { id: TabId; label: string; glyph: GlyphId }[] = [
  { id: "verse", label: "Verse", glyph: "open-book" },
  { id: "nation", label: "Nation", glyph: "globe" },
  { id: "memory", label: "Memory", glyph: "memory" },
  { id: "hour", label: "This hour", glyph: "hours" },
];

export default function TodayPanel({ today }: { today: TodayData }) {
  const [tab, setTab] = useState<TabId>("verse");
  const [now, setNow] = useState<Date | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // The reader's own clock decides the date line and the hour of prayer.
  useEffect(() => {
    setNow(new Date());
    const i = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(i);
  }, []);

  const { verse, nation, memory } = today;
  const office = now ? offices.find((o) => o.id === whichOfficeNow(now)) : undefined;
  const reference = `${verse.bookName} ${verse.chapter}:${verse.v}`;

  function onKey(e: React.KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = TABS.findIndex((x) => x.id === tab);
    const next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
    setTab(next.id);
    tabRefs.current[next.id]?.focus();
  }

  async function copyVerse() {
    try {
      await navigator.clipboard.writeText(`“${verse.t}” — ${reference} (WEB)`);
      toast("Verse copied");
    } catch {
      toast("Couldn’t copy. Select the text instead");
    }
  }

  return (
    <div className="reveal relative min-w-0">
      <div className="surface-night relative overflow-hidden border">
        <div className="relative flex items-center justify-between gap-3 px-6 pt-6 md:px-8 md:pt-7">
          <div>
            <div className="text-[13px] font-medium text-[rgb(var(--gold-bright))]">Today</div>
            <div className="mt-1 min-h-[1.25rem] text-sm text-white/70">
              {now
                ? now.toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                  })
                : " "}
            </div>
          </div>
          <Link
            href="/today"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white"
          >
            Your day
            <span
              aria-hidden
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>

        <div
          role="tablist"
          aria-label="What today holds"
          onKeyDown={onKey}
          className="relative mx-6 mt-5 grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1 md:mx-8"
        >
          {TABS.map((x) => {
            const on = tab === x.id;
            return (
              <button
                key={x.id}
                ref={(el) => {
                  tabRefs.current[x.id] = el;
                }}
                role="tab"
                type="button"
                id={`today-tab-${x.id}`}
                aria-selected={on}
                aria-controls="today-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(x.id)}
                className={[
                  "flex items-center justify-center gap-1.5 px-2 py-2 text-xs transition-colors duration-200",
                  on
                    ? "bg-white font-medium text-[rgb(var(--night))]"
                    : "text-white/70 hover:text-white",
                ].join(" ")}
              >
                <Glyph id={x.glyph} size={14} strokeWidth={1.8} className="hidden sm:block" />
                {x.label}
              </button>
            );
          })}
        </div>

        <div
          id="today-panel"
          role="tabpanel"
          aria-labelledby={`today-tab-${tab}`}
          className="relative flex min-h-[19rem] flex-col px-6 pb-7 pt-6 md:px-8 md:pb-8"
        >
          {tab === "verse" && (
            <div key="verse" className="flex grow animate-fade-in flex-col">
              <blockquote className="grow text-balance font-serif text-[1.45rem] leading-snug text-white md:text-[1.7rem]">
                &ldquo;{verse.t}&rdquo;
              </blockquote>
              <div className="mt-5 text-sm text-white/70">
                {reference} <span className="text-white/40">· WEB</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/verse/${verse.book}/${verse.chapter}/${verse.v}`}
                  className="btn btn-primary btn-sm"
                >
                  Sit with this verse
                </Link>
                <Link
                  href={`/bible/${verse.book}/${verse.chapter}`}
                  className="btn btn-night btn-sm"
                >
                  Read the chapter
                </Link>
                <button type="button" onClick={copyVerse} className="btn btn-night btn-sm">
                  Copy
                </button>
              </div>
            </div>
          )}

          {tab === "nation" && (
            <div key="nation" className="flex grow animate-fade-in flex-col">
              <div className="flex items-center gap-4">
                <span className="text-5xl leading-none" aria-hidden>
                  {flagEmoji(nation.iso)}
                </span>
                <div className="min-w-0">
                  <div className="font-serif text-3xl leading-tight text-white">{nation.name}</div>
                  <div className="mt-1 text-xs text-white/60">
                    {today.nationRegionLabel} · day {today.nationDay} of {today.nationCycleLength}
                  </div>
                </div>
              </div>
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-white/75">
                {nation.context}
              </p>
              {nation.prayer[0] && (
                <p className="mt-3 grow border-l-2 border-[rgb(var(--gold))] pl-3 text-sm leading-relaxed text-white/90">
                  <span className="line-clamp-3">{nation.prayer[0]}</span>
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/pray/nations" className="btn btn-primary btn-sm">
                  Pray for {nation.name}
                </Link>
                <Link href="/pray/live" className="btn btn-night btn-sm">
                  The world, live
                </Link>
              </div>
            </div>
          )}

          {tab === "memory" && (
            <div key="memory" className="flex grow animate-fade-in flex-col">
              <div className="text-sm text-white/50">Today, by heart</div>
              <div className="mt-2 font-serif text-3xl text-white">{memory.ref}</div>
              <p className="mt-3 grow font-serif text-lg leading-relaxed text-white/85">
                {memory.text}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href={`/memory?verse=${memory.id}#practice`}
                  className="btn btn-primary btn-sm"
                >
                  Practise it
                </Link>
              </div>
            </div>
          )}

          {tab === "hour" && (
            <div key="hour" className="flex grow animate-fade-in flex-col">
              {office ? (
                <>
                  <div className="text-sm text-white/50">
                    {office.altName} · {office.windowLabel}
                  </div>
                  <div className="mt-2 font-serif text-3xl text-white">{office.name}</div>
                  <p className="mt-3 grow text-[15px] leading-relaxed text-white/80">
                    {office.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href="/hours" className="btn btn-primary btn-sm">
                      Pray it now · 5 min
                    </Link>
                    <Link href="/practices" className="btn btn-night btn-sm">
                      Other practices
                    </Link>
                  </div>
                </>
              ) : (
                <div className="space-y-3" aria-hidden>
                  <div className="h-4 w-40 rounded-full bg-white/10" />
                  <div className="h-8 w-56 rounded-full bg-white/10" />
                  <div className="h-16 rounded-2xl bg-white/10" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
