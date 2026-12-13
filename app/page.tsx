import Link from "next/link";
import HomeHero from "@/components/HomeHero";
import HomeToday from "@/components/home/HomeToday";
import HomeRooms from "@/components/home/HomeRooms";
import HomeLive from "@/components/home/HomeLive";
import DailyRhythmReminder from "@/components/DailyRhythmReminder";
import SeasonBanner from "@/components/SeasonBanner";
import PersonalWelcome from "@/components/PersonalWelcome";
import CountUp from "@/components/ui/CountUp";
import { Glyph, type GlyphId } from "@/components/ui/Glyph";
import { ScriptureBand } from "@/components/ui/kit";
import { getTodayData } from "@/lib/today-data";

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
    title: "Free. No paid tier.",
    body: "The Bible, prayer and every practice are open to every believer on earth.",
    href: "/give",
  },
  {
    glyph: "shield",
    title: "No ads. No trackers.",
    body: "Nothing here is selling your attention. Read what we never collect.",
    href: "/privacy",
  },
  {
    glyph: "key",
    title: "Private by default.",
    body: "Your journal, prayers and progress stay on your device unless you turn on sync.",
    href: "/privacy",
  },
  {
    glyph: "download",
    title: "Yours to keep.",
    body: "Install it like an app. Pages you have opened still open when the signal drops.",
    href: "/help",
  },
];

export default function HomePage() {
  const today = getTodayData();

  return (
    <>
      <HomeHero />

      <PersonalWelcome />

      <section className="mx-auto mt-6 max-w-6xl space-y-3 px-5">
        <SeasonBanner variant="strip" />
        <DailyRhythmReminder variant="strip" />
      </section>

      {/* What today holds — it used to sit beside the hero; the hero now stands alone */}
      <HomeToday today={today} />

      {/* What is here, in numbers that are simply true */}
      <section aria-label="At a glance" className="mx-auto mt-14 max-w-6xl px-5">
        <dl className="reveal grid grid-cols-2 gap-y-8 rounded-3xl border border-ink-200 bg-card/70 px-6 py-8 text-center md:grid-cols-4 md:divide-x md:divide-ink-200">
          {(
            [
              [66, "books of the Bible"],
              [1189, "chapters, searchable"],
              [today.nationCycleLength, "nations prayed for by name"],
              [23, "ancient practices"],
            ] as const
          ).map(([n, label]) => (
            <div key={label} className="px-3">
              <dt className="sr-only">{label}</dt>
              <dd>
                <CountUp value={n} className="tabular block font-serif text-4xl text-ink-900 md:text-5xl" />
                <span className="mt-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-ink-500">
                  {label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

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
              He is alive. He is Lord.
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
          <div className="eyebrow">Built differently</div>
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
          text={<>&ldquo;And I, when I am lifted up from the earth, will draw all people to myself.&rdquo;</>}
          reference="John 12:32"
          eyebrow="Jesus"
        >
          <Link href="/start" className="btn btn-primary">
            Shape it to where I am
          </Link>
          <Link href="/explore" className="btn btn-night">
            Explore everything
          </Link>
        </ScriptureBand>
      </section>
    </>
  );
}
