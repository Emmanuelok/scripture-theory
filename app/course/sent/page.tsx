import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { ScriptureBand, Section } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

export const metadata = {
  title: "What to do next — Foundations of the Faith — ScriptureID",
  description: "You have finished Foundations of the Faith. Here is what to do next.",
};

const NEXT_PATHS = [
  {
    glyph: "path" as const,
    href: "/disciple",
    title: "Start The Path",
    sub: "The Path has twelve stages, from first meeting Jesus to making disciples.",
  },
  {
    glyph: "people" as const,
    href: "/disciple/journey",
    title: "Disciple one person",
    sub: "Find one believer, new or hungry, and walk through Foundations with them. As 2 Timothy 2:2 puts it, entrust what you have learned to faithful people who will teach others.",
  },
  {
    glyph: "house" as const,
    href: "/connect",
    title: "Join a local church",
    sub: "Join a local church, or commit to the one you have. A course cannot replace it.",
  },
  {
    glyph: "door" as const,
    href: "/secret-place",
    title: "Keep the Secret Place",
    sub: "Keep praying each day, as you did during the course.",
  },
  {
    glyph: "open-book" as const,
    href: "/read",
    title: "A longer reading plan",
    sub: "Start the New Testament in 90 days or the Psalms in 30, or build your own plan. Keep reading the Bible.",
  },
  {
    glyph: "memory" as const,
    href: "/memory",
    title: "Keep memorizing",
    sub: "You memorized 12 verses during the course. Keep going with more verses.",
  },
  {
    glyph: "rule" as const,
    href: "/rule",
    title: "Set a Rule of Life",
    sub: "Choose what you will do each day, week and month to stay close to Christ.",
  },
  {
    glyph: "lamp" as const,
    href: "/witness",
    title: "Tell one person",
    sub: "Tell a friend how you came to know Jesus.",
  },
];

export default function CourseSentPage() {
  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="sent"
      header={
        <PageHero
          title="After the course"
          intro="You have finished the twelve weeks. Choose one next step."
          scripture={bible("John 20:21 | As the … sending you")}
          scriptureRef="John 20:21"
        />
      }
    >
      <Tile
        size="wide"
        tone="dark"
        eyebrow="Three things from here"
        title={
          <>
            Be faithful, stay together, and{" "}
            <span className="text-[rgb(var(--gold-bright))]">hand it on.</span>
          </>
        }
        sub="Be faithful in the small obediences nobody sees. Stay together in a faithful local body, in person, week by week. Hand it on by discipling one other believer, who will disciple another. That is how the gospel has moved from Jerusalem to your living room, and now you carry it forward."
        glass="nets"
        className="mt-12"
      />

      <Section eyebrow="From here" title="Next steps">
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {NEXT_PATHS.map((p) => (
            <li key={p.href}>
              <Tile
                href={p.href}
                title={p.title}
                sub={p.sub}
                glyph={<Glyph id={p.glyph} size={48} />}
              />
            </li>
          ))}
        </ul>
      </Section>

      <div className="mt-6 grid gap-3 md:grid-cols-2 md:gap-4">
        <Tile
          href="/course/certificate"
          tone="flame"
          eyebrow="Your record"
          title="Your certificate"
          sub="Print it, save it or share it."
          glyph={<Glyph id="wreath" size={48} />}
        />
        <Tile
          href="/course/lead"
          eyebrow="Lead a group"
          title="Lead a Foundations group"
          sub="If you're a pastor, small-group leader, or head of a family, here's how to lead a cohort through the course."
          glyph={<Glyph id="people" size={48} />}
        />
      </div>

      <ScriptureBand
        text="&ldquo;Now to Him who is able to keep you from stumbling, and to present you faultless before the presence of His glory with great joy — to God our Savior, through Jesus Christ our Lord, be glory and majesty, dominion and power, both now and forever. Amen.&rdquo;"
        reference="Jude 24–25"
      />
      <p className="reveal mx-auto mt-8 max-w-xl text-center leading-relaxed text-ink-600">
        Go, beloved. The Father is with you, the Son walks ahead of you, and the Spirit is in you.
        We are praying for you here until we see Him face to face.
      </p>
    </CourseShell>
  );
}
