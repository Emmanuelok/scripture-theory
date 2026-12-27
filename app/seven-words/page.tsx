import SevenLastWords from "@/components/SevenLastWords";
import ScriptureRef from "@/components/ScriptureRef";
import { LAST_WORDS } from "@/components/library/figure-data";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "The Seven Last Words — Scripture Theory",
  description:
    "The seven sayings of Jesus from the cross, gathered from the four Gospels in the church's traditional order.",
};

export default function SevenWordsPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Library · Seen & drawn"
        title="The seven last"
        titleAccent="words"
        intro={
          <>
            The Gospels record seven sayings of Jesus from the cross. Together they form a portrait
            of the dying Christ, who prays for His killers, saves a thief, provides for His mother,
            names the darkness, thirsts, finishes the work, and hands Himself back to the Father.
          </>
        }
      />

      <div className="mt-10 md:mt-12">
        <SevenLastWords />
      </div>

      <Section eyebrow="One by one" title="Stay with each word">
        <ol className="mx-auto max-w-3xl space-y-4">
          {LAST_WORDS.map((w) => (
            <li key={w.n}>
              <article className="card reveal p-6 md:p-8">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="tabular font-serif text-3xl text-flame-600/60">
                    {String(w.n).padStart(2, "0")}
                  </span>
                  <ScriptureRef
                    reference={w.ref}
                    className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                    {w.saying}
                  </span>
                </div>
                <blockquote className="mt-3 font-serif text-2xl italic leading-snug text-ink-900 md:text-3xl">
                  &ldquo;{w.fullText}&rdquo;
                </blockquote>
                <p className="mt-3 leading-relaxed text-ink-700">{w.note}</p>
              </article>
            </li>
          ))}
        </ol>
      </Section>

      <ScriptureBand
        text={bible("Mark 15:39 | Truly this … of God")}
        reference="Mark 15:39 (the centurion at the cross)"
      />
    </Page>
  );
}
