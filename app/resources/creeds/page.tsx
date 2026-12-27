import { CREEDS } from "@/data/resources/creeds";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand } from "@/components/ui/kit";
import SaveButton from "@/components/ui/SaveButton";
import TrinityShield from "@/components/TrinityShield";
import OnThisPage from "@/components/library/OnThisPage";
import CopyLinkButton from "@/components/library/CopyLinkButton";
import { ExpandAllButton, PrintButton, ReadMore } from "@/components/library/ReadingTools";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "Historic Creeds — Scripture Theory",
  description:
    "Read the Apostles', Nicene, Chalcedonian, and Athanasian creeds, the historic confessions of the worldwide Church.",
};

export default function CreedsPage() {
  const toc = [
    ...CREEDS.map((c) => ({ id: c.slug, label: c.name.replace(/^The\s+/, "").replace(/\s*\(excerpt\)$/, "") })),
    { id: "trinity-shield", label: "The Trinity Shield" },
  ];

  return (
    <Page>
      <PageHero
        eyebrow={`${CREEDS.length} historic creeds`}
        title="The Church's"
        titleAccent="confessions"
        intro="For 1,700 years the worldwide Church (Orthodox, Catholic, Anglican, Reformed, Lutheran, and evangelical) has confessed the same core faith in the words of these creeds. Read them slowly, pray them, and believe them with the saints."
        scripture={bible("2 Timothy 1:13")}
        scriptureRef="2 Timothy 1:13"
        actions={
          <>
            <a href={`#${CREEDS[0].slug}`} className="btn btn-primary">
              Begin with {CREEDS[0].name.replace(/^The\s+/, "the ")}
            </a>
            <PrintButton label="Print the creeds" className="btn btn-outline" />
          </>
        }
      />

      <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <OnThisPage items={toc} title="The creeds">
          <ExpandAllButton />
          <PrintButton />
        </OnThisPage>

        <div className="mt-10 min-w-0 space-y-16 lg:mt-0">
          {CREEDS.map((c, i) => (
            <article key={c.slug} id={c.slug} className="scroll-mt-16 lg:scroll-mt-2">
              <header className="reveal max-w-2xl">
                <div className="eyebrow flex items-center gap-3">
                  <span className="tabular font-serif text-2xl normal-case tracking-normal text-flame-700">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {c.era}
                </div>
                <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">{c.name}</h2>
                <p className="mt-1.5 text-sm text-ink-500">{c.origin}</p>
                <p className="mt-4 font-serif text-lg italic leading-relaxed text-ink-700">{c.why}</p>
              </header>

              <div className="card reveal mt-6 px-6 py-7 md:px-10 md:py-10">
                <ReadMore collapsedHeight={420} more="Read the whole creed" less="Fold it back">
                  <div className="whitespace-pre-wrap font-serif text-[1.12rem] leading-[1.85] text-ink-900 md:text-[1.2rem]">
                    {c.text}
                  </div>
                </ReadMore>
                {c.thanks && <p className="mt-4 text-xs text-ink-500">{c.thanks}</p>}
              </div>

              <div className="no-print mt-4 flex flex-wrap items-center gap-2">
                <CopyLinkButton text={`${c.name}\n\n${c.text}`} label="Copy the text" done={`${c.name} copied`} />
                <CopyLinkButton hash={c.slug} done={`Link to ${c.name} copied`} />
                <SaveButton variant="pill" href={`/resources/creeds#${c.slug}`} title={c.name} section="Library" />
              </div>
            </article>
          ))}

          <section id="trinity-shield" className="scroll-mt-16 lg:scroll-mt-2">
            <div className="reveal max-w-2xl">
              <div className="eyebrow">What the creeds guard</div>
              <h2 className="mt-2 font-serif text-3xl leading-tight text-ink-900 md:text-4xl">The Trinity Shield</h2>
              <p className="mt-3 leading-relaxed text-ink-600">
                Here the same confession is drawn as a diagram. Choose a Person to read what the shield says of Him.
              </p>
            </div>
            <div className="reveal mt-6">
              <TrinityShield />
            </div>
          </section>
        </div>
      </div>

      <ScriptureBand
        text={<>&ldquo;I believe in one holy catholic and apostolic Church.&rdquo;</>}
        reference="from the Nicene Creed"
      />
    </Page>
  );
}
