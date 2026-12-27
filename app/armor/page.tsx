import ArmorOfGod from "@/components/ArmorOfGod";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "The armor of God — ScriptureID",
  description: "The six pieces of armor in Ephesians 6, and the prayer that goes with them.",
};

export default function ArmorPage() {
  return (
    <Page width="wide">
      <PageHero
        title="The armour of God"
        intro="Paul names six pieces of armour in Ephesians 6. Read what each one means."
      />

      <div className="mt-10 md:mt-12">
        <ArmorOfGod />
      </div>

      <Section eyebrow="Before you put it on" title="Three reminders">
        <ol className="grid gap-4 md:grid-cols-3">
          <li className="card reveal p-6">
            <span className="tabular font-serif text-2xl text-flame-700">01</span>
            <p className="mt-3 leading-relaxed text-ink-700">
              <strong className="font-serif text-lg font-medium text-ink-900">
                Put it on together.
              </strong>{" "}
              Paul&apos;s command is plural, addressed to the whole church. Spiritual warfare is not for
              lone wolves; we stand together.
            </p>
          </li>
          <li className="card reveal p-6">
            <span className="tabular font-serif text-2xl text-flame-700">02</span>
            <p className="mt-3 leading-relaxed text-ink-700">
              <strong className="font-serif text-lg font-medium text-ink-900">
                Paul says &ldquo;stand&rdquo; four times.
              </strong>{" "}
              The verb of victory in Ephesians 6 is <em>stand</em>, not <em>attack</em>. Christ has
              already taken the ground, and the church holds it.
            </p>
          </li>
          <li className="card reveal p-6">
            <span className="tabular font-serif text-2xl text-flame-700">03</span>
            <p className="mt-3 leading-relaxed text-ink-700">
              <strong className="font-serif text-lg font-medium text-ink-900">
                Pray in the Spirit.
              </strong>{" "}
              The armour list ends in prayer, not in any of the six pieces. Prayer is the air the
              armour is worn in.
            </p>
          </li>
        </ol>
      </Section>

      <ScriptureBand
        eyebrow="The whole passage"
        text={bible("Ephesians 6:10-13 | Finally, be … devil’s schemes || Therefore take … to stand")}
        reference="Ephesians 6:10-18"
      />
    </Page>
  );
}
