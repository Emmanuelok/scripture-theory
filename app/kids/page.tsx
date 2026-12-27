import Link from "next/link";
import { kidsStories } from "@/data/kids-stories";
import KidsStories from "@/components/library/KidsStories";
import RefLink from "@/components/library/RefLink";
import { PageHero } from "@/components/ui/Tile";
import { Page } from "@/components/ui/kit";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Bible stories for kids — Scripture Theory",
  description:
    "Sixteen faithful read-aloud Bible stories for ages 3–10, including creation, Noah, Joseph, Moses, David, Daniel, Christmas, the Cross, Easter, and Pentecost. Each story gives its Bible reference so a parent can read the passage itself afterward.",
};

export default function KidsPage() {
  return (
    <Page width="wide">
      <PageHero
        eyebrow={`Kids · ${kidsStories.length} read-aloud stories`}
        title="Tell them"
        titleAccent="the Story."
        intro="These sixteen Bible stories are written for ages 3 to 10 and stay faithful to the text. Read one aloud each night, or pick the story your child needs today. Each one ends with a Big Idea, a prayer, and a question to talk about, plus a link to the Bible passage itself for afterward."
      />

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <figure className="card relative overflow-hidden p-6 md:p-7">
          <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-flame-500" />
          <blockquote className="font-serif text-xl italic leading-snug text-ink-900 md:text-[1.4rem]">
            "{bible("Mark 10:14 | Let the … as these")}"
          </blockquote>
          <figcaption className="mt-3 text-sm text-ink-500">
            — Jesus, <RefLink reference="Mark 10:14" className="text-flame-700 hover:underline" />
          </figcaption>
        </figure>

        <aside className="card-subtle p-6 text-[15px] leading-relaxed text-ink-700 md:p-7">
          <strong className="text-ink-900">For parents.</strong> These stories are written in
          simple language, but they do not soften the Bible or add to Scripture. The names, the
          places, and the shape of every story are exactly as the Bible tells them. Children
          understand more than we think, and Jesus is for them today.
        </aside>
      </div>

      <section aria-label="The stories" className="mt-10">
        <KidsStories />
      </section>

      <section className="card-subtle mt-14 p-6 md:p-8">
        <h2 className="font-serif text-2xl text-ink-900">After the story</h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          When your child is ready for more, gather the whole family for nightly worship at{" "}
          <Link href="/family" className="text-flame-700 underline-offset-4 hover:underline">
            the Family Altar
          </Link>{" "}
          (Deuteronomy 6:7), or memorize one verse a week together at{" "}
          <Link href="/memory" className="text-flame-700 underline-offset-4 hover:underline">
            Scripture Memory
          </Link>
          .
        </p>
      </section>
    </Page>
  );
}
