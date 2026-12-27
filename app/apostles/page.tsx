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
  title: "The twelve apostles — ScriptureID",
  description: "The twelve apostles Jesus called, with what Scripture and tradition tell us about each one.",
};

export default function ApostlesPage() {
  return (
    <Page width="wide">
      <PageHero
        title="The twelve apostles"
        intro="Read about each of the twelve men Jesus chose."
      />

      <div className="mt-10 md:mt-12">
        <ApostlesConstellation />
      </div>

      <Section eyebrow="The roll" title="The twelve">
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
