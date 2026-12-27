import ApostlesConstellation from "@/components/ApostlesConstellation";
import { TWELVE } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import { PageHero } from "@/components/ui/Tile";
import { Page, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "The Twelve — Scripture Theory",
  description:
    "The twelve apostles Jesus called, with what Scripture and trustworthy tradition tell us about each man's background, calling, and end.",
};

export default function ApostlesPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Library · Seen & drawn"
        title="The"
        titleAccent="Twelve"
        intro={
          <>
            Jesus appointed twelve ordinary men, most of them Galileans, as apostles "{bible("Mark 3:14 WEB | that they … send them out")}" (Mark 3:14, WEB). Their names are
            listed in Matthew 10, Mark 3, Luke 6, and Acts 1. The Spirit then used them to lay the
            foundation of a church that now spans the earth.
          </>
        }
      />

      <div className="mt-10 md:mt-12">
        <ApostlesConstellation />
      </div>

      <Section eyebrow="The roll" title="All twelve, in the order of the lists">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TWELVE.map((a, i) => (
            <li key={a.id} className="card reveal flex flex-col p-5">
              <div className="flex items-baseline gap-3">
                <span className="tabular font-serif text-xl text-flame-700">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-serif text-xl leading-snug text-ink-900">{a.name}</h3>
              </div>
              {a.also && <p className="mt-0.5 text-sm italic text-flame-700">also: {a.also}</p>}
              <p className="mt-3 text-sm leading-relaxed text-ink-800">{a.background}</p>
              <p className="mt-2 text-sm italic leading-relaxed text-ink-600">{a.endTradition}</p>
              <p className="mt-auto pt-3 text-sm">
                <RefLink reference={a.ref} className="font-medium text-flame-700" />
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <aside className="card-subtle reveal mt-12 p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">A note on tradition</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-ink-700">
          What we know about the apostles' lives after Pentecost comes partly from Scripture and
          partly from early Christian writings (Eusebius, Irenaeus, traditions preserved across
          various regional churches). Where Scripture is silent, tradition is offered here as
          tradition, not as Scripture. It is the church's living memory of where these men
          carried the gospel and where many of them died for it.
        </p>
      </aside>
    </Page>
  );
}
