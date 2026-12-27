import Link from "next/link";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import { Arch, Pane } from "@/components/ui/Glass";
import { FEAST_WINDOW, SEASON_WINDOW } from "@/lib/pictures";
import { ScriptureQuote } from "@/components/practice/parts";
import {
  feastsInYear,
  fmtFeastDate,
  fmtFullDate,
  seasonOn,
  SEASONS,
  type FeastId,
} from "@/lib/calendar";
import ChurchYearWheel from "@/components/ChurchYearWheel";
import YearToday from "@/components/calendar/YearToday";
import { ComingUp, SeasonToday } from "@/components/calendar/SeasonToday";
import ScriptureRef from "@/components/ScriptureRef";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const revalidate = 3600;

export const metadata = {
  title: "The Christian Year — ScriptureID",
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
  const made = now.toISOString().slice(0, 10);
  const today = seasonOn(now);

  const year = now.getUTCFullYear();
  const thisYearFeasts = feastsInYear(year);
  const upcoming = thisYearFeasts.filter((f) => f.date >= now);
  const past = thisYearFeasts.filter((f) => f.date < now);

  return (
    <Page>
      <PageHero
        eyebrow="The Christian year"
        title="Where today falls"
        titleAccent="in the story"
        intro="The Church keeps time by the life of Christ, from the watching of Advent to Christ the King."
        scripture={bible("Ecclesiastes 3:1")}
        scriptureRef="Ecclesiastes 3:1"
      />

      <div className="mt-10">
        <ChurchYearWheel />
      </div>

      <SeasonToday made={made} />

      <YearToday made={made} />

      <ComingUp made={made} />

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
                  className={`h-full overflow-hidden border ${
 isNow ? "border-flame-500 bg-flame-50 " : "border-ink-200 bg-card"
 }`}
                >
                  <Pane name={SEASON_WINDOW[s.id] ?? "calendar"} className="aspect-[16/9]" />
                  <div className="p-5 md:p-6">
                    <div className="text-[15px] font-medium text-flame-700">{isNow ? "Now" : s.color}</div>
                    <h3 className="mt-1 font-display text-2xl leading-tight text-ink-900">{s.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-ink-700">{s.about}</p>
                    <div className="mt-3 text-[15px] text-ink-600">
                      <ScriptureRef reference={s.scripture.ref} />
                    </div>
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
            const isToday = f.date.toISOString().slice(0, 10) === now.toISOString().slice(0, 10);
            // Past feasts are set back with a dashed outline, never by fading the text.
            const isPast = f.date < now && !isToday;
            return (
              <li
                key={f.id}
                aria-current={isToday ? "date" : undefined}
                className={`flex items-stretch gap-4 border pr-4 md:gap-6 md:pr-6 ${
 isToday
 ? "border-flame-500 bg-flame-50"
 : isPast
 ? "border-dashed border-ink-200 bg-transparent"
 : "border-ink-200 bg-card "
 }`}
              >
                <Pane name={FEAST_WINDOW[f.feast.id] ?? "calendar"} className="w-20 shrink-0 md:w-32" />
                <div
                  className={`w-[4.5rem] shrink-0 self-center text-center md:w-20 ${
                    isToday ? "text-flame-700" : isPast ? "text-ink-600" : "text-ink-900"
                  }`}
                >
                  <div className="text-sm">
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
                <div className="min-w-0 flex-1 py-4 md:py-6">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="font-display text-xl md:text-2xl text-ink-900">{f.feast.name}</h3>
                    {isToday && (
                      <span className="bg-flame-600 px-2 py-0.5 text-sm font-medium text-[rgb(var(--on-flame))]">
                        Today
                      </span>
                    )}
                    {isPast && (
                      <span className="border border-ink-200 px-2 py-0.5 text-sm text-ink-600">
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
          sub="Morning, midday, evening and night, with psalms that change every day."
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
        The seasons above follow the Western year. Dates are worked out on this page by the
        churches&rsquo; own rules, and a local church may keep a feast on another day.{" "}
        <Link href="/about" className="link-underline hover:text-flame-700">
          About this site
        </Link>
        .
      </p>
    </Page>
  );
}
