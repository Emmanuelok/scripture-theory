import Link from "next/link";
import ChurchFinderWizard from "@/components/ChurchFinderWizard";
import MyIntroRequests from "@/components/MyIntroRequests";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Page, Section } from "@/components/ui/kit";
import { Glyph } from "@/components/ui/Glyph";
import { ExternalIcon } from "@/components/library/icons";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "One Body — Scripture Theory",
  description:
    "Answer three questions to find a local Christian church anywhere on earth. We show you churches near you from OpenStreetMap, the same open data used by Apple Maps and Wikipedia, and we never invent listings.",
};

const PRINCIPLES = [
  {
    glyph: "anchor" as const,
    title: "A bridge to your local church",
    sub: "Scripture Theory aims to be the second-most-used Christian tool in your life, because your local church always comes first.",
  },
  {
    glyph: "globe" as const,
    title: "Every listing is real",
    sub: "The churches we show all come from OpenStreetMap, the world's open, community-edited map. We will never mislead you with made-up listings.",
  },
  {
    glyph: "compass" as const,
    title: "Answer three questions",
    sub: "We ask where you are, how far you can travel, and which tradition you'd like to start with. You can widen any of these from the results screen.",
  },
  {
    glyph: "shield" as const,
    title: "Verify before you visit",
    sub: "Each result links to Google Maps, the church's website, and the OpenStreetMap source. Confirm details with the church directly.",
  },
];

export default function ConnectPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="One Body"
        title="Jesus has one Church,"
        titleAccent="and there is a place for you in it."
        intro="The Christian life is not lived alone. Jesus prayed that His people would be one, and He has a local body of believers near you. Answer three short questions and we'll find the churches that match, anywhere on earth."
        scripture={bible("John 17:21 | that all … be one || so that … sent Me")}
        scriptureRef="John 17:21"
      />

      <section aria-label="Find a church near you" className="mx-auto mt-12 max-w-4xl md:mt-14">
        <ChurchFinderWizard />
        <MyIntroRequests className="mt-6" />
      </section>

      <Section eyebrow="Four principles we never break" title="How we do this">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p) => (
            <Tile
              key={p.title}
              title={p.title}
              sub={p.sub}
              glyph={<Glyph id={p.glyph} size={48} />}
            />
          ))}
        </div>
      </Section>

      {/* Pastor's lane — featured CTA */}
      <Tile
        size="wide"
        tone="dark"
        eyebrow="For pastors"
        title={
          <>
            Pastor of a local church?{" "}
            <span className="text-[rgb(var(--gold-bright))]">Help us send your sheep home.</span>
          </>
        }
        sub="We show every Christian church that OpenStreetMap has tagged. If your church is missing or its details are out of date, edit it on OpenStreetMap and the change reaches us automatically. You can also claim your church on Scripture Theory so newcomers in your city can be introduced to you."
        glyph={<Glyph id="house" size={120} />}
        className="mt-16"
      >
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/connect/claim" className="btn btn-primary">
            Claim your church
          </Link>
          <Link href="/connect/dashboard" className="btn btn-night">
            Preview the dashboard
          </Link>
          <a
            href="https://www.openstreetmap.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-night"
          >
            Edit on OpenStreetMap
            <ExternalIcon size={14} />
          </a>
        </div>
      </Tile>

      <p className="mx-auto mt-12 max-w-xl text-center text-xs leading-relaxed text-ink-500">
        Data: © OpenStreetMap contributors (ODbL). Geocoding: Nominatim · OpenStreetMap. We pass your
        location only to public OpenStreetMap services, and we never sell or store it.
      </p>
    </Page>
  );
}
