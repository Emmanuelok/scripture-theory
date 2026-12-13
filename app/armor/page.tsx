import ArmorOfGod from "@/components/ArmorOfGod";
import { PageHero } from "@/components/ui/Tile";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";

export const metadata = {
  title: "The Armor of God — Scripture Theory",
  description:
    "Ephesians 6:10-18: the six pieces of armour, the prayer that surrounds them, and how the believer stands firm against the powers.",
};

export default function ArmorPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow="Library · Seen & drawn"
        title="The whole armour"
        titleAccent="of God"
        intro="Paul wrote this passage from a Roman cell, chained to a soldier, and he turned the picture sideways: the believer's real battle is not with people but with the powers, and the armour for it is given by God. There are six pieces, along with the prayer that surrounds them."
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
        text="Finally, be strong in the Lord and in the strength of His might. Put on the whole armour of God, that you may be able to stand against the schemes of the devil… therefore take up the whole armour of God, that you may be able to withstand in the evil day, and having done all, to stand."
        reference="Ephesians 6:10-18"
      />
    </Page>
  );
}
