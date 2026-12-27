import NationsToday from "@/components/calendar/NationsToday";
import NationsDirectory from "@/components/NationsDirectory";
import NationsRhythm from "@/components/NationsRhythm";
import NationsTriptych from "@/components/NationsTriptych";
import { MoreLink, Page, ScriptureBand, Section } from "@/components/ui/kit";
import CountryRound from "@/components/world/CountryRound";
import centres from "@/data/nation-centres.json";
import { nations, regions, rotationCycleDay, todaysNation } from "@/data/nations";
import { nativeNameFor } from "@/data/nations-native";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "A country a day — ScriptureID",
  description: "Pray for one country each day, until every country has been prayed for. Then the round starts again.",
};

// The day turns by itself, so this is made again every hour.
export const revalidate = 3600;

export default function NationsPage() {
  const nation = todaysNation(), now = Date.now();
  const days = [-1, 0, 1].map((n) => {
    const at = new Date(now + n * 86_400_000);
    return { key: at.toISOString().slice(0, 10), nation: todaysNation(at), day: rotationCycleDay(at) };
  });
  // Only what the page shows is sent to the browser for all the countries.
  const at = centres as unknown as Record<string, [number, number]>;
  const order = nations.map((n) => ({ iso: n.iso, name: n.name, native: nativeNameFor(n.iso), region: n.region, at: at[n.iso] ?? ([0, 0] as [number, number]) }));
  const regionList = Object.entries(regions).map(([id, label]) => ({ id, label }));

  return (
    <>
      <CountryRound order={order} made={days[1].key} />
      <Page>
        <div id="today" className="mt-2 scroll-mt-24 space-y-4">
          <NationsToday days={days} of={nations.length} />
          <NationsRhythm items={order} />
        </div>

        <Section title="This week" action={<MoreLink href="/pray/live">Pray for situations in the news</MoreLink>}>
          <NationsTriptych />
        </Section>

        <Section id="all" title="All countries" intro="Each country has its own page with things to pray for.">
          <NationsDirectory items={order} regions={regionList} todayIso={nation.iso} />
        </Section>

        <ScriptureBand text={`“${bible("Psalm 2:8")}”`} reference="Psalm 2:8" />
      </Page>
    </>
  );
}
