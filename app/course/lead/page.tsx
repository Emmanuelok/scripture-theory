import Link from "next/link";
import { COURSE_WEEKS } from "@/data/course";
import { PageHero, Tile } from "@/components/ui/Tile";
import { Glyph } from "@/components/ui/Glyph";
import { ScriptureBand, Section } from "@/components/ui/kit";
import CourseShell from "@/components/course/CourseShell";
import quotations from "@/data/quotes/app.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


export const metadata = {
  title: "Lead a group — Foundations of the Faith — Scripture Theory",
  description:
    "Practical guidance for pastors, small-group leaders, and family heads running Foundations of the Faith with a cohort.",
};

const PRINCIPLES = [
  {
    glyph: "hands" as const,
    title: "You are not the teacher",
    sub: "The Spirit is, and you are a fellow walker. Read the lesson before everyone else, ask honest questions, and leave the deep work to the Spirit.",
  },
  {
    glyph: "hours" as const,
    title: "Ninety minutes is the sweet spot",
    sub: "Open with prayer (5 minutes), discuss the lesson as a group (30), work through the discussion questions (40), and close by praying for one another by name (15).",
  },
  {
    glyph: "people" as const,
    title: "Five to eight is the right size",
    sub: "In a smaller group people stay quiet, and in a larger one they stay hidden. Five to eight forces honesty and gives every voice room to be heard.",
  },
  {
    glyph: "lamp" as const,
    title: "Be known by your group",
    sub: "Don't hide behind the lesson plan. Share your own answers to the reflection questions before asking for theirs, because someone has to be vulnerable first.",
  },
  {
    glyph: "wreath" as const,
    title: "Honor traditions",
    sub: "On Weeks 7 (Spirit & gifts) and 9 (baptism & Lord's Supper) you'll have voices from different traditions in the room. Honor them rather than arbitrating between them, and read the multi-tradition voices in the lesson aloud.",
  },
  {
    glyph: "house" as const,
    title: "Send to a faithful pastor",
    sub: "The course cannot replace a local pastor. If anyone in your group needs baptism, marriage counsel, or hard pastoral care, walk them to a faithful pastor in their city. The /connect page can help you find one.",
  },
];

const TIMELINE = [
  {
    step: "Before week 1",
    label: "Recruit and commit",
    body: "Tell 5–10 people and set a meeting time and place. Ask each person to commit verbally to walking the twelve weeks with you.",
  },
  {
    step: "Week 0 (kickoff)",
    label: "Cast the vision",
    body: "Gather the group and read the pastoral letter from /course/begin together. Each person picks their pace. Then pray together and hand out the schedule.",
  },
  {
    step: "Each week",
    label: "Read alone, then meet together",
    body: "Members work through the daily readings and the lesson on their own during the week, and the group meets once (in person or online) to discuss them. The quiz is private, so do it at home before the next gathering.",
  },
  {
    step: "Weeks 7 and 9",
    label: "Tender weeks",
    body: "These two weeks touch on questions where Christians have differed for centuries. Read the multi-tradition voices in the lesson aloud as a group, and honor the family conversation.",
  },
  {
    step: "Week 12",
    label: "Send well",
    body: "Each person names the one discipline they're carrying forward. Pray a blessing over each by name, citing Philippians 1:6. Encourage everyone to take the final exam at home and to print their certificate.",
  },
  {
    step: "After",
    label: "Hand it on",
    body: "Encourage each member to recruit and lead a Foundations group themselves within twelve months, entrusting what they've learned to faithful people who will teach others (2 Timothy 2:2).",
  },
];

const TOC = [
  { id: "principles", label: "Six principles" },
  { id: "shape", label: "The shape of a cohort" },
  { id: "notes", label: "Per-week leader notes" },
  { id: "resources", label: "Where to go next" },
];

export default function CourseLeadPage() {
  const withNotes = COURSE_WEEKS.filter((w) => w.facilitatorNotes && w.facilitatorNotes.length > 0);

  return (
    <CourseShell
      courseId="foundations"
      variant="course"
      current="lead"
      toc={TOC}
      header={
        <PageHero
          eyebrow="For pastors, small-group leaders, family heads"
          title="Lead a Foundations"
          titleAccent="cohort."
          intro="The course works alone, but it shines in a group. When five to eight believers walk the twelve weeks together, they change, whether they meet at a kitchen table, in a living room, around a campfire, or on Zoom. Here is everything we have learned about leading one."
          scripture={bible("2 Timothy 2:2")}
          scriptureRef="2 Timothy 2:2"
        />
      }
    >
      <Tile
        size="wide"
        tone="dark"
        eyebrow="The aim"
        title={
          <>
            You are not handing out content but making{" "}
            <span className="text-[rgb(var(--gold-bright))]">
              disciples who will make disciples.
            </span>
          </>
        }
        sub="The course does the planting. Your job is to soak the soil with love, prayer, honesty, and your own example as you walk ahead of them. Six weeks in, your group should already be asking, 'Who could I lead next?'"
        glyph={<Glyph id="path" size={120} />}
        className="mt-10"
      />

      <Section id="principles" eyebrow="Before you begin" title="Six principles for the leader">
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {PRINCIPLES.map((p) => (
            <li key={p.title}>
              <Tile title={p.title} sub={p.sub} glyph={<Glyph id={p.glyph} size={48} />} />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="shape" eyebrow="Start to finish" title="The shape of a cohort">
        <ol className="relative space-y-3">
          <span
            aria-hidden
            className="absolute bottom-6 start-[1.35rem] top-6 w-px bg-ink-200 md:start-[1.6rem]"
          />
          {TIMELINE.map((t, i) => (
            <li key={t.step} className="relative grid grid-cols-[auto_1fr] gap-4 md:gap-5">
              <span className="tabular relative z-10 mt-4 grid h-11 w-11 place-items-center rounded-full border border-flame-500/60 bg-flame-50 font-serif text-lg text-flame-700 md:h-[3.25rem] md:w-[3.25rem]">
                {i + 1}
              </span>
              <article className="card p-5 md:p-6">
                <div className="eyebrow">{t.step}</div>
                <h3 className="mt-1 font-serif text-xl text-ink-900">{t.label}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-700">{t.body}</p>
              </article>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="notes"
        eyebrow="Week by week"
        title="Per-week leader notes"
        intro="These are the weeks where we've written specific guidance. For the other weeks, let the discussion questions in the lesson be your guide."
      >
        <ul className="space-y-3">
          {withNotes.map((w, idx) => (
            <li key={w.week}>
              <details className="card group overflow-hidden" open={idx === 0}>
                <summary className="flex min-h-[3.5rem] cursor-pointer list-none items-center gap-4 p-5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-flame-500/25 md:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="tabular grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-flame-50 font-serif text-lg text-flame-700">
                    {w.week}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="eyebrow block">Week {w.week}</span>
                    <span className="block font-serif text-xl leading-snug text-ink-900">
                      {w.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-ink-500">
                    {w.facilitatorNotes!.length} notes
                  </span>
                  <span
                    aria-hidden
                    className="text-ink-400 transition-transform duration-200 group-open:rotate-180"
                  >
                    ▾
                  </span>
                </summary>
                <div className="border-t border-ink-200 p-5 md:px-6">
                  <ul className="space-y-2.5 leading-relaxed text-ink-700">
                    {w.facilitatorNotes!.map((n, i) => (
                      <li key={i} className="flex gap-3">
                        <span
                          aria-hidden
                          className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-flame-500"
                        />
                        <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/course/week/${w.week}`}
                    className="no-print btn btn-outline btn-sm mt-4"
                  >
                    Open Week {w.week} <span aria-hidden>→</span>
                  </Link>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="resources" eyebrow="From here" title="Where to go next">
        <div className="grid gap-3 sm:grid-cols-2 md:gap-4">
          <Tile
            href="/cohort"
            eyebrow="Walk it together"
            title="Start a cohort →"
            sub="Create a six-letter code your group can use to join. A shared prayer thread carries them through the twelve weeks."
            glyph={<Glyph id="people" size={48} />}
          />
          <Tile
            href="/course/workbook"
            eyebrow="On paper"
            title="Print the workbook"
            sub="Every week on paper, for the people in your group who would rather write by hand."
            glyph={<Glyph id="download" size={48} />}
          />
        </div>
      </Section>

      <ScriptureBand
        text={`“${bible("1 Peter 5:2-3 | Be shepherds … among you || not lording it … to the flock")}”`}
        reference="1 Peter 5:2–3"
      />
    </CourseShell>
  );
}
