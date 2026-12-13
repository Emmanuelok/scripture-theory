"use client";

import Link from "next/link";
import { useState } from "react";
import { worldPrayer, todaysRegionIndex } from "@/data/prayers";
import { prayerLocales, type PrayerLocale } from "@/data/prayers-i18n";
import { locales, localeOrder, type LocaleCode } from "@/data/gospel-i18n";
import { todaysNation, regions as nationRegions, rotationCycleDay } from "@/data/nations";
import { getSection, type NavItem } from "@/lib/site-map";
import { useToday } from "@/lib/useToday";
import { PageHero } from "@/components/ui/Tile";
import { LinkCard, MoreLink, Reveal, ScriptureBand, Section } from "@/components/ui/kit";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import NationFlag from "@/components/NationFlag";
import LordsPrayerDiagram from "@/components/LordsPrayerDiagram";
import ActsPrayerWheel from "@/components/ActsPrayerWheel";
import PracticeFocus from "@/components/practice/PracticeFocus";
import { NightCard, ScriptureQuote, Segmented, StepTitle } from "@/components/practice/parts";
import { useDevicePref } from "@/components/practice/useDevicePref";

/* ──────────────────────────────────────────────────────────────────
   The Pray hub — the room's front door.

   Learn to pray (the Lord's Prayer, ACTS, a region a day — in eight
   languages), then the doors into everything else in the room: the
   practices, praying for the world, healing the heart, rhythms & home.
────────────────────────────────────────────────────────────────── */

type Mode = "lords" | "acts" | "world";

const LOCALE_KEY = "scripture-theory-locale";
const PRAYER_LOCALES = localeOrder.filter((code) => prayerLocales[code]);

const JUMPS: { id: string; label: string; glyph: GlyphId }[] = [
  { id: "learn", label: "Learn to pray", glyph: "hands" },
  { id: "practices", label: "The practices", glyph: "flame" },
  { id: "world", label: "For the world", glyph: "globe" },
  { id: "heart", label: "Healing the heart", glyph: "heal" },
  { id: "rhythms", label: "Rhythms & home", glyph: "rule" },
];

export default function PrayerGuide() {
  const [mode, setMode] = useState<Mode>("lords");
  const [locale, setLocale] = useDevicePref<LocaleCode>(LOCALE_KEY, "en", PRAYER_LOCALES);

  const t = prayerLocales[locale];
  const dir = locales[locale].meta.dir;

  const section = getSection("pray");
  const group = (id: string): NavItem[] => section.groups.find((g) => g.id === id)?.items ?? [];

  return (
    <>
      <div dir={dir} lang={locale}>
        <PageHero
          eyebrow={t.pageEyebrow}
          title={t.pageTitle}
          intro={t.pageIntro}
          actions={
            <span dir="ltr" lang="en" className="contents">
              <a href="#learn" className="btn btn-primary btn-lg">
                Learn to pray
                <span aria-hidden>↓</span>
              </a>
              <Link href="/practices" className="btn btn-outline btn-lg">
                All practices
              </Link>
            </span>
          }
          aside={
            <div dir="ltr" lang="en">
              <TodaysNationPanel />
            </div>
          }
        />
      </div>

      {/* The doors, at a glance */}
      <nav
        aria-label="On this page"
        className="scrollbar-none -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0"
      >
        {JUMPS.map((j) => (
          <a key={j.id} href={`#${j.id}`} className="chip min-h-[40px] shrink-0 !px-4 !text-sm">
            <Glyph id={j.glyph} size={15} strokeWidth={1.7} className="text-flame-700" />
            {j.label}
          </a>
        ))}
      </nav>

      {/* 1 · Learn to pray */}
      <Section
        id="learn"
        eyebrow="Learn to pray"
        title="Three simple ways to begin"
        intro="Start with the prayer Jesus gave, an old four-part pattern, or a region of the world for each day."
      >
        <div className="space-y-5">
          <Segmented<Mode>
            label="A way to pray"
            value={mode}
            onChange={setMode}
            items={[
              { id: "lords", label: t.modes.lords },
              { id: "acts", label: t.modes.acts },
              { id: "world", label: t.modes.world },
            ]}
          />

          <div className="flex items-center gap-3">
            <span aria-hidden className="flex shrink-0 items-center gap-1.5 text-xs text-ink-500">
              <Glyph id="globe" size={14} strokeWidth={1.6} />
              Language
            </span>
            <div
              role="group"
              aria-label="Language"
              className="scrollbar-none -mr-5 flex min-w-0 flex-1 gap-1.5 overflow-x-auto pr-5 md:mr-0 md:flex-wrap md:pr-0"
            >
              {PRAYER_LOCALES.map((code) => {
                const active = code === locale;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    aria-pressed={active}
                    lang={code}
                    className={`chip min-h-[36px] shrink-0 ${active ? "chip-active" : ""}`}
                  >
                    {locales[code].meta.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          <div dir={dir}>
            {mode === "lords" && <LordsPrayerView t={t} dir={dir} locale={locale} />}
            {mode === "acts" && <ActsView t={t} dir={dir} locale={locale} />}
            {mode === "world" && <WorldView />}
          </div>
        </div>
      </Section>

      {/* 2 · The practices */}
      <Section
        id="practices"
        eyebrow="Pray"
        title="The practices"
        intro="Old ways of praying through an ordinary day, such as keeping a fixed hour, listening in silence, or reviewing the day before sleep."
        action={<MoreLink href="/practices">All practices</MoreLink>}
      >
        <DoorGrid items={group("prayer").filter((i) => i.href !== "/pray" && i.href !== "/practices")} />
      </Section>

      {/* 3 · For the world */}
      <Section
        id="world"
        eyebrow="Pray"
        title="For the world"
        intro="Pray for one nation a day, turn the news into a prayer list, carry one another's burdens, and remember the Church that suffers."
      >
        <WorldDoors items={group("world")} />
      </Section>

      {/* 4 · Healing the heart */}
      <Section
        id="heart"
        eyebrow="Pray"
        title="Healing the heart"
        intro="Prayer for grief, for the debt you carry, for the sick, and for the hunger that fasting uncovers."
      >
        <DoorGrid items={group("heart")} />
      </Section>

      {/* 5 · Rhythms & home */}
      <Section
        id="rhythms"
        eyebrow="Pray"
        title="Rhythms & home"
        intro="Shape your week with a rule of life and a Sabbath, and pray around your own table."
      >
        <DoorGrid items={group("rhythms")} />
      </Section>

      {/* Cross-link to Project 1M's Wall of Yeses */}
      <Reveal className="mt-16 md:mt-20">
        <Link
          href="/sending#wall"
          className="group flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-3xl border border-flame-500/30 bg-flame-50 p-6 transition-colors hover:border-flame-500 md:p-8"
        >
          <div className="min-w-0 max-w-2xl">
            <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
              Project 1M · the Wall of Yeses
            </div>
            <h2 className="mt-1 font-serif text-2xl leading-snug text-ink-900 md:text-3xl">
              Lift up a believer who just said yes.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">
              These are real first names from real countries: new evangelists in their first
              week of following Jesus, when they most need the Body around them. Pray for one
              of them by name right now.
            </p>
          </div>
          <span className="btn btn-primary shrink-0">
            Open the wall
            <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
              →
            </span>
          </span>
        </Link>
      </Reveal>

      <div dir={dir} lang={locale}>
        <ScriptureBand text={<>"{t.closing.quote}"</>} reference={t.closing.ref} />
      </div>
    </>
  );
}

/* ── Doors ───────────────────────────────────────────────────────── */

function DoorGrid({ items }: { items: NavItem[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <Reveal key={item.href} delay={Math.min(i, 5) * 50}>
          <LinkCard
            href={item.href}
            title={item.title}
            desc={item.desc}
            glyph={item.glyph}
            badge={item.badge}
            className="h-full"
          />
        </Reveal>
      ))}
    </div>
  );
}

/** Today's nation, large, beside the other three ways to pray for the world. */
function WorldDoors({ items }: { items: NavItem[] }) {
  const now = useToday();
  const today = todaysNation(now);
  const rest = items.filter((i) => i.href !== "/pray/nations");

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <Reveal>
        <Link
          href="/pray/nations"
          className="card card-hover group flex h-full flex-col overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/25"
        >
          <div className="relative aspect-[16/8] overflow-hidden">
            <NationFlag
              iso={today.iso}
              alt={`Flag of ${today.name}`}
              width={640}
              className="absolute inset-0 h-full w-full"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/5 to-black/80"
            />
            <div className="absolute left-5 top-4 text-[10px] font-medium uppercase tracking-[0.2em] text-white/90">
              Today's nation
            </div>
            <div className="absolute bottom-4 left-5 right-5">
              <div className="font-serif text-3xl leading-none text-white md:text-4xl">{today.name}</div>
              <div className="mt-1.5 text-xs text-white/75">{nationRegions[today.region]}</div>
            </div>
          </div>
          <div className="flex flex-1 flex-col p-5 md:p-6">
            <ul className="space-y-2">
              {today.prayer.slice(0, 2).map((p, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-700">
                  <span className="tabular font-serif text-flame-700">{i + 1}.</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-flame-700">
              <span className="link-underline">Open today's full intercession</span>
              <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </div>
        </Link>
      </Reveal>

      <div className="grid content-start gap-3">
        {rest.map((item, i) => (
          <Reveal key={item.href} delay={(i + 1) * 60}>
            <LinkCard
              href={item.href}
              title={item.title}
              desc={item.desc}
              glyph={item.glyph}
              badge={item.badge}
            />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

/** Hero aside: the nation the whole site is praying for today. */
function TodaysNationPanel() {
  const now = useToday();
  const today = todaysNation(now);
  const day = rotationCycleDay(now);

  return (
    <Link
      href="/pray/nations"
      className="surface-night group relative block overflow-hidden rounded-[2rem] border shadow-lift transition-[border-color] duration-300 hover:border-[rgb(var(--gold)/0.6)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-flame-500/30"
    >
      <div className="relative aspect-[16/9] overflow-hidden">
        <NationFlag
          iso={today.iso}
          alt={`Flag of ${today.name}`}
          width={640}
          className="absolute inset-0 h-full w-full"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-[rgb(var(--night))]" />
        <div className="absolute left-6 top-5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/90">
          Day {day} · Praying for the Nations
        </div>
      </div>
      <div className="relative -mt-12 p-6 pt-0 md:p-8 md:pt-0">
        <div className="font-serif text-4xl leading-none text-white">{today.name}</div>
        <div className="mt-2 text-xs text-white/65">{nationRegions[today.region]}</div>
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-white/75">{today.prayer[0]}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[rgb(var(--gold-bright))]">
          Pray for {today.name} today
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}

/* ── Learn to pray ───────────────────────────────────────────────── */

function LordsPrayerView({ t, dir, locale }: { t: PrayerLocale; dir: "ltr" | "rtl"; locale: LocaleCode }) {
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState(0);
  const lines = t.lords.lines;
  const at = Math.min(line, lines.length - 1);
  const current = lines[at];

  return (
    <div className="space-y-4">
      <div dir="ltr">
        <LordsPrayerDiagram />
      </div>

      <NightCard eyebrow={t.lords.headingScriptureRef} className="!p-6 md:!p-8">
        <p lang={locale} className="mt-2 font-serif text-2xl leading-snug text-white md:text-3xl">
          {t.lords.headingScripture}
        </p>
        <p lang={locale} className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75">
          {t.lords.headingTagline}
        </p>
        <button type="button" onClick={() => setOpen(true)} className="btn btn-primary mt-6" dir="ltr">
          {at > 0 ? "Continue, one line at a time" : "Pray it, one line at a time"}
          <span aria-hidden>→</span>
        </button>
      </NightCard>

      <ol className="grid gap-3 md:grid-cols-2" lang={locale}>
        {lines.map((l, i) => (
          <li key={i} className="card p-5 md:p-6">
            <div className="flex items-start gap-4">
              <span aria-hidden className="tabular font-serif text-2xl leading-none text-flame-700">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 text-start">
                <h3 className="font-serif text-xl leading-snug text-ink-900">{l.phrase}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-ink-700">{l.meditation}</p>
                <p className="mt-3 text-sm leading-relaxed text-flame-700">
                  <span className="me-2 text-xs font-medium uppercase tracking-[0.18em]">
                    {t.lords.prayNowLabel}
                  </span>
                  {l.prompt}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <PracticeFocus
        open={open}
        practice={t.modes.lords}
        glyph="hands"
        steps={lines.map((l) => l.phrase)}
        index={at}
        onIndex={setLine}
        onLeave={() => setOpen(false)}
        onFinish={() => {
          setOpen(false);
          setLine(0);
        }}
        finishLabel="Amen"
      >
        <div dir={dir} lang={locale} className="text-start">
          <StepTitle eyebrow={`${at + 1} / ${lines.length}`}>{current.phrase}</StepTitle>
          <p className="mt-6 text-[1.1rem] leading-relaxed text-ink-700">{current.meditation}</p>
          <div className="mt-7 rounded-2xl border border-flame-500/30 bg-flame-50 p-5">
            <div className="text-xs font-medium uppercase tracking-[0.18em] text-flame-700">
              {t.lords.prayNowLabel}
            </div>
            <p className="mt-2 font-serif text-xl leading-snug text-ink-900">{current.prompt}</p>
          </div>
        </div>
      </PracticeFocus>
    </div>
  );
}

function ActsView({ t, dir, locale }: { t: PrayerLocale; dir: "ltr" | "rtl"; locale: LocaleCode }) {
  return (
    <div className="space-y-5">
      <div dir="ltr">
        <ActsPrayerWheel />
      </div>
      <p lang={locale} className="max-w-2xl leading-relaxed text-ink-700">
        {t.acts.intro}
      </p>
      <ol className="grid gap-3 md:grid-cols-2" lang={locale}>
        {t.acts.movements.map((m, i) => (
          <li key={i} className="card p-6">
            <div className="flex items-baseline gap-3">
              <span aria-hidden className="font-serif text-4xl leading-none text-flame-700">
                {m.letter}
              </span>
              <h3 className="font-serif text-2xl text-ink-900">{m.word}</h3>
            </div>
            <p className="mt-3 leading-relaxed text-ink-700">{m.body}</p>
            <ScriptureQuote
              size="sm"
              className={`mt-4 ${dir === "rtl" ? "border-r-2 pr-4" : "border-l-2 pl-4"} border-flame-500/60`}
              text={m.scripture}
              reference={m.reference}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function WorldView() {
  const now = useToday();
  const todayIndex = todaysRegionIndex(now);
  const today = worldPrayer[todayIndex];
  return (
    <div dir="ltr" lang="en" className="space-y-6">
      <div className="card p-6 md:p-8">
        <div className="eyebrow">Today's focus</div>
        <h3 className="mt-1 font-serif text-3xl text-ink-900">{today.region}</h3>
        <p className="mt-1 italic text-ink-500">{today.focus}</p>
        <ul className="mt-5 space-y-3">
          {today.pray.map((p) => (
            <li key={p} className="flex gap-3 leading-relaxed text-ink-800">
              <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-flame-500" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs text-ink-500">
          “Pray for the world” is in English only for now. Regional translations will come with
          the Q2 daily-rhythm release.
        </p>
      </div>

      <div>
        <div className="eyebrow mb-3 !text-ink-500">All eight regions, one to pray through each day</div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {worldPrayer.map((r, i) => (
            <li
              key={r.region}
              aria-current={i === todayIndex ? "true" : undefined}
              className={`rounded-2xl border p-4 ${
                i === todayIndex ? "border-flame-500/60 bg-flame-50" : "border-ink-200 bg-card-subtle"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-serif text-[1.05rem] text-ink-900">{r.region}</span>
                {i === todayIndex && (
                  <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">Today</span>
                )}
              </div>
              <div className="mt-0.5 text-xs italic leading-relaxed text-ink-500">{r.focus}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
