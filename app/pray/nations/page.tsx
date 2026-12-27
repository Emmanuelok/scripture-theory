import { nations, regions, rotationCycleDay, todaysNation, NATION_CYCLE_LENGTH } from "@/data/nations";
import { nativeNameFor } from "@/data/nations-native";
import NationsToday from "@/components/calendar/NationsToday";
import NationsDirectory from "@/components/NationsDirectory";
import NationsRhythm from "@/components/NationsRhythm";
import NationsTriptych from "@/components/NationsTriptych";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "A country a day — ScriptureID",
  description: "Pray for one country each day, until every country has been prayed for. Then the round starts again.",
};

// Today-keyed content (todaysNation, rotationCycleDay) — rebuild hourly so
// the daily rotation reflects the actual UTC day, not the build day.
export const revalidate = 3600;

export default function NationsPage() {
  const nation = todaysNation();
  const now = Date.now();
  const days = [-1, 0, 1].map((n) => {
    const at = new Date(now + n * 86_400_000);
    return { key: at.toISOString().slice(0, 10), nation: todaysNation(at), day: rotationCycleDay(at) };
  });

  // Only what the directory shows is sent to the browser for all the nations.
  const directory = nations.map((n) => ({
    iso: n.iso,
    name: n.name,
    native: nativeNameFor(n.iso),
    region: n.region,
  }));
  const regionList = Object.entries(regions).map(([id, label]) => ({ id, label }));

  return (
    <Page>
      <PageHero
        title="Pray for a country"
        intro={`One country a day, ${nations.length} in all. Open this page and pray for today's.`}
        scripture={bible("Psalm 2:8")}
        scriptureRef="Psalm 2:8"
        actions={
          <>
            <a href="#today" className="btn btn-primary">
              Pray for today&rsquo;s nation
            </a>
            <a href="#all" className="btn btn-outline">
              Find a nation
            </a>
          </>
        }
      />

      <div id="today" className="mt-12 scroll-mt-24 space-y-4">
        <NationsToday days={days} />
        <NationsRhythm />
      </div>

      <Section eyebrow="The rotation" title="Who we're praying for this week">
        <NationsTriptych />
      </Section>

      <Section
        id="all"
        eyebrow="Every nation"
        title="Find a nation to pray for"
        intro="Each has its own page, with prayer points for its people, its church and those in authority."
      >
        <NationsDirectory items={directory} regions={regionList} todayIso={nation.iso} />
      </Section>

      <Tile
        size="wide"
        tone="dark"
        eyebrow="How the rotation works"
        title="How it works"
        sub={`Each day of the cycle lifts up a different country by name, with prayer points written for its situation. It runs through ${nations.length} nations in ${nations.length} days and then begins again.`}
        glyph={<Glyph id="globe" size={120} />}
        className="mt-16"
      />
    </Page>
  );
}
