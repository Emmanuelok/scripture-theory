import { nations, regions, rotationCycleDay, todaysNation, NATION_CYCLE_LENGTH } from "@/data/nations";
import { nativeNameFor } from "@/data/nations-native";
import NationOfTheDay from "@/components/NationOfTheDay";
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
  title: "Praying for the Nations — Scripture Theory",
  description:
    "Each day we pray for one nation, so believers all over the world are praying for the same country on the same day.",
};

// Today-keyed content (todaysNation, rotationCycleDay) — rebuild hourly so
// the daily rotation reflects the actual UTC day, not the build day.
export const revalidate = 3600;

export default function NationsPage() {
  const nation = todaysNation();
  const day = rotationCycleDay();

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
        eyebrow={`Day ${day} of ${NATION_CYCLE_LENGTH} · Praying for the Nations`}
        title="Today the Body of Christ"
        titleAccent="is praying for…"
        intro={`Each day the whole platform prays for one country, with prayer points written for its spiritual, pastoral, and humanitarian situation. The cycle runs through ${nations.length} nations and then begins again. Wherever you are in the world, when you open this page today you are praying with every other believer who opens it.`}
        scripture={bible("Psalm 2:8")}
        scriptureRef="Psalm 2:8"
        actions={
          <>
            <a href="#today" className="btn btn-primary">
              Pray for {nation.name} ↓
            </a>
            <a href="#all" className="btn btn-outline">
              Find a nation
            </a>
          </>
        }
      />

      <div id="today" className="mt-12 scroll-mt-24 space-y-4">
        <NationOfTheDay nation={nation} rotationDay={day} heading="h2" />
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
        title="In time, every nation has its day."
        sub={`Each day of the cycle lifts up a different country by name, with prayer points written for its situation. It runs through ${nations.length} nations in ${nations.length} days and then begins again. Today you are praying for ${nation.name} alongside every other believer who opens this page.`}
        glyph={<Glyph id="globe" size={120} />}
        className="mt-16"
      />
    </Page>
  );
}
