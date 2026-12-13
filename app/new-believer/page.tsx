import NewBelieverPath from "@/components/NewBelieverPath";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { Page, ScriptureBand, Section } from "@/components/ui/kit";
import { COURSE_TITLE, COURSE_WEEKS, EXAM_QUESTION_COUNT } from "@/data/course";

export const metadata = {
  title: "Just said yes to Jesus? — Scripture Theory",
  description:
    "A concrete, 30-day pathway for new believers — and for anyone returning to Christ. One short Scripture, one short reflection, one small step every day.",
};

const NEXT_STEPS = [
  {
    glyph: "open-book" as const,
    href: "/read",
    title: "A longer reading plan",
    sub: "The 90-day New Testament or a Psalms year — pick what fits.",
  },
  {
    glyph: "door" as const,
    href: "/secret-place",
    title: "My Secret Place",
    sub: "A private journal of what the Lord is teaching you — Matthew 6:6.",
  },
  {
    glyph: "people" as const,
    href: "/disciple/journey",
    title: "Discipleship Journey",
    sub: "Track the souls you're walking with toward Christ.",
  },
  {
    glyph: "memory" as const,
    href: "/memory",
    title: "Scripture Memory",
    sub: "One verse a week, hidden in your heart for the rest of your life.",
  },
];

export default function NewBelieverPage() {
  // The course's real numbers, so this card never drifts from the course itself.
  const perWeek = COURSE_WEEKS[0]?.quiz.length ?? 0;

  return (
    <Page>
      <PageHero
        eyebrow="First 30 Days"
        title="Just said yes to Jesus?"
        titleAccent="Welcome home."
        intro="Whether you trusted Christ today, last week, or you are coming back to Him after years away — this page is for you. The next 30 days are a small, concrete pathway: one short Scripture, one short reflection, one small step. Five minutes a day. Nothing to log into. Nothing to pay for. Your progress is saved on this device only."
        scripture="I came that they may have life, and have it abundantly."
        scriptureRef="John 10:10"
        actions={
          <a href="#today" className="btn btn-primary btn-lg">
            Take today&apos;s step <span aria-hidden>↓</span>
          </a>
        }
      />

      <p className="reveal mx-auto mt-12 max-w-2xl text-center font-serif text-xl leading-relaxed text-ink-700 md:mt-16 md:text-2xl">
        The Father is not far. The Spirit is not silent. The Son is not ashamed of you. Take the
        first day.
      </p>

      <div className="mt-8 md:mt-10">
        <NewBelieverPath />
      </div>

      {/* Foundations course — for the believer who wants depth */}
      <Section eyebrow="When you want more depth" title="A structured walk, when you are ready">
        <Tile
          size="wide"
          tone="flame"
          eyebrow="A 12-week course · with a certificate"
          title={
            <>
              {COURSE_TITLE} —{" "}
              <span className="text-white/80">a structured walk for new believers.</span>
            </>
          }
          sub={`Twelve weeks. Twelve themes. Weekly lessons, anchor scripture, reflection, practice, a ${perWeek}-question quiz, then a ${EXAM_QUESTION_COUNT}-question final exam. Pass at 80% and Scripture Theory gives you a printable certificate of completion.`}
          glyph={<Glyph id="wreath" size={120} />}
          href="/course"
        />
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-600">
          If the 12-week course feels like a lot, walk this first — one short Scripture and a small
          step each day for a month. Then come back to Foundations.
        </p>
      </Section>

      <Section eyebrow="Four small rooms" title="After Day 30 — what next?">
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {NEXT_STEPS.map((s) => (
            <li key={s.href}>
              <Tile
                href={s.href}
                title={s.title}
                sub={s.sub}
                glyph={<Glyph id={s.glyph} size={48} />}
              />
            </li>
          ))}
        </ul>
      </Section>

      <ScriptureBand
        eyebrow="Jesus"
        text="&ldquo;Behold, I am with you always, to the end of the age.&rdquo;"
        reference="Matthew 28:20"
      />
    </Page>
  );
}
