"use client";

import Link from "next/link";
import { PERSECUTED } from "@/lib/facts";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useToday } from "@/lib/useToday";
import { calendarDay, dayOfYearUTC as dayOfYear, localDayKey } from "@/lib/date-helpers";
import { pictureFor } from "@/lib/pictures";
import { Arch, Pane } from "@/components/ui/Glass";
import { useProfile } from "@/lib/profile";
import { readingPlans } from "@/data/readings";
import { localizedPlan, localizedDay } from "@/data/readings-i18n";
import { prayerLocales } from "@/data/prayers-i18n";
import { locales, type LocaleCode } from "@/data/gospel-i18n";
import { openPlanDay, planDayHref, setDayRead } from "@/lib/plan-schedule";
import { todaysNation, regions as nationRegions, findNation } from "@/data/nations";
import { flagEmoji } from "@/lib/flags";
import type { DailyVerse } from "@/data/daily-verses";
import VerseOfTheDay from "@/components/today/VerseOfTheDay";
import WalkToday from "@/components/today/WalkToday";
import { dueVerses } from "@/lib/memorySchedule";
import { type Step } from "@/lib/walk";
import { altarWeekdays, entryForDate } from "@/data/family-altar";
import PrayingForList from "@/components/PrayingForList";
import DailyDevotional from "@/components/DailyDevotional";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import PickUp from "@/components/today/PickUp";
import { loadHidden, PANELS, saveHidden, type PanelId } from "@/lib/today-panels";
import CarryWall from "@/components/today/CarryWall";
import type { CarryPath } from "@/data/carry";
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

export default function TodayDashboard({ verses, carry }: { verses: { date: string; verse: DailyVerse }[]; carry: CarryPath[] }) {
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
  const [hidden, setHidden] = useState<PanelId[]>([]);
  useEffect(() => {
    const again = () => setHidden(loadHidden());
    again();
    window.addEventListener(SLOT_CHANGE_EVENT, again);
    return () => window.removeEventListener(SLOT_CHANGE_EVENT, again);
  }, []);
  const on = (id: PanelId) => !hidden.includes(id);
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
  // The nation, the prayer and the verse turn with the reader's own date.
  const today = useMemo(() => calendarDay(now), [now]);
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
    return lines[dayOfYear(today) % lines.length];
  }, [locale, today]);

  // Today's nation in the rotation (specific country)
  const nation = todaysNation(today);
  const adopted = profile.adoptedNationIso ? findNation(profile.adoptedNationIso) : undefined;
  const week = useMemo(() => verses.filter((v) => v.date <= dayKey).slice(0, 7), [verses, dayKey]);
  const memoryVerse = (week[0] ?? verses[verses.length - 1]).verse;
  // to learn: what is due to be said again, else the verse of the day
  const learn = useMemo(() => dueVerses(profile.memory ?? [], now)[0]?.verse ?? memoryVerse, [profile.memory, memoryVerse, now]);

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
    return prompts[dayOfYear(today) % prompts.length];
  }, [today, nation.name]);

  const lineIndex = dayOfYear(today) % prayerLocales[locale].lords.lines.length;
  const prayedNation = (profile.nationsPrayed ?? []).some((r) => r.iso === nation.iso && r.date === dayKey);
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
        ? records.filter((r) => !(r.iso === nation.iso && r.date === dayKey))
        : [...records, { iso: nation.iso, date: dayKey }],
    });
  }

  /** A part of the walk has been walked: what it stands for is marked. */
  function walked(s: Step, wholeReading: boolean) {
    if (s.kind === "word" && wholeReading && !lit.word) {
      setProgress(setDayRead(word.plan, word.planDay, true));
      saveLit({ ...loadWindows(dayKey), day: dayKey, word });
    }
    if (s.kind === "prayer") saveLit({ ...loadWindows(dayKey), day: dayKey, prayer: true });
    if (s.kind === "nation" && !prayedNation) update({ nationsPrayed: [...(profile.nationsPrayed ?? []), { iso: nation.iso, date: dayKey }] });
    if (s.kind === "people") {
      const ids = new Set(s.names.map((n) => n.id));
      update({ prayingFor: (profile.prayingFor ?? []).map((p) => (ids.has(p.id) && p.prayedAt[p.prayedAt.length - 1] !== dayKey ? { ...p, prayedAt: [...p.prayedAt, dayKey] } : p)) });
    }
    if (s.kind === "learn") {
      const records = profile.memory ?? [], old = records.find((r) => r.verseId === learn.id), at = new Date().toISOString();
      update({ memory: [...records.filter((r) => r !== old), old ? { ...old, lastPracticedAt: at, attempts: old.attempts + 1 } : { verseId: learn.id, startedAt: at, lastPracticedAt: at, attempts: 1, level: "first-letters", ref: learn.ref, text: learn.text, from: learn.translation || undefined }] });
    }
  }
  // longest waiting comes to mind first
  const carried = useMemo(
    () => (profile.prayingFor ?? []).filter((p) => p.status !== "rejoicing-in").sort((a, b) => (a.prayedAt[a.prayedAt.length - 1] ?? "").localeCompare(b.prayedAt[b.prayedAt.length - 1] ?? "")).map(({ id, name, note }) => ({ id, name, ...(note ? { note } : {}) })),
    [profile.prayingFor],
  );

  const count = mounted ? [lit.word, lit.prayer, prayedNation].filter(Boolean).length : 0;
  const line =
    count === 3
      ? "All three are lit. Go in peace."
      : count === 0
        ? "Or take them one at a time. There is no streak to keep."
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
        {mounted ? (
          <WalkToday
            day={{
              now, locale, onDone: walked, people: carried, verse: { ref: learn.ref, text: learn.text },
              plan: { id: word.plan, day: word.planDay, reference: word.original, coming: [word.original, ...activePlan.days.filter((x) => x.day > word.planDay && !activeDone.includes(x.day)).slice(0, 6).map((x) => x.reference)] },
              prayer: { ...prayerLine, phrase: capital(prayerLine.phrase.replace(/,$/, "")), glass: PRAYER_WINDOWS[lineIndex % PRAYER_WINDOWS.length] },
              nation: { name: nation.name, flag: flagEmoji(nation.iso), points: nation.prayer },
            }}
          />
        ) : <div className="walk-pick min-h-[24rem]" />}
        <p className="lede mt-14 md:mt-20" aria-live="polite">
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

      {on("next") && <PickUp />}
      {on("carry") && <CarryWall paths={carry} />}

      {on("verse") && <VerseOfTheDay week={week} record={profile.memory?.find((r) => r.verseId === memoryVerse.id)} />}

      {(["home", "persecuted", "sent", "devotional", "hours", "season"] as const).some(on) && (
        <section aria-labelledby="also-h">
          <h2 id="also-h" className="mt-14 font-display text-4xl leading-tight text-ink-900 md:text-6xl">Also for today</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
            {on("home") && (
              <TodayCard
          glassName="family"
          label="At home tonight"
          title={todaysAltar.theme}
          body={`${todaysAltar.pillar}. ${todaysAltar.scriptureRef}, with a question and a prayer for every age.`}
          href="/family"
          cta="Open the family altar"
        />
            )}
            {on("persecuted") && (
              <TodayCard
          glassName="persecuted"
          label="Hebrews 13:3"
          title="Remember the persecuted Church"
          body={`About ${PERSECUTED.million} million believers face high levels of persecution for following Jesus (${PERSECUTED.source}). Pray for them by name.`}
          href="/persecuted"
          cta="Pray for them"
        />
            )}
            {on("sent") && (
              <TodayCard
          glassName="sending"
          label={`Project 1M: ${sendingPrompt.eyebrow.toLowerCase()}`}
          title="You are sent today"
          body={`${sendingPrompt.prompt} (${sendingPrompt.ref})`}
          href="/sending"
          cta="Open Sent"
          second={{ href: "/sending#wall", label: "Pray for someone newly sent" }}
        />
            )}
          </div>
          {on("devotional") && <div className="mt-5"><DailyDevotional /></div>}
          <div className="mt-5 grid gap-5">
            {on("hours") && <DailyRhythmReminder />}
            {on("season") && <SeasonBanner />}
          </div>
        </section>
      )}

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

      {on("people") && <div id="people" className="mt-14 scroll-mt-24"><PrayingForList /></div>}

      {/* The practices, a wall of small windows */}
      {on("paths") && (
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
      )}

      <ChoosePanels hidden={hidden} onChange={(next) => { setHidden(next); saveHidden(next); }} />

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

/** Which parts of this page to show. What is off comes back with one tap. */
function ChoosePanels({ hidden, onChange }: { hidden: PanelId[]; onChange: (next: PanelId[]) => void }) {
  return (
    <details className="mt-12 border-t border-ink-200">
      <summary className="flex min-h-[3.75rem] cursor-pointer items-center justify-between gap-4 font-display text-2xl text-ink-900">
        Choose what Today shows
        {hidden.length > 0 && <span className="font-sans text-base text-ink-600">{hidden.length} off</span>}
      </summary>
      <div className="flex flex-wrap gap-2.5 pb-6 pt-2" role="group" aria-label="Parts of Today">
        {PANELS.map(([id, name]) => {
          const shown = !hidden.includes(id);
          return (
            <button key={id} type="button" aria-pressed={shown} className={`chip ${shown ? "chip-active" : ""}`} onClick={() => onChange(shown ? [...hidden, id] : hidden.filter((x) => x !== id))}>
              {name}
            </button>
          );
        })}
      </div>
    </details>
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
