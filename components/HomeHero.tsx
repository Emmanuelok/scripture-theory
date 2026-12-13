"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { useProfile } from "@/lib/profile";
import { homeHero } from "@/data/homepage-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { offices, whichOfficeNow } from "@/data/hours";
import { flagEmoji } from "@/lib/flags";
import { isApple, openPalette, toast } from "@/lib/shell";
import type { TodayData } from "@/lib/today-data";

/* ──────────────────────────────────────────────────────────────────
   HomeHero — the first thing anyone sees.

   Left: the Name, one sentence, three ways in (today, the Bible, or
   just ask). Right: a living panel with what today actually holds —
   the verse, the nation the whole Body is praying for, this week's
   memory verse, and the hour of prayer on the reader's own clock.
────────────────────────────────────────────────────────────────── */

type TabId = "verse" | "nation" | "memory" | "hour";
const TABS: { id: TabId; label: string; glyph: GlyphId }[] = [
  { id: "verse", label: "Verse", glyph: "open-book" },
  { id: "nation", label: "Nation", glyph: "globe" },
  { id: "memory", label: "Memory", glyph: "memory" },
  { id: "hour", label: "This hour", glyph: "hours" },
];

const TRY = ["John 3:16", "Psalm 23", "forgiveness", "living water"];

export default function HomeHero({ today }: { today: TodayData }) {
  const { profile, mounted } = useProfile();
  const locale: LocaleCode =
    ((profile.locale as LocaleCode) ?? "en") in homeHero ? ((profile.locale as LocaleCode) ?? "en") : "en";
  const t = homeHero[locale];
  const dir = locales[locale].meta.dir;
  const [apple, setApple] = useState(false);
  useEffect(() => setApple(isApple()), []);

  return (
    <section className="relative isolate overflow-hidden" dir={mounted ? dir : "ltr"} suppressHydrationWarning>
      <div className="aurora -z-10" aria-hidden />
      <div
        aria-hidden
        className="dot-grid absolute inset-0 -z-10 opacity-60 [mask-image:radial-gradient(70%_60%_at_50%_30%,#000,transparent)]"
      />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 md:pb-24 md:pt-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
        {/* The Name */}
        <div className="min-w-0 text-center lg:text-start">
          <span className="rise inline-flex items-center gap-2 rounded-full border border-ink-200 bg-card/80 px-3.5 py-1.5 text-xs text-ink-600 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-flame-500" />
            For every believer, in every nation
          </span>

          <h1 className="mt-7 font-serif font-light tracking-tight">
            <span className="rise block text-2xl font-normal text-ink-600 md:text-[2.1rem]" style={{ animationDelay: "60ms" }}>
              {t.h1Lead}
            </span>
            <span
              className="rise mt-4 block text-[5.2rem] leading-none sm:text-[7rem] md:mt-5 md:text-[8.5rem]"
              style={{ animationDelay: "140ms" }}
            >
              <span className="gradient-text">{t.h1Name}</span>
              <span className="text-ink-900">{t.h1Trail}</span>
            </span>
          </h1>

          <p
            className="rise mx-auto mt-7 max-w-xl text-lg leading-relaxed text-ink-700 md:text-xl lg:mx-0"
            style={{ animationDelay: "220ms" }}
          >
            {t.subtitle}
          </p>

          <div
            className="rise mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
            style={{ animationDelay: "300ms" }}
          >
            <Link href="/today" className="btn btn-primary btn-lg">
              Open today
              <span aria-hidden>→</span>
            </Link>
            <Link href="/bible" className="btn btn-outline btn-lg">
              <Glyph id="open-book" size={17} strokeWidth={1.7} />
              Read the Bible
            </Link>
          </div>

          {/* Ask anything */}
          <div className="rise mx-auto mt-8 max-w-xl lg:mx-0" style={{ animationDelay: "380ms" }}>
            <button
              type="button"
              onClick={() => openPalette()}
              className="group flex w-full items-center gap-3 rounded-full border border-ink-200 bg-card/90 px-5 py-3.5 text-start shadow-soft backdrop-blur transition-[border-color,box-shadow] duration-200 hover:border-flame-500/70 hover:shadow-lift"
            >
              <Glyph id="search" size={18} strokeWidth={1.8} className="shrink-0 text-flame-700" />
              <span className="min-w-0 flex-1 truncate text-[15px] text-ink-500">
                Search the whole Bible, or jump anywhere…
              </span>
              <span className="hidden shrink-0 items-center gap-1 sm:flex">
                <span className="kbd">{apple ? "⌘" : "Ctrl"}</span>
                <span className="kbd">K</span>
              </span>
            </button>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-500 lg:justify-start">
              <span>Try</span>
              {TRY.map((q) => (
                <button key={q} type="button" onClick={() => openPalette(q)} className="chip !py-1">
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Today, alive */}
        <TodayPanel today={today} />
      </div>
    </section>
  );
}

function TodayPanel({ today }: { today: TodayData }) {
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
      toast("Couldn’t copy — select the text instead");
    }
  }

  return (
    <div className="rise relative min-w-0" style={{ animationDelay: "260ms" }}>
      <span
        aria-hidden
        className="absolute -inset-6 -z-10 rounded-[3rem] bg-flame-500/15 blur-3xl"
      />
      <div className="surface-night relative overflow-hidden rounded-[2rem] border shadow-lift">
        <span aria-hidden className="night-wash" />

        <div className="relative flex items-center justify-between gap-3 px-6 pt-6 md:px-8 md:pt-7">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              Today
            </div>
            <div className="mt-1 min-h-[1.25rem] text-sm text-white/70">
              {now
                ? now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })
                : " "}
            </div>
          </div>
          <Link
            href="/today"
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white"
          >
            Your day
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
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
                  "flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs transition-colors duration-200",
                  on ? "bg-white font-medium text-[rgb(var(--night))]" : "text-white/70 hover:text-white",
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
                <Link href={`/verse/${verse.book}/${verse.chapter}/${verse.v}`} className="btn btn-primary btn-sm">
                  Sit with this verse
                </Link>
                <Link href={`/bible/${verse.book}/${verse.chapter}`} className="btn btn-night btn-sm">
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
              <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-white/75">{nation.context}</p>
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
              <div className="text-xs uppercase tracking-[0.18em] text-white/50">This week, by heart</div>
              <div className="mt-2 font-serif text-3xl text-white">{memory.ref}</div>
              <p className="mt-3 grow font-serif text-lg leading-relaxed text-white/85">{memory.text}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/memory" className="btn btn-primary btn-sm">
                  Practise it
                </Link>
              </div>
            </div>
          )}

          {tab === "hour" && (
            <div key="hour" className="flex grow animate-fade-in flex-col">
              {office ? (
                <>
                  <div className="text-xs uppercase tracking-[0.18em] text-white/50">
                    {office.altName} · {office.windowLabel}
                  </div>
                  <div className="mt-2 font-serif text-3xl text-white">{office.name}</div>
                  <p className="mt-3 grow text-[15px] leading-relaxed text-white/80">{office.description}</p>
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
