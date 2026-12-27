import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import HomeToday from "@/components/home/HomeToday";
import HomeRooms from "@/components/home/HomeRooms";
import HomeLive from "@/components/home/HomeLive";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import PersonalWelcome from "@/components/PersonalWelcome";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { ScriptureBand } from "@/components/ui/kit";
import { getTodayData } from "@/lib/today-data";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


// Today's verse + today's nation are rendered server-side here,
// so rebuild hourly to track the day-of-year rotation. Computing
// the daily primitives on the server keeps the heavy editorial
// modules (nations / catechism / bible seed / memory / persecuted)
// out of the client bundle.
export const revalidate = 3600;

const GOSPEL_LINES = ["Christ died for our sins.", "He was buried.", "He rose on the third day.", "He was seen."];

const PROMISES: { glyph: GlyphId; title: string; body: string; href: string }[] = [
  {
    glyph: "heart",
    title: "Free, with no paid tier",
    body: "The Bible, prayer and all the practices are open to any believer, anywhere.",
    href: "/give",
  },
  {
    glyph: "shield",
    title: "No ads or trackers",
    body: "Nothing here is selling your attention. Read what we never collect.",
    href: "/privacy",
  },
  {
    glyph: "key",
    title: "Private by default",
    body: "Your prayers and progress stay on your device unless you turn on sync, and your Secret Place journal never leaves it.",
    href: "/privacy",
  },
  {
    glyph: "download",
    title: "Yours to keep",
    body: "You can install it like an app, and pages you have already opened will still load when the signal drops.",
    href: "/help",
  },
];

export default function HomePage() {
  const today = getTodayData();

  return (
    <>
      <HomeHero />

      <PersonalWelcome />

      {/* Everything about today in one band: the season and the hour's nudge beside the living panel */}
      <HomeToday today={today}>
        <SeasonBanner variant="strip" />
        <DailyRhythmReminder variant="strip" />
      </HomeToday>

      <HomeRooms />

      {/* The ONE Gospel — single, calm, unmissable */}
      <section className="surface-night relative isolate overflow-hidden border-y">
        <span aria-hidden className="night-wash" />
        <div className="relative mx-auto max-w-3xl px-5 py-24 text-center md:py-32">
          <div className="reveal text-[11px] font-medium uppercase tracking-[0.24em] text-[rgb(var(--gold-bright))]">
            The one Gospel · 1 Corinthians 15:3–8
          </div>
          <p className="mt-8 font-serif text-3xl leading-snug text-white md:text-5xl md:leading-[1.2]">
            {GOSPEL_LINES.map((line, i) => (
              <span key={line} className="reveal block" style={{ ["--reveal-delay" as string]: `${120 + i * 140}ms` }}>
                {line}
              </span>
            ))}
            <span
              className="reveal gradient-gold mt-2 block"
              style={{ ["--reveal-delay" as string]: `${120 + GOSPEL_LINES.length * 140}ms` }}
            >
              He is alive, and He is Lord.
            </span>
          </p>
          <div className="reveal mt-12 flex flex-wrap justify-center gap-3" style={{ ["--reveal-delay" as string]: "800ms" }}>
            <Link href="/gospel" className="btn btn-primary btn-lg">
              Read the Gospel <span aria-hidden>→</span>
            </Link>
            <Link href="/new-believer" className="btn btn-night btn-lg">
              Just said yes?
            </Link>
          </div>
        </div>
      </section>

      <div className="pt-20 md:pt-28">
        <HomeLive today={today} />
      </div>

      {/* How this place is built */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28" aria-labelledby="promises-title">
        <div className="reveal max-w-2xl">
          <div className="eyebrow">Our promises</div>
          <h2 id="promises-title" className="mt-2 font-serif text-4xl leading-tight tracking-tight text-ink-900 md:text-5xl">
            Nothing here wants anything from you.
          </h2>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p, i) => (
            <li key={p.title} className="reveal" style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}>
              <Link href={p.href} className="card card-hover group flex h-full flex-col p-6">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-flame-50 text-flame-700 transition-colors duration-300 group-hover:bg-flame-600 group-hover:text-[rgb(var(--on-flame))]">
                  <Glyph id={p.glyph} size={20} strokeWidth={1.6} />
                </span>
                <span className="mt-5 font-serif text-xl leading-snug text-ink-900">{p.title}</span>
                <span className="mt-2 text-sm leading-relaxed text-ink-600">{p.body}</span>
              </Link>
            </li>
          ))}
        </ul>

        <ScriptureBand
          text={<>&ldquo;{bible("John 12:32")}&rdquo;</>}
          reference="John 12:32"
          eyebrow="Jesus"
        >
          <Link href="/start" className="btn btn-primary">
            Start where I am
          </Link>
          <Link href="/explore" className="btn btn-night">
            Explore everything
          </Link>
        </ScriptureBand>
      </section>
    </>
  );
}
