"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useToday } from "@/lib/useToday";
import { dayOfYearUTC as dayOfYear } from "@/lib/date-helpers";
import { useProfile, stageInfo } from "@/lib/profile";
import { readingPlans } from "@/data/readings";
import { localizedPlan, localizedDay } from "@/data/readings-i18n";
import { prayerLocales } from "@/data/prayers-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { seed as bibleSeed } from "@/data/bible/seed";
import { translations as transMeta } from "@/data/bible/translations";
import { canon as bibleCanon } from "@/data/bible/canon";
import { openPlanDay, planDayHref } from "@/lib/plan-schedule";
import { todaysNation, regions as nationRegions, rotationCycleDay, findNation } from "@/data/nations";
import { flagEmoji } from "@/lib/flags";
import NationFlag from "@/components/NationFlag";
import type { MemoryVerse } from "@/data/memory";
import { altarWeekdays, entryForDate } from "@/data/family-altar";
import PrayingForList from "@/components/PrayingForList";
import EncourageMe from "@/components/EncourageMe";
import DailyDevotional from "@/components/DailyDevotional";
import ScriptureRef from "@/components/ScriptureRef";
import ForYouToday from "@/components/ForYouToday";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import ResumeStrip from "@/components/ResumeStrip";
import WhatYouCarryToday from "@/components/WhatYouCarryToday";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";

const PLAN_PROGRESS_BASE = "scripture-theory-progress";

// Signals already shown by dedicated cards above the dashboard on /today,
// so ForYouToday doesn't repeat them. Module-level for a stable reference.
const FORYOU_EXCLUDE = ["feast", "season", "memory-due", "examen", "lauds"];

type Progress = Record<string, number[]>;

function greeting(now: Date, locale: LocaleCode) {
  const h = now.getHours();
  if (locale === "es") return h < 12 ? "Buenos días" : h < 18 ? "Buenas tardes" : "Buenas noches";
  if (locale === "pt") return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  if (locale === "fr") return h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
  if (locale === "sw") return h < 12 ? "Habari ya asubuhi" : h < 18 ? "Habari ya mchana" : "Habari ya jioni";
  if (locale === "hi") return h < 12 ? "शुभ प्रभात" : h < 18 ? "शुभ दिन" : "शुभ संध्या";
  if (locale === "ar") return h < 12 ? "صباح الخير" : h < 18 ? "نهارك سعيد" : "مساء الخير";
  if (locale === "zh") return h < 12 ? "早安" : h < 18 ? "午安" : "晚安";
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function TodayDashboard({ memoryVerse }: { memoryVerse: MemoryVerse }) {
  const { profile, update, mounted } = useProfile();
  const [progress, setProgress] = useState<Progress>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    function refresh() {
      try {
        const raw = window.localStorage.getItem(slotKey(PLAN_PROGRESS_BASE));
        setProgress(raw ? JSON.parse(raw) : {});
      } catch {
        setProgress({});
      }
    }
    refresh();
    const onSlot = () => refresh();
    window.addEventListener(SLOT_CHANGE_EVENT, onSlot);
    return () => window.removeEventListener(SLOT_CHANGE_EVENT, onSlot);
  }, []);

  const locale = (profile.locale ?? "en") as LocaleCode;
  const dir = locales[locale].meta.dir;
  const stage = profile.stage;
  const now = useToday();

  // Active reading plan = the one with the most progress; else first
  const activePlan = useMemo(() => {
    const plansWithProgress = readingPlans
      .map((p) => ({ plan: p, done: progress[p.id]?.length ?? 0 }))
      .sort((a, b) => b.done - a.done);
    return plansWithProgress[0]?.plan ?? readingPlans[0];
  }, [progress]);

  const activeDone = progress[activePlan.id] ?? [];
  const nextReading =
    activePlan.days.find((d) => !activeDone.includes(d.day)) ??
    activePlan.days[activePlan.days.length - 1];
  const localizedNext = localizedDay(locale as LocaleCode, activePlan.id, nextReading.day);
  const nextRef = localizedNext?.reference ?? nextReading.reference;
  const nextTitle = localizedNext?.title ?? nextReading.title;
  const nextMed = localizedNext?.meditation ?? nextReading.meditation;
  const activePlanLocalName = localizedPlan(locale as LocaleCode, activePlan.id)?.name ?? activePlan.name;

  // Today's Lord's Prayer line, rotated by day
  const prayerLine = useMemo(() => {
    const lines = prayerLocales[locale].lords.lines;
    return lines[dayOfYear(now) % lines.length];
  }, [locale, now]);

  // Today's nation in the rotation (specific country)
  const nation = todaysNation(now);
  const nationDay = rotationCycleDay(now);
  const adopted = profile.adoptedNationIso ? findNation(profile.adoptedNationIso) : undefined;
  // The memory verse of the day arrives from the server (it rolls over at the UTC day).
  const memoryRecord = profile.memory?.find((r) => r.verseId === memoryVerse.id);

  // Today's Family Altar — daily devotional, fixed pillar per weekday with rotating entry
  const todaysAltar = useMemo(() => {
    const slot = altarWeekdays[now.getDay()];
    const { entry } = entryForDate(now, slot);
    return { pillar: slot.pillar, theme: entry.theme, scriptureRef: entry.scripture.ref };
  }, [now]);

  // Project 1M — rotating daily covenant prompt.
  const sendingPrompt = useMemo(() => {
    const prompts: { eyebrow: string; prompt: string; ref: string }[] = [
      { eyebrow: "Pray", prompt: "Name one person who does not yet know Jesus. Pray for them by name before the day ends.", ref: "1 Timothy 2:1" },
      { eyebrow: "Tell", prompt: "Tell one believer this week that you are willing to be sent.", ref: "Isaiah 6:8" },
      { eyebrow: "Practise", prompt: "Read the four-movement gospel until you could tell it to a friend in two minutes.", ref: "Romans 10:14" },
      { eyebrow: "Lift up", prompt: `Pray for today's nation, ${nation.name}, by name. The whole field is the Lord's.`, ref: "Revelation 7:9" },
      { eyebrow: "Listen", prompt: "Read Matthew 28:18-20 aloud, slowly. Whose authority sends you?", ref: "Matthew 28:18" },
      { eyebrow: "Witness", prompt: "Say one true sentence about Jesus to one person today.", ref: "Acts 1:8" },
      { eyebrow: "Ask", prompt: "Ask the Lord of the harvest to send labourers, and to count you among them.", ref: "Matthew 9:38" },
    ];
    return prompts[dayOfYear(now) % prompts.length];
  }, [now, nation.name]);

  // Today's verse — rotated daily from the WEB seed (authentic public-domain text).
  const dailyVerse = useMemo(() => {
    const webChapters = bibleSeed.filter((c) => c.translation === "WEB");
    if (webChapters.length === 0) return null;
    // Flatten to (book, chapter, verse) tuples and pick one by day-of-year.
    const tuples: { book: string; chapter: number; v: number; t: string }[] = [];
    for (const c of webChapters) {
      for (const v of c.verses) tuples.push({ book: c.book, chapter: c.chapter, v: v.v, t: v.t });
    }
    const pick = tuples[dayOfYear(now) % tuples.length];
    const bookMeta = bibleCanon.find((b) => b.id === pick.book);
    return {
      ...pick,
      bookName: bookMeta?.name ?? pick.book,
    };
  }, [now]);

  // Today's curated next step, based on stage
  const nextStep = useMemo(() => {
    if (!stage) {
      return {
        label: "It takes 30 seconds to tell us where you are with Jesus.",
        cta: "Get started",
        href: "/start",
      };
    }
    switch (stage) {
      case "seeker":
        return {
          label: "Read the four movements of the Gospel and meet Jesus today.",
          cta: "Open the Gospel",
          href: "/gospel",
        };
      case "new":
        return {
          label: "Open today's reading from John, and tell one believer you said yes to Jesus.",
          cta: "Open today's chapter",
          href: "/read",
        };
      case "growing":
        return {
          label: "Pray for one person who doesn't yet know Jesus, then read today's chapter.",
          cta: "Open Witness",
          href: "/witness",
        };
      case "leader":
        return {
          label: "Open The Path and identify one person you can disciple this quarter.",
          cta: "Open The Path",
          href: "/disciple",
        };
      case "pastor":
        return {
          label: "Claim your church so newcomers in your city can be introduced to you.",
          cta: "Claim your church",
          href: "/connect/claim",
        };
    }
  }, [stage]);

  if (!mounted) {
    return (
      <div aria-busy="true" aria-label="Loading your day">
        <div className="skeleton h-56 rounded-[2rem]" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="space-y-6">
            <div className="skeleton h-40 rounded-3xl" />
            <div className="skeleton h-64 rounded-3xl" />
          </div>
          <div className="space-y-4">
            <div className="skeleton h-32 rounded-3xl" />
            <div className="skeleton h-32 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div dir={dir}>
      <section className="surface-night rise relative overflow-hidden rounded-[2rem] border p-6 shadow-lift md:p-9">
        <span aria-hidden className="night-wash" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
              {greeting(now, locale)}
              {profile.name ? `, ${profile.name}` : ""}
              {profile.stage && ` · ${stageInfo[profile.stage].label}`}
            </div>
            <h2 className="mt-2 font-serif text-4xl leading-tight text-white md:text-5xl">
              {now.toLocaleDateString(locale === "en" ? undefined : locale, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </h2>
          </div>
          <div className="max-w-xs text-xs leading-relaxed text-white/65">
            Your reading plan never leaves this device, and the rest stays here unless you turn on
            sync. Three small steps a day are better than ten you never take.
          </div>
        </div>

        <div className="relative mt-7 grid gap-3 md:grid-cols-3">
          <Mini
            label="Active plan"
            value={activePlanLocalName}
            sub={`${activeDone.length} of ${activePlan.totalDays} days read`}
          />
          <MiniLink
            href="/family"
            label={`Bring the Word home · ${todaysAltar.pillar}`}
            value={todaysAltar.theme}
            sub={todaysAltar.scriptureRef}
          />
          <Mini
            label="Today's nation"
            value={`${flagEmoji(nation.iso)} ${nation.name}`}
            sub={nationRegions[nation.region]}
          />
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
        {/* The rhythm itself — Word, prayer, the world — then what feeds it */}
        <div className="min-w-0 space-y-6">
          <section className="card relative overflow-hidden border-flame-300/70 p-6 md:p-8">
            <span
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-flame-500/10 blur-3xl"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-5">
              <div className="min-w-0">
                <div className="eyebrow">Today&apos;s next step</div>
                <p className="mt-2 text-balance font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
                  {nextStep.label}
                </p>
              </div>
              <Link href={nextStep.href} className="btn btn-primary btn-lg shrink-0">
                {nextStep.cta} <span aria-hidden>→</span>
              </Link>
            </div>
          </section>

          <div className="grid md:grid-cols-2 gap-5">
            <section className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8" lang={locale} dir={dir}>
              <div className="text-xs uppercase tracking-widest text-flame-700">Today's Word</div>
              <h2 className="font-serif text-2xl text-ink-900 mt-1">
                {activePlanLocalName} · Day {nextReading.day}
              </h2>
              <div className="text-sm text-ink-500 mt-0.5">
                {nextRef}
                {nextReading.minutes ? ` · about ${nextReading.minutes} min` : ""}
              </div>
              <p className="mt-3 font-serif text-lg text-ink-900">{nextTitle}</p>
              {nextMed && <p className="mt-2 text-ink-700 leading-relaxed text-sm">{nextMed}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {(() => {
                  const href = planDayHref(nextReading.reference);
                  return href ? (
                    <Link
                      href={href}
                      onClick={() => openPlanDay(activePlan.id, activePlanLocalName, nextReading)}
                      className="inline-flex items-center rounded-full bg-ink-900 text-ink-50 px-4 py-1.5 text-sm hover:bg-flame-700"
                    >
                      Open in the Bible
                    </Link>
                  ) : null;
                })()}
                <Link
                  href={`/read?plan=${activePlan.id}`}
                  className="inline-flex items-center rounded-full border border-ink-300 px-4 py-1.5 text-sm text-ink-800 hover:border-ink-900"
                >
                  Open plan
                </Link>
              </div>
            </section>

            <section
              className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8"
              lang={locale}
              dir={dir}
            >
              <div className="text-xs uppercase tracking-widest text-flame-700">
                Today's prayer line
              </div>
              <p className="mt-2 font-serif text-xl text-ink-900 leading-snug">{prayerLine.phrase}</p>
              <p className="mt-2 text-ink-700 leading-relaxed text-sm">{prayerLine.meditation}</p>
              <p className="mt-3 text-sm text-flame-700 leading-relaxed">
                <span className="uppercase tracking-widest text-xs mr-2">
                  {prayerLocales[locale].lords.prayNowLabel}
                </span>
                {prayerLine.prompt}
              </p>
              <Link
                href="/pray"
                className="mt-4 inline-flex items-center rounded-full bg-ink-900 text-ink-50 px-4 py-1.5 text-sm hover:bg-flame-700"
              >
                Walk the whole prayer
              </Link>
            </section>
          </div>

          <Link
            href="/pray/nations"
            className="block rounded-3xl overflow-hidden border border-ink-200 bg-card glow-ring hover:border-flame-500 transition-colors"
            dir="ltr"
          >
            <div className="relative aspect-[16/7] bg-ink-800 overflow-hidden">
              <NationFlag
                iso={nation.iso}
                alt={`Flag of ${nation.name}`}
                width={640}
                className="absolute inset-0 h-full w-full"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-ink-900/30 via-ink-900/10 to-ink-900/80" />
              <div className="absolute top-3 left-4">
                <span className="text-[10px] uppercase tracking-widest text-flame-300">
                  Day {nationDay} · Praying for the Nations
                </span>
              </div>
              <div className="absolute bottom-4 left-4 right-4 flex items-end gap-3">
                <span className="text-4xl leading-none" aria-hidden>
                  {flagEmoji(nation.iso)}
                </span>
                <div>
                  <div className="font-serif text-2xl md:text-3xl text-ink-50 leading-none">
                    {nation.name}
                  </div>
                  <div className="text-xs text-ink-300 mt-1">{nationRegions[nation.region]}</div>
                </div>
              </div>
            </div>
            <div className="p-5">
              <p className="text-ink-700 text-sm leading-relaxed">{nation.context}</p>
              <div className="mt-4 text-xs text-flame-700">
                Tap to read all prayer points and intercede →
              </div>
            </div>
          </Link>

          {adopted && adopted.iso !== nation.iso && (
            <Link
              href={`/pray/nations/${adopted.iso.toLowerCase()}`}
              className="block rounded-2xl border border-flame-300 bg-flame-50/60 p-4 hover:bg-flame-50"
            >
              <div className="text-xs uppercase tracking-widest text-flame-700">
                Your adopted nation · pray daily
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-2xl" aria-hidden>
                  {flagEmoji(adopted.iso)}
                </span>
                <span className="font-serif text-xl text-ink-900">{adopted.name}</span>
              </div>
            </Link>
          )}

          <DailyDevotional />

          {dailyVerse && (
            <section className="rounded-3xl border border-flame-300 bg-gradient-to-br from-flame-50 to-card p-6 md:p-8 glow-ring">
              <div className="text-xs uppercase tracking-widest text-flame-700">
                Today's verse · {transMeta.WEB.abbrev}
              </div>
              <blockquote className="mt-3 prose-scripture text-ink-900 text-lg md:text-xl">
                "{dailyVerse.t}"
              </blockquote>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-3">
                <span className="text-sm text-ink-600 italic">
                  — <ScriptureRef reference={`${dailyVerse.bookName} ${dailyVerse.chapter}:${dailyVerse.v}`} underline={false} className="text-ink-600 hover:text-flame-700 not-italic" /> ({transMeta.WEB.abbrev})
                </span>
                <Link
                  href={`/verse/${dailyVerse.book}/${dailyVerse.chapter}/${dailyVerse.v}`}
                  className="text-xs text-flame-700 hover:underline"
                >
                  Open in the Bible →
                </Link>
              </div>
            </section>
          )}

          <section className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8 glow-ring">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-flame-700">
                  Today&apos;s memory verse
                </div>
                <h2 className="font-serif text-2xl text-ink-900 mt-1">
                  <ScriptureRef reference={memoryVerse.ref} underline={false} className="text-ink-900 hover:text-flame-700" />
                </h2>
              </div>
              {memoryRecord && (
                <span className="text-xs uppercase tracking-widest text-flame-700">
                  {memoryRecord.level === "mastered" ? "Mastered ✓" : `Level: ${memoryRecord.level}`}
                </span>
              )}
            </div>
            <p className="mt-3 prose-scripture text-ink-900">{memoryVerse.text}</p>
            {memoryVerse.why && <p className="mt-3 text-xs text-ink-500 italic">{memoryVerse.why}</p>}
            <Link
              href={`/memory?verse=${memoryVerse.id}#practice`}
              className="mt-4 inline-flex items-center rounded-full bg-flame-600 text-ink-50 px-4 py-1.5 text-sm hover:bg-flame-700"
            >
              Practice now →
            </Link>
          </section>

          <ForYouToday exclude={FORYOU_EXCLUDE} />

          <PrayingForList />

          <section className="rounded-3xl border border-ink-200 bg-card p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-flame-700">Practices</div>
                <h2 className="font-serif text-2xl text-ink-900 mt-1">
                  Old paths for today
                </h2>
                <p className="mt-1 text-sm text-ink-600">
                  These are the disciplines that have formed believers throughout history. Pick one to try tonight.
                </p>
              </div>
              <Link
                href="/practices"
                className="text-xs text-flame-700 hover:underline"
              >
                All practices →
              </Link>
            </div>
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <PracticeChip href="/hours" eyebrow="Now" title="The Daily Office" sub="Pray the hour you're in" />
              <PracticeChip href="/examen" eyebrow="5 minutes" title="Daily Examen" sub="End the day with Him" />
              <PracticeChip href="/listen" eyebrow="His voice" title="Listening prayer" sub="Be still, open the Word and listen" />
              <PracticeChip href="/fast" eyebrow="Matt 6:16" title="Fasting" sub="Jesus said “when you fast”" />
              <PracticeChip href="/lament" eyebrow="Psalms" title="Lament" sub="Bring the wound to Him" />
              <PracticeChip href="/forgive" eyebrow="70 × 7" title="Forgiveness walk" sub="Lay down the debt" />
              <PracticeChip href="/heal" eyebrow="James 5" title="Healing prayer" sub="Pray for the sick" />
              <PracticeChip href="/sabbath" eyebrow="Exod 20:8" title="Sabbath" sub="One day in seven" />
              <PracticeChip href="/calendar" eyebrow="The Year" title="Christian calendar" sub="Today in the story of Christ" />
              <PracticeChip href="/course" eyebrow="12 weeks · certificate" title="Foundations" sub="The full course for new believers" />
            </div>
          </section>

          <Link
            href="/persecuted"
            className="block rounded-3xl border border-ink-200 bg-card p-6 hover:border-flame-500 transition-colors"
          >
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-flame-700">
                  Hebrews 13:3 · This month
                </div>
                <h2 className="font-serif text-2xl text-ink-900 mt-1">Remember the persecuted Church.</h2>
                <p className="mt-2 text-sm text-ink-700 leading-relaxed">
                  About 365 million believers face high or extreme pressure for following Jesus. They
                  are your family, so pray for them by name.
                </p>
              </div>
              <span className="text-xs text-flame-700 shrink-0">Open →</span>
            </div>
          </Link>

        </div>

        {/* Beside it: the season, the hour, where you left off, what you carry */}
        <aside className="min-w-0 space-y-4" aria-label="Around today">
          <DailyRhythmReminder />
          <SeasonBanner />
          <ResumeStrip />
          <WhatYouCarryToday />
          <EncourageMe />

          {/* Project 1M · daily covenant reminder */}
          <section className="rounded-3xl bg-ink-900 text-ink-50 p-5 md:p-6 glow-ring relative overflow-hidden">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-90"
              style={{
                background:
                  "radial-gradient(60% 80% at 0% 50%, rgba(249,115,22,0.18), transparent 60%)",
              }}
            />
            <div className="relative flex flex-col items-start gap-4">
              <div className="shrink-0 rounded-2xl border border-flame-300/50 bg-ink-800/60 px-4 py-3 text-center">
                <div className="font-serif text-flame-200 text-3xl md:text-4xl leading-none">1M</div>
                <div className="mt-0.5 text-[9px] uppercase tracking-widest text-flame-300/80">Project</div>
              </div>
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-flame-300">
                  Today&apos;s covenant · {sendingPrompt.eyebrow}
                </div>
                <p className="mt-1 font-serif text-lg md:text-xl text-ink-50 leading-snug">
                  {sendingPrompt.prompt}
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-widest text-flame-300/80">
                  {sendingPrompt.ref}
                </p>
              </div>
              <Link
                href="/sending"
                className="btn btn-primary btn-sm"
              >
                Open Sent →
              </Link>
            </div>
            {/* Quiet cross-link to the wall — for whoever wants to intercede right now */}
            <div className="relative mt-3 pt-3 border-t border-ink-700/60 text-xs text-ink-300 flex flex-wrap items-center justify-between gap-2">
              <span className="italic">Carry one of the new evangelists in prayer.</span>
              <Link
                href="/sending#wall"
                className="text-flame-300 hover:text-flame-100 font-medium"
              >
                Lift up a new evangelist →
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-ink-200 bg-ink-50 p-5 text-sm text-ink-600">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <strong className="text-ink-900">Want to personalize this again?</strong> You can change your
                stage, language, or starting point anytime.
              </div>
              <div className="flex gap-3">
                <Link href="/start" className="text-flame-700 hover:underline">
                  Edit my answers
                </Link>
                <button
                  onClick={() => {
                    if (
                      typeof window !== "undefined" &&
                      window.confirm("Clear your saved stage, locale, and need? Reading progress is kept.")
                    ) {
                      // Only these three answers are cleared; everything else
                      // in the profile (notes, prayers, progress) stays.
                      update({ stage: undefined, locale: undefined, need: undefined });
                    }
                  }}
                  className="text-ink-500 hover:text-ink-900"
                >
                  Clear my profile
                </button>
              </div>
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}

function Mini({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
      <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">{label}</div>
      <div className="mt-1.5 font-serif text-lg leading-snug text-white">{value}</div>
      <div className="mt-0.5 text-xs text-white/60">{sub}</div>
    </div>
  );
}

function MiniLink({
  href,
  label,
  value,
  sub,
}: {
  href: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition-colors hover:border-white/30 hover:bg-white/10"
    >
      <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">{label}</div>
      <div className="mt-1.5 font-serif text-lg leading-snug text-white">{value}</div>
      <div className="mt-0.5 text-xs text-white/60">{sub}</div>
    </Link>
  );
}

function PracticeChip({
  href,
  eyebrow,
  title,
  sub,
}: {
  href: string;
  eyebrow: string;
  title: string;
  sub: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-ink-200 bg-card-subtle p-4 hover:border-flame-500 transition-colors"
    >
      <div className="text-[10px] uppercase tracking-widest text-flame-700">{eyebrow}</div>
      <div className="font-serif text-ink-900 mt-1 group-hover:text-flame-700 transition-colors">
        {title}
      </div>
      <div className="text-xs text-ink-500 mt-0.5">{sub}</div>
    </Link>
  );
}
