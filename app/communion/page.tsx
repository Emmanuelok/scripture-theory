import { Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import PracticeShell from "@/components/practice/PracticeShell";
import CommunionLiturgy from "@/components/CommunionLiturgy";
import { NightCard } from "@/components/practice/parts";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Lord's Supper at home — ScriptureID",
  description: "A simple guide to taking the Lord's Supper at home when you cannot gather with your church.",
};

const FAQS = [
  {
    q: "Can I take communion alone?",
    a: "The New Testament pattern is the gathered body. But Scripture does not forbid a believer cut off from the body (by illness, persecution, distance) from remembering the Lord. Do so with reverence, and get to the gathered church as soon as you can.",
  },
  {
    q: "Does it have to be wine?",
    a: `Scripture says 'the cup' and '${bible("Mark 14:25 | the fruit … the vine")}.' Grape juice is appropriate, especially with children present or for those in recovery.`,
  },
  {
    q: "Does it have to be unleavened bread?",
    a: "Jesus instituted the Supper at Passover (with unleavened bread). Most traditions today use ordinary bread, and either is faithful.",
  },
  {
    q: "Can children take it?",
    a: "Traditions differ. Some baptize and commune infants; others wait for credible profession of faith. Follow your church's practice. If you have none, err on the side of teaching the child the meaning first.",
  },
  {
    q: "What about non-believers in the home?",
    a: "Invite them to read and listen. The Supper is for them too once they trust Christ, but taking the cup as a sign of trust before that trust exists empties the sign.",
  },
  {
    q: "Do I need to be ordained?",
    a: "Traditions differ sharply on this, and we won't try to settle it here. In a household where there is no other option, follow Scripture and your conscience, and gather with the church again as soon as you can.",
  },
];

export default function CommunionPage() {
  return (
    <PracticeShell
      title="The Lord's Supper at home"
      intro="The Lord's Supper belongs with the gathered church. Sometimes illness, distance or persecution keeps you from it. This is a simple way to take it at home."
      scripture={bible("1 Corinthians 11:26")}
      scriptureRef="1 Corinthians 11:26"
      facts={{
        shape: "Seven steps",
        time: "Fifteen minutes",
        restsOn: "1 Corinthians 11:23–26",
        keeps: "Nothing is recorded",
      }}
      begin="Begin at the table"
      closing={{
        text: <>&ldquo;{nested(bible("1 Corinthians 11:26 | ^you proclaim … He comes"))}&rdquo;</>,
        reference: "1 Corinthians 11:26",
      }}
    >
      {/* Pastoral word — first */}
      <NightCard
        glass="wheat"
        eyebrow="A pastoral word, first"
        title={
          <>
            Take the Lord&rsquo;s Supper with your church when you can
            
          </>
        }
      >
        <p className="mt-4 max-w-2xl leading-relaxed text-white/75">
          Christian traditions differ on who may preside, who may receive, and what happens at the
          table. If you have a local church, ask your pastor first. If you do not, or you cannot,
          what follows is drawn straight from Scripture and the prayers the global church has
          prayed for centuries.
        </p>
      </NightCard>

      <div className="mt-12">
        <CommunionLiturgy />
      </div>

      {/* FAQs */}
      <section className="reveal mt-16">
        <h2 className="mb-5 font-serif text-3xl text-ink-900 md:text-4xl">Questions believers ask</h2>
        <div className="space-y-3">
          {FAQS.map((f, i) => (
            <details
              key={f.q}
              className="group overflow-hidden rounded-2xl border border-ink-200 bg-card"
              open={i === 0}
            >
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 p-5 transition-colors hover:bg-card-subtle [&::-webkit-details-marker]:hidden">
                <span className="font-serif text-lg text-ink-900">{f.q}</span>
                <span aria-hidden className="text-xl text-flame-700 transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="px-5 pb-5">
                <p className="max-w-prose text-sm leading-relaxed text-ink-700">{f.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <Tile
        size="wide"
        tone="flame"
        eyebrow="One Body"
        title="Find a local church"
        sub="The Lord's Supper belongs with the gathered church. Answer three short questions to find churches near you."
        glyph={<Glyph id="house" size={120} />}
        href="/connect"
        className="mt-14"
      />
    </PracticeShell>
  );
}
