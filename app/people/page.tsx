import Link from "next/link";
import HowRelated from "@/components/people/HowRelated";
import PeopleFinder from "@/components/people/PeopleFinder";
import Name from "@/components/people/Name";
import { Arch } from "@/components/ui/Glass";
import { Page, Section } from "@/components/ui/kit";
import { PageHero } from "@/components/ui/Tile";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";
import { lineOf, PEOPLE_CREDIT, world } from "@/lib/server/bible/people";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Everyone in the Bible — ScriptureID",
  description: "Three thousand people, each with a window, a family and every verse that names them. See how any two of them are related.",
};

export default async function PeoplePage() {
  const { people } = await world();
  const line = (await lineOf("jesus")).reverse();
  return (
    <Page width="wide">
      <PageHero title="Everyone" titleAccent="in the Bible" intro={`${people.length.toLocaleString("en")} people. Each has a window, a family, and every verse that names them.`} window="who/miriam" scripture={bible("Isaiah 43:1 | I have called … are Mine!")} scriptureRef="Isaiah 43:1" />

      <Section title="Adam to Jesus" intro={`${line.length} windows, father to son, as Matthew 1, 1 Chronicles and Genesis list them. Luke 3 follows another son of David, Nathan.`} className="!mt-10 md:!mt-14">
        <ol className="people-line nave" data-theme="dark" tabIndex={0} aria-label="From Adam to Jesus">
          {line.map((p) => (
            <li key={p.s}><Link href={`/people/${p.s}`} className="person"><Arch name={p.s === "jesus" ? "jesus" : `who/${p.s}`} /><Name n={p.n.replace(/,.*/, "")} /></Link></li>
          ))}
        </ol>
      </Section>

      <Section id="related" title="How are they related?" intro="Choose any two people. The windows between them light up.">
        <HowRelated />
      </Section>

      <Section id="find" title="Find someone">
        <PeopleFinder />
      </Section>

      <p className="mt-12 max-w-2xl text-base leading-relaxed text-ink-600">
        <a className="link-underline" href={PEOPLE_CREDIT.link} target="_blank" rel="noopener noreferrer">{PEOPLE_CREDIT.text}</a> The windows are drawn by us from each name. Nobody knows their faces, so none is shown.
      </p>
    </Page>
  );
}
