import Link from "next/link";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import { ScriptureQuote } from "@/components/practice/parts";
import {
  feastOn,
  feastsInYear,
  fmtFeastDate,
  fmtFullDate,
  nextFeastWithin,
  seasonOn,
  SEASONS,
  type FeastId,
} from "@/lib/calendar";
import ChurchYearWheel from "@/components/ChurchYearWheel";
import ScriptureRef from "@/components/ScriptureRef";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "The Christian Year — Scripture Theory",
  description:
    "The shape of the Christian year, from Advent through Christ the King. See today's season and feast, with Scripture, prayer prompts, and practices held in common by the whole Body.",
};

const SEASON_GLYPH: Record<string, GlyphId> = {
  advent: "lamp",
  christmas: "lamp",
  epiphany: "globe",
  "ordinary-pre-lent": "tree",
  lent: "door",
  "holy-week": "cross",
  easter: "flame",
  "pentecost-season": "dove",
  "ordinary-after-pentecost": "tree",
};

const FEAST_GLYPH: Record<FeastId, GlyphId> = {
  "christmas-eve": "lamp",
  christmas: "lamp",
  "epiphany-day": "globe",
  "ash-wednesday": "door",
  "palm-sunday": "wreath",
  "maundy-thursday": "chalice",
  "good-friday": "cross",
  "holy-saturday": "door",
  "easter-day": "flame",
  ascension: "dove",
  "pentecost-day": "dove",
  "trinity-sunday": "wreath",
  "all-saints": "people",
  "christ-the-king": "key",
};

export default function CalendarPage() {
  const now = new Date();
  const today = seasonOn(now);
  const feastToday = feastOn(now);
  const next = nextFeastWithin(now, 60);

  const year = now.getUTCFullYear();
  const thisYearFeasts = feastsInYear(year);
  const upcoming = thisYearFeasts.filter((f) => f.date >= now);
  const past = thisYearFeasts.filter((f) => f.date < now);

  const focus = feastToday ?? today.season;

  return (
    <Page>
      <PageHero
        eyebrow="The Christian year"
        title="Where today falls"
        titleAccent="in the story"
        intro="The Church has always kept time differently, by the life of Christ rather than the calendar's quarters. From the watching of Advent through to Christ the King, every season points to Jesus."
        scripture={bible("Ecclesiastes 3:1")}
        scriptureRef="Ecclesiastes 3:1"
      />

      <div className="mt-10">
        <ChurchYearWheel />
      </div>

      {/* Today's season — featured */}
      <article className="surface-night relative mt-6 overflow-hidden rounded-[2rem] border p-7 shadow-lift md:p-10">
        <span aria-hidden className="night-wash" />
        <Glyph
          id={feastToday ? FEAST_GLYPH[feastToday.id] : SEASON_GLYPH[today.season.id] ?? "flame"}
          size={150}
          strokeWidth={1}
          className="pointer-events-none absolute -right-4 -top-4 hidden text-white/[0.07] md:block"
        />
        <div className="relative">
          <div className="text-[11px] font-medium uppercase tracking-[0.22em] text-[rgb(var(--gold-bright))]">
            {feastToday ? `Feast · ${feastToday.name}` : "Today · " + today.season.name}
          </div>
          <h2 className="mt-3 max-w-3xl text-balance font-serif text-3xl leading-tight text-white md:text-[2.6rem]">
            {feastToday ? feastToday.tagline : today.season.tagline}
          </h2>
          <ScriptureQuote
            tone="night"
            size="sm"
            className="mt-5 max-w-2xl border-l-2 border-[rgb(var(--gold)/0.6)] pl-4"
            text={focus.scripture.text}
            reference={focus.scripture.ref}
          />
          {!feastToday && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/75">{today.season.about}</p>
          )}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                Pray today
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-white/85">
                {today.season.pray.slice(0, 2).map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[rgb(var(--gold-bright))]" />
                    <span className="italic leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5">
              <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                Practice this week
              </div>
              <ul className="mt-2.5 space-y-2 text-sm text-white/85">
                {today.season.practices.slice(0, 2).map((p, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span aria-hidden className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[rgb(var(--gold-bright))]" />
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </article>

      {/* Coming up */}
      {next && (
        <Section
          title="Coming up"
          action={
            <p className="text-sm italic text-ink-500">
              {next.in === 1 ? "Tomorrow" : `${next.in} days from today`}
            </p>
          }
        >
          <div className="card relative overflow-hidden p-6 md:p-8">
            <Glyph
              id={FEAST_GLYPH[next.feast.id]}
              size={72}
              strokeWidth={1.2}
              className="pointer-events-none absolute right-5 top-5 hidden text-flame-700/20 sm:block"
            />
            <div className="eyebrow">{fmtFullDate(next.on)}</div>
            <h3 className="mt-2 font-serif text-2xl leading-tight text-ink-900 md:text-3xl">{next.feast.name}</h3>
            <p className="mt-1 max-w-2xl text-ink-600">{next.feast.tagline}</p>
            <ScriptureQuote
              size="sm"
              className="mt-4 max-w-2xl border-l-2 border-flame-500/60 pl-4"
              text={next.feast.scripture.text}
              reference={next.feast.scripture.ref}
            />
          </div>
        </Section>
      )}

      {/* All seasons */}
      <Section
        title="The full year, season by season"
        action={<p className="text-sm italic text-ink-500">The global Body keeps these seasons in common.</p>}
      >
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {Object.values(SEASONS).map((s) => {
            const isNow = today.season.id === s.id;
            return (
              <li key={s.id}>
                <div
                  aria-current={isNow ? "true" : undefined}
                  className={`relative h-full overflow-hidden rounded-3xl border p-5 md:p-6 ${
                    isNow ? "border-flame-500 bg-flame-50 shadow-soft" : "border-ink-200 bg-card"
                  }`}
                >
                  <Glyph
                    id={SEASON_GLYPH[s.id] ?? "flame"}
                    size={44}
                    className={`pointer-events-none absolute right-4 top-4 ${
                      isNow ? "text-flame-700/50" : "text-flame-700/20"
                    }`}
                  />
                  <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-flame-700">
                    {isNow ? "Now" : s.color}
                  </div>
                  <h3 className="mt-1 pr-12 font-serif text-xl text-ink-900">{s.name}</h3>
                  <p className="mt-0.5 pr-12 text-xs italic text-ink-500">{s.tagline}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-700">{s.about}</p>
                  <div className="mt-3 text-[11px] text-ink-500">
                    Anchor: <ScriptureRef reference={s.scripture.ref} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* The feast list for this year */}
      <Section title={`Feasts in ${year}`}>
        <ol className="space-y-2">
          {[...upcoming, ...past].map((f) => {
            const isToday = feastToday?.id === f.id;
            // Past feasts are set back with a dashed outline, never by fading the text.
            const isPast = f.date < now && !isToday;
            return (
              <li
                key={f.id}
                aria-current={isToday ? "date" : undefined}
                className={`flex items-start gap-4 rounded-2xl border p-4 md:p-5 ${
                  isToday
                    ? "border-flame-500 bg-flame-50"
                    : isPast
                    ? "border-dashed border-ink-200 bg-transparent"
                    : "border-ink-200 bg-card shadow-soft"
                }`}
              >
                <div
                  className={`w-[4.5rem] shrink-0 text-center md:w-20 ${
                    isToday ? "text-flame-700" : isPast ? "text-ink-600" : "text-ink-900"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-[0.16em]">
                    {fmtFeastDate(f.date).split(",")[0]}
                  </div>
                  <div className="mt-0.5 font-serif text-xl md:text-2xl">
                    {f.date.toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      timeZone: "UTC",
                    })}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="font-serif text-lg text-ink-900">{f.feast.name}</h3>
                    {isToday && (
                      <span className="rounded-full bg-flame-600 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[rgb(var(--on-flame))]">
                        Today
                      </span>
                    )}
                    {isPast && (
                      <span className="rounded-full border border-ink-200 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ink-600">
                        Past
                      </span>
                    )}
                  </div>
                  <p className="text-sm italic text-ink-600">{f.feast.tagline}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-500">
                    {f.feast.scripture.text}
                    <span className="text-flame-700"> · {f.feast.scripture.ref}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* Where the season is prayed and practised */}
      <div className="mt-16 grid gap-3 md:grid-cols-2">
        <Tile
          href="/hours"
          eyebrow="Pray with the Church"
          title="The Daily Office"
          sub="Morning, midday, evening, and night prayer, kept by the worldwide Body through every season."
          glyph={<Glyph id="hours" size={48} />}
          className="md:!col-span-1"
        />
        <Tile
          href="/practices"
          eyebrow="Old paths"
          title="Practices for this season"
          sub="Match a practice to the day. Lent calls for fasting, Eastertide for hymns, and Ordinary Time for the slow walk."
          glyph={<Glyph id="rule" size={48} />}
          className="md:!col-span-1"
        />
      </div>

      <ScriptureBand
        text={`“${bible("Hebrews 13:8")}”`}
        reference="Hebrews 13:8"
      />

      <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-ink-500">
        Dates follow the Western (Gregorian) computus. Eastern Orthodox dating differs in some
        years; we honor that family of the Body but do not yet show their calendar.{" "}
        <Link href="/about" className="link-underline hover:text-flame-700">
          About this site
        </Link>
        .
      </p>
    </Page>
  );
}
