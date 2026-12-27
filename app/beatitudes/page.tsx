import BeatitudesLadder from "@/components/BeatitudesLadder";
import { BEATITUDE_WINDOWS } from "@/lib/pictures";
import { BEATITUDES } from "@/components/library/figure-data";
import SermonOnMountSweep from "@/components/SermonOnMountSweep";
import ScriptureRef from "@/components/ScriptureRef";
import { PageHero } from "@/components/ui/Tile";
import { Pane } from "@/components/ui/Glass";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The Beatitudes — ScriptureID",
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
        intro="The world counts the strong as blessed. Jesus blesses the broken, the meek and the hungry."
      />

      <div className="mt-10 md:mt-12">
        <BeatitudesLadder />
      </div>

      <Section eyebrow="One by one" title="Read them slowly">
        <ol className="grid gap-4 md:grid-cols-2">
          {BEATITUDES.map((b) => (
            <li key={b.num}>
              <article className="card reveal grid h-full grid-cols-[6.5rem_minmax(0,1fr)] md:grid-cols-[9rem_minmax(0,1fr)]">
                <Pane name={BEATITUDE_WINDOWS[b.num - 1]} className="h-full" />
                <div className="p-5 md:p-7">
                <div className="flex flex-wrap items-baseline gap-3">
                  <ScriptureRef
                    reference={b.scripture}
                    className="text-[13px] font-semibold"
                  />
                </div>
                <blockquote className="mt-3 font-serif text-xl italic leading-snug text-ink-900 md:text-2xl">
                  &ldquo;{nested(b.text)}&rdquo;
                </blockquote>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-700">{b.note}</p>
                </div>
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
