import WorldPrayer from "@/components/world/WorldPrayer";
import { MoreLink, Page, Section } from "@/components/ui/kit";
import centres from "@/data/nation-centres.json";
import { persecutedNations } from "@/data/persecuted";
import { prayerOf } from "@/data/situation-prayers";
import type { SituationToPray } from "@/lib/server/world-now";

export const metadata = {
  title: "Pray for the world — ScriptureID",
  description: "News from around the world on a globe, with a prayer for each situation.",
};

/** What stands in the list when no news can be reached: the countries where Christians suffer most. */
const standing: SituationToPray[] = persecutedNations.map((n) => {
  const [lng, lat] = (centres as unknown as Record<string, [number, number]>)[n.iso] ?? [0, 0];
  return { id: `${n.iso}-persecution`, iso: n.iso, country: n.name, region: null, kind: "persecution", at: 0, lat, lng, title: `Pray for Christians in ${n.name}`, say: n.context, reports: [], weight: 3, label: "Persecuted believers", why: "", verses: [n.scripture], points: n.prayerPoints, prayer: prayerOf("persecution", n.name) };
});

export default function PrayForTheWorldPage() {
  return (
    <>
      <WorldPrayer standing={standing} />
      <Page>
        <Section title="Where this comes from" className="!mt-14" action={<MoreLink href="/pray/nations">Pray for today&rsquo;s country</MoreLink>}>
          <div className="max-w-2xl space-y-4 leading-relaxed text-ink-700">
            <p>The headlines come from BBC News, Al Jazeera, NPR, UN News, International Christian Concern, Morning Star News and Mission Network News. Each one links to its report. They are updated every ten minutes. Rules sort them by place and by need, so a report can sometimes be in the wrong place.</p>
            <p>Disaster alerts come from the Global Disaster Alert and Coordination System of the United Nations and the European Commission, and outbreaks come from the World Health Organization. Use this page to pray, not to make decisions. For your safety, follow the alerts in your own country.</p>
            <p>When you press &ldquo;I prayed&rdquo;, we add one to today&rsquo;s number for that situation. We do not record who you are.</p>
            <p>The map is from Natural Earth.</p>
          </div>
        </Section>
      </Page>
    </>
  );
}
