import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import HomeToday from "@/components/home/HomeToday";
import HomeRooms from "@/components/home/HomeRooms";
import HomeLive from "@/components/home/HomeLive";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import PersonalWelcome from "@/components/PersonalWelcome";
import { Arch } from "@/components/ui/Glass";
import { ScriptureBand } from "@/components/ui/kit";
import { getTodayData } from "@/lib/today-data";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// Today's verse + today's nation are rendered server-side here,
// so rebuild hourly to track the day-of-year rotation. Computing
// the daily primitives on the server keeps the heavy editorial
// modules (nations / catechism / bible seed / memory / persecuted)
// out of the client bundle.
export const revalidate = 3600;

const GOSPEL_LINES = [
  "Christ died for our sins.",
  "He was buried.",
  "He rose on the third day.",
  "He was seen.",
];

const PROMISES: { title: string; body: string; href: string }[] = [
  {
    title: "Free, with no paid tier",
    body: "The Bible, prayer and all the practices are open to any believer, anywhere.",
    href: "/about",
  },
  {
    title: "No ads or trackers",
    body: "Nothing here is selling your attention. Read what we never collect.",
    href: "/privacy",
  },
  {
    title: "Private by default",
    body: "Your prayers and progress stay on your device unless you turn on sync, and your Secret Place journal never leaves it.",
    href: "/privacy",
  },
  {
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

      {/* The ONE Gospel: single, calm, unmissable */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-32" aria-labelledby="gospel-title">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_21rem] md:gap-20">
          <div>
            <h2
              id="gospel-title"
              className="text-[2.7rem] leading-[1.06] text-ink-900 md:text-[4.4rem]"
            >
              {GOSPEL_LINES.map((line, i) => (
                <span
                  key={line}
                  className="reveal block"
                  style={{ ["--reveal-delay" as string]: `${120 + i * 140}ms` }}
                >
                  {line}
                </span>
              ))}
              <span
                className="reveal mt-3 block text-flame-700"
                style={{ ["--reveal-delay" as string]: `${120 + GOSPEL_LINES.length * 140}ms` }}
              >
                He is alive, and He is Lord.
              </span>
            </h2>
            <p className="reveal mt-6 text-lg text-ink-600">From 1 Corinthians 15:3–8</p>
            <div className="reveal mt-8 flex flex-wrap gap-3">
              <Link href="/gospel" className="btn btn-primary btn-lg">
                Read the Gospel
              </Link>
              <Link href="/new-believer" className="btn btn-outline btn-lg">
                Just said yes?
              </Link>
            </div>
          </div>
          <Arch name="gospel" className="mx-auto w-full max-w-[21rem]" />
        </div>
      </section>

      <div>
        <HomeLive today={today} />
      </div>

      {/* How this place is built */}
      <section className="mx-auto max-w-6xl px-5 py-20 md:py-28" aria-labelledby="promises-title">
        <h2
          id="promises-title"
          className="reveal max-w-2xl text-4xl leading-[1.02] text-ink-900 md:text-6xl"
        >
          Nothing here wants anything from you
        </h2>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map((p) => (
            <li key={p.title} className="reveal">
              <Link href={p.href} className="group block">
                <Arch href={p.href} className="w-24" />
                <span className="mt-4 block font-display text-2xl leading-tight text-ink-900 group-hover:text-flame-700">
                  {p.title}
                </span>
                <span className="mt-2 block leading-relaxed text-ink-600">{p.body}</span>
              </Link>
            </li>
          ))}
        </ul>

        <ScriptureBand
          text={<>&ldquo;{nested(bible("John 12:32"))}&rdquo;</>}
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
