"use client";

import Link from "next/link";
import { PERSECUTED } from "@/lib/facts";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/lib/useToday";
import { dayOfYearUTC as dayOfYear, localDayKey } from "@/lib/date-helpers";
import { nested } from "@/lib/quote";
import { pictureFor } from "@/lib/pictures";
import { Arch, Pane } from "@/components/ui/Glass";
import { useProfile, stageInfo } from "@/lib/profile";
import { readingPlans } from "@/data/readings";
import { localizedPlan, localizedDay } from "@/data/readings-i18n";
import { prayerLocales } from "@/data/prayers-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { seed as bibleSeed } from "@/data/bible/seed";
import { translations as transMeta } from "@/data/bible/translations";
import { canon as bibleCanon } from "@/data/bible/canon";
import { openPlanDay, planDayHref, setDayRead } from "@/lib/plan-schedule";
import { todaysNation, regions as nationRegions, findNation } from "@/data/nations";
import { flagEmoji } from "@/lib/flags";
import type { MemoryVerse } from "@/data/memory";
import { altarWeekdays, entryForDate } from "@/data/family-altar";
import PrayingForList from "@/components/PrayingForList";
import EncourageMe from "@/components/EncourageMe";
import DailyDevotional from "@/components/DailyDevotional";
import ForYouToday from "@/components/ForYouToday";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import ResumeStrip from "@/components/ResumeStrip";
import WhatYouCarryToday from "@/components/WhatYouCarryToday";
import { slotKey, SLOT_CHANGE_EVENT } from "@/lib/slots";

const PLAN_PROGRESS_BASE = "scripture-theory-progress";

/** What was done today, on this device. It is replaced each new day: there is nothing to keep up. */
const WINDOWS_BASE = "scripture-theory-today-windows";
type DayWindows = {
  day: string;
  word?: { plan: string; planDay: number; reference: string; original: string; title: string };
  prayer?: true;
};

function loadWindows(day: string): DayWindows {
  try {
    const raw = window.localStorage.getItem(slotKey(WINDOWS_BASE));
    const saved = raw ? (JSON.parse(raw) as DayWindows) : null;
    return saved && saved.day === day ? saved : { day };
  } catch {
    return { day };
  }
}

/** A window for each line of the Lord's Prayer, in order. */
const PRAYER_WINDOWS = ["home-road", "temple", "crown", "day-sky", "wheat", "hyssop", "olive-dove", "soldier", "shepherd", "glory"];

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

  // The three windows of the day
  const dayKey = localDayKey(now);
  // Prayers for a nation are kept under the UTC day, as on the nation's own page.
  const utcKey = now.toISOString().slice(0, 10);
  const [lit, setLit] = useState<DayWindows>({ day: "" });
  useEffect(() => {
    setLit(loadWindows(dayKey));
  }, [dayKey]);
  function saveLit(next: DayWindows) {
    setLit(next);
    try {
      window.localStorage.setItem(slotKey(WINDOWS_BASE), JSON.stringify(next));
    } catch {
      /* private browsing: the windows still light until the page is closed */
    }
  }

  const activeDone = progress[activePlan.id] ?? [];
  const nextReading =
    activePlan.days.find((d) => !activeDone.includes(d.day)) ??
    activePlan.days[activePlan.days.length - 1];
  const localizedNext = localizedDay(locale as LocaleCode, activePlan.id, nextReading.day);
  const nextRef = localizedNext?.reference ?? nextReading.reference;
  const nextTitle = localizedNext?.title ?? nextReading.title;
  const activePlanLocalName = localizedPlan(locale as LocaleCode, activePlan.id)?.name ?? activePlan.name;

  // Today's Lord's Prayer line, rotated by day
  const prayerLine = useMemo(() => {
    const lines = prayerLocales[locale].lords.lines;
    return lines[dayOfYear(now) % lines.length];
  }, [locale, now]);

  // Today's nation in the rotation (specific country)
  const nation = todaysNation(now);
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

  // Today's verse — rotated daily through a few short psalms, from the Berean Bible.
  const dailyVerse = useMemo(() => {
    // Flatten to (book, chapter, verse) tuples and pick one by day-of-year.
    const tuples: { book: string; chapter: number; v: number; t: string }[] = [];
    for (const c of bibleSeed) {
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

  const lineIndex = dayOfYear(now) % prayerLocales[locale].lords.lines.length;
  const prayedNation = (profile.nationsPrayed ?? []).some((r) => r.iso === nation.iso && r.date === utcKey);
  const word = lit.word ?? { plan: activePlan.id, planDay: nextReading.day, reference: nextRef, original: nextReading.reference, title: nextTitle };
  const wordHref = planDayHref(word.original) ?? `/read?plan=${word.plan}`;

  function toggleWord() {
    if (lit.word) {
      setProgress(setDayRead(lit.word.plan, lit.word.planDay, false));
      saveLit({ day: dayKey, prayer: lit.prayer });
    } else {
      setProgress(setDayRead(word.plan, word.planDay, true));
      saveLit({ ...lit, day: dayKey, word });
    }
  }
  function togglePrayer() {
    saveLit({ day: dayKey, word: lit.word, prayer: lit.prayer ? undefined : true });
  }
  function toggleNation() {
    const records = profile.nationsPrayed ?? [];
    update({
      nationsPrayed: prayedNation
        ? records.filter((r) => !(r.iso === nation.iso && r.date === utcKey))
        : [...records, { iso: nation.iso, date: utcKey }],
    });
  }

  const count = mounted ? [lit.word, lit.prayer, prayedNation].filter(Boolean).length : 0;
  const line =
    count === 3
      ? "All three are lit. Go in peace."
      : count === 0
        ? "Three windows for today. Begin with any of them, and there is no streak to keep."
        : `${count === 1 ? "One is" : "Two are"} lit. The rest will wait for you.`;

  const hall = (
    <header className="hall today-hall" data-theme="dark" dir={dir}>
      <div className="today-in">
        <p className="hall-eyebrow">
          {mounted ? greeting(now, locale) : "Today"}
          {mounted && profile.name ? `, ${profile.name}` : ""}
        </p>
        <h1 className="display text-balance">
          {mounted
            ? now.toLocaleDateString(locale === "en" ? undefined : locale, { weekday: "long", month: "long", day: "numeric" })
            : "Your day with Jesus"}
        </h1>
        <p className="lede mt-4" aria-live="polite">
          {line}
        </p>
        {mounted ? (
          <ol className="today-windows">
            <DayWindow
              glassName={pictureFor({ title: word.title, reference: word.original })}
              lit={!!lit.word}
              label="The Word"
              title={word.reference}
              body={word.title}
              note={`${activePlanLocalName}, day ${word.planDay} of ${activePlan.totalDays}`}
              href={wordHref}
              cta="Open it"
              onOpen={() => {
                if (!lit.word) openPlanDay(activePlan.id, activePlanLocalName, nextReading);
              }}
              doneLabel="I have read it"
              onToggle={toggleWord}
            />
            <DayWindow
              glassName={PRAYER_WINDOWS[lineIndex % PRAYER_WINDOWS.length]}
              lit={!!lit.prayer}
              label="The prayer"
              title={capital(prayerLine.phrase.replace(/[,.]$/, ""))}
              body={prayerLine.prompt}
              href="/pray"
              cta="Pray the whole prayer"
              doneLabel="I have prayed it"
              onToggle={togglePrayer}
            />
            <DayWindow
              glassName="nations"
              lit={prayedNation}
              label="The nations"
              title={`${nation.name} ${flagEmoji(nation.iso)}`}
              body={nation.prayer[0]}
              note={nationRegions[nation.region]}
              href={`/pray/nations/${nation.iso.toLowerCase()}`}
              cta={`Pray for ${nation.name}`}
              doneLabel="I have prayed for them"
              onToggle={toggleNation}
            />
          </ol>
        ) : (
          <ol className="today-windows" aria-hidden>
            {["today", "pray", "nations"].map((g) => (
              <li key={g} className="day-window">
                <span className="day-glass">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/glass/${g}.svg`} alt="" width={600} height={800} data-dark />
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </header>
  );

  if (!mounted) return hall;

  return (
    <div dir={dir}>
      {hall}

      {/* A next step for where they are */}
      <section className="card grid overflow-hidden sm:grid-cols-[12rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)]">
        <Pane href={nextStep.href} className="aspect-[16/8] sm:aspect-auto sm:h-full sm:min-h-[12rem]" />
        <div className="self-center p-6 md:p-9">
          <div className="eyebrow">{stage ? stageInfo[stage].label : "Your next step"}</div>
          <p className="mt-1.5 text-balance font-display text-2xl leading-tight text-ink-900 md:text-4xl">{nextStep.label}</p>
          <Link href={nextStep.href} className="btn btn-primary btn-lg mt-6">
            {nextStep.cta} <span aria-hidden>→</span>
          </Link>
        </div>
      </section>

      <div className="mt-6">
        <ResumeStrip />
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <WhatYouCarryToday />
        <EncourageMe />
      </div>

      <h2 className="mt-14 font-display text-4xl leading-tight text-ink-900 md:text-5xl">Also for today</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <TodayCard
          glassName={pictureFor({ title: "", reference: `${dailyVerse.bookName} ${dailyVerse.chapter}` })}
          label={`Verse of the day, ${transMeta.BSB.abbrev}`}
          title={`${dailyVerse.bookName === "Psalms" ? "Psalm" : dailyVerse.bookName} ${dailyVerse.chapter}:${dailyVerse.v}`}
          body={<>&ldquo;{nested(dailyVerse.t)}&rdquo;</>}
          scripture
          href={`/verse/${dailyVerse.book}/${dailyVerse.chapter}/${dailyVerse.v}`}
          cta="Open the verse"
        />
        <TodayCard
          glassName="memory"
          label={memoryRecord ? (memoryRecord.level === "mastered" ? "By heart" : `Learning: ${memoryRecord.level}`) : "To learn by heart"}
          title={memoryVerse.ref}
          body={memoryVerse.text}
          scripture
          href={`/memory?verse=${memoryVerse.id}#practice`}
          cta="Practise it"
        />
        <TodayCard
          glassName="family"
          label="At home tonight"
          title={todaysAltar.theme}
          body={`${todaysAltar.pillar}. ${todaysAltar.scriptureRef}, with a question and a prayer for every age.`}
          href="/family"
          cta="Open the family altar"
        />
      </div>

      <div className="mt-5">
        <DailyDevotional />
      </div>

      <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
        <DailyRhythmReminder />
        <SeasonBanner />
      </div>

      {adopted && adopted.iso !== nation.iso && (
        <Link
          href={`/pray/nations/${adopted.iso.toLowerCase()}`}
          className="card card-hover mt-5 flex items-center gap-4 p-5"
        >
          <span className="text-4xl" aria-hidden>
            {flagEmoji(adopted.iso)}
          </span>
          <span>
            <span className="eyebrow block">The nation you carry every day</span>
            <span className="block font-display text-2xl text-ink-900">{adopted.name}</span>
          </span>
        </Link>
      )}

      <div className="mt-5 space-y-5">
        <ForYouToday exclude={FORYOU_EXCLUDE} />
        <PrayingForList />
      </div>

      {/* The practices, a wall of small windows */}
      <section className="nave today-wall mt-14" data-theme="dark" aria-labelledby="paths-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="paths-h" className="font-display text-4xl leading-tight text-white md:text-5xl">
            Old paths for today
          </h2>
          <Link href="/practices" className="link-underline text-base text-[rgb(var(--gold))]">
            All practices
          </Link>
        </div>
        <ul className="today-paths">
          {PATHS.map(([href, title]) => (
            <li key={href}>
              <Link href={href} className="book-window">
                <Arch href={href} className="w-full" />
                <span className="mt-2.5 block text-center text-[15px] font-medium leading-tight text-white">{title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 grid gap-4 md:grid-cols-2">
        <TodayCard
          glassName="persecuted"
          label="Hebrews 13:3"
          title="Remember the persecuted Church"
          body={`About ${PERSECUTED.million} million believers face high levels of persecution for following Jesus (${PERSECUTED.source}). Pray for them by name.`}
          href="/persecuted"
          cta="Pray for them"
        />
        <TodayCard
          glassName="sending"
          label={`Project 1M: ${sendingPrompt.eyebrow.toLowerCase()}`}
          title="You are sent today"
          body={`${sendingPrompt.prompt} (${sendingPrompt.ref})`}
          href="/sending"
          cta="Open Sent"
          second={{ href: "/sending#wall", label: "Pray for someone newly sent" }}
        />
      </div>

      <p className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-ink-600">
        <span>Your plan and your windows stay on this device unless you turn on sync.</span>
        <Link href="/start" className="link-underline text-flame-700">
          Change my stage or language
        </Link>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Clear your saved stage, locale, and need? Reading progress is kept.")) {
              // Only these three answers are cleared; everything else
              // in the profile (notes, prayers, progress) stays.
              update({ stage: undefined, locale: undefined, need: undefined });
            }
          }}
          className="min-h-[2.75rem] text-ink-600 underline-offset-4 hover:text-ink-900 hover:underline"
        >
          Clear my answers
        </button>
      </p>
    </div>
  );
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const PATHS: [string, string][] = [
  ["/hours", "The Daily Office"],
  ["/examen", "Daily Examen"],
  ["/listen", "Listening prayer"],
  ["/fast", "Fasting"],
  ["/lament", "Lament"],
  ["/forgive", "Forgiveness walk"],
  ["/heal", "Healing prayer"],
  ["/sabbath", "Sabbath"],
  ["/calendar", "Christian calendar"],
  ["/course", "Foundations"],
];

/** One of the day's three windows. Dim until it is done, then its light climbs. */
function DayWindow({
  glassName,
  lit,
  label,
  title,
  body,
  note,
  href,
  cta,
  onOpen,
  doneLabel,
  onToggle,
}: {
  glassName: string;
  lit: boolean;
  label: string;
  title: string;
  body: string;
  note?: string;
  href: string;
  cta: string;
  onOpen?: () => void;
  doneLabel: string;
  onToggle: () => void;
}) {
  const src = `/glass/${glassName}.svg`;
  return (
    <li className="day-window" data-lit={lit || undefined}>
      <Link href={href} onClick={onOpen} className="day-glass" tabIndex={-1} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={600} height={800} data-dark />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={600} height={800} className="day-lit" />
      </Link>
      <div className="day-words">
        <p className="text-base font-medium text-[rgb(var(--gold))]">{label}</p>
        <h2 className="mt-1 text-balance font-display text-[1.7rem] leading-[1.08] text-white md:text-[2.1rem]">{title}</h2>
        <p className="mt-2 text-base leading-relaxed text-white/90">{body}</p>
        {note && <p className="mt-1 text-[15px] text-white/70">{note}</p>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href={href} onClick={onOpen} className="btn btn-primary">
            {cta}
          </Link>
          <button type="button" onClick={onToggle} aria-pressed={lit} className="btn btn-night">
            {lit ? "Lit ✓" : doneLabel}
          </button>
        </div>
      </div>
    </li>
  );
}

function TodayCard({
  glassName,
  label,
  title,
  body,
  scripture = false,
  href,
  cta,
  second,
}: {
  glassName: string;
  label: string;
  title: string;
  body: ReactNode;
  scripture?: boolean;
  href: string;
  cta: string;
  second?: { href: string; label: string };
}) {
  return (
    <section className="card group flex h-full flex-col overflow-hidden">
      <Pane name={glassName} className="tile-glass" />
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="eyebrow">{label}</div>
        <h3 className="mt-1 font-display text-2xl leading-tight text-ink-900">{title}</h3>
        <p className={`mt-2 mb-5 leading-relaxed text-ink-800 ${scripture ? "font-serif text-[1.1rem]" : "text-base"}`}>{body}</p>
        <div className="mt-auto flex flex-wrap gap-2">
          <Link href={href} className="btn btn-outline btn-sm">
            {cta}
          </Link>
          {second && (
            <Link href={second.href} className="btn btn-ghost btn-sm">
              {second.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
