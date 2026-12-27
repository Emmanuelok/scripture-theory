import { PageHero } from "@/components/ui/Tile";
import TodayDashboard from "@/components/TodayDashboard";
import { verseOfTheDay } from "@/data/daily-verses";
import { Page } from "@/components/ui/kit";

export const metadata = {
  title: "Today — ScriptureID",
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
      <PageHero
        title="Today's reading and prayer, chosen for you"
        intro="Three things for today, shaped for where you are with Jesus. No streaks, no shame."
      />

      <TodayDashboard memoryVerse={verseOfTheDay()} />
    </Page>
  );
}
