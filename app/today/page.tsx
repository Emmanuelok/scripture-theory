import TodayDashboard from "@/components/TodayDashboard";
import { verseOfTheDay } from "@/data/daily-verses";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Today — Scripture Theory",
  description:
    "Your time with Jesus each day: a chapter to read, a prayer, a region of the world to pray for, and a next step chosen for where you are.",
};

// Belt-and-suspenders: the dashboard is a client component using useToday(),
// but rebuild the page shell hourly too so the SSR'd HTML is fresh for the
// first paint, search engines, and link previews.
export const revalidate = 3600;

export default function TodayPage() {
  return (
    <Page>
      <header className="mb-8 max-w-3xl">
        <div className="eyebrow rise flex items-center gap-2.5">
          <span aria-hidden className="h-px w-7 bg-flame-500/70" />
          Today
        </div>
        <h1
          className="rise mt-3 text-balance font-serif text-4xl leading-tight tracking-tight text-ink-900 md:text-5xl"
          style={{ animationDelay: "60ms" }}
        >
          Today&apos;s reading and prayer, <span className="gradient-text">chosen for you</span>
        </h1>
        <p className="rise mt-4 leading-relaxed text-ink-600" style={{ animationDelay: "120ms" }}>
          You get three things a day, in your language, shaped for where you are with Jesus. There
          are no streaks and no shame here, and no notifications unless you turn them on.
        </p>
      </header>

      <TodayDashboard memoryVerse={verseOfTheDay()} />
    </Page>
  );
}
