import BeatitudesLadder from "@/components/BeatitudesLadder";
import { BEATITUDES } from "@/components/library/figure-data";
import SermonOnMountSweep from "@/components/SermonOnMountSweep";
import ScriptureRef from "@/components/ScriptureRef";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "The Beatitudes — Scripture Theory",
  description:
    "The eight blessings Jesus pronounced at the opening of the Sermon on the Mount, which together portray life in the kingdom.",
};

export default function BeatitudesPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Library · Seen & drawn"
        title="The"
        titleAccent="Beatitudes"
        intro="Jesus opened the Sermon on the Mount with eight blessings that together portray life in His kingdom. The world counts the rich, the strong, and the unbothered as blessed, but Jesus blesses the broken, the meek, and the hungry. Take your time with each one."
      />

      <div className="mt-10 md:mt-12">
        <BeatitudesLadder />
      </div>

      <Section eyebrow="One by one" title="Read them slowly">
        <ol className="grid gap-4 md:grid-cols-2">
          {BEATITUDES.map((b) => (
            <li key={b.num}>
              <article className="card reveal h-full p-6 md:p-7">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="tabular font-serif text-3xl text-flame-600/60">
                    {String(b.num).padStart(2, "0")}
                  </span>
                  <ScriptureRef
                    reference={b.scripture}
                    className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                  />
                </div>
                <blockquote className="mt-3 font-serif text-xl italic leading-snug text-ink-900 md:text-2xl">
                  &ldquo;{b.text}&rdquo;
                </blockquote>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{b.note}</p>
              </article>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="The whole sermon" title="The sermon the Beatitudes open">
        <SermonOnMountSweep />
      </Section>

      <ScriptureBand
        text={bible("Matthew 5:12 | Rejoice and … in heaven")}
        reference="Matthew 5:12"
      />
    </Page>
  );
}
