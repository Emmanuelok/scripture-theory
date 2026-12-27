import Link from "next/link";
import DaysOfCreation from "@/components/DaysOfCreation";
import ScriptureRef from "@/components/ScriptureRef";
import Timeline from "@/components/timeline/Timeline";
import { Pane } from "@/components/ui/Glass";
import { Section } from "@/components/ui/kit";
import { ERA_WINDOW } from "@/lib/pictures";
import { AFTER, BEFORE, ERAS, MOMENTS, whenOf } from "@/lib/timeline";

export const metadata = {
  title: "Bible timeline — ScriptureID",
  description: "Slide through the years of the Bible, and see who was alive, who was king, who the prophets were and what happened.",
};

type Row = { when: string; what: string; ref?: string; y?: number };
const BEFORE_TIME: Row[] = [
  { when: "In the beginning", what: "The Word was with God, and was God", ref: "John 1:1" },
  { when: "Before the world", what: "The Father loved the Son", ref: "John 17:24" },
  { when: "Before the world", what: "Christ was chosen to save us", ref: "1 Peter 1:20" },
];
const CREATION: Row[] = [
  { when: "Day one", what: "God makes light", ref: "Genesis 1:3" },
  { when: "Day six", what: "God makes people in His own image", ref: "Genesis 1:27" },
  { when: "The first sin", what: BEFORE[1].what, ref: BEFORE[1].ref },
  { when: "The flood", what: BEFORE[2].what, ref: BEFORE[2].ref },
  { when: "Babel", what: BEFORE[3].what, ref: BEFORE[3].ref },
];
const rowsOf = (e: (typeof ERAS)[number]): Row[] =>
  e.id === "before-time" ? BEFORE_TIME : e.id === "creation" ? CREATION : e.id === "until-He-comes" ? AFTER.map((a) => ({ when: a.id === "church" ? "Today" : "Still to come", what: a.what, ref: a.ref }))
    : MOMENTS.filter((m) => e.from <= m.y && m.y <= e.to).map((m) => ({ when: whenOf(m), what: m.what, ref: m.ref, y: m.y }));

export default function TimelinePage() {
  return (
    <>
      <Timeline />
      <section className="page mx-auto max-w-6xl px-5">
        <Section title="The whole story in eleven parts" className="!mt-14 md:!mt-16">
          <nav aria-label="The eleven parts" className="tl-parts">
            {ERAS.map((e) => <a key={e.id} href={`#${e.id}`}><Pane name={ERA_WINDOW[e.id]} className="aspect-square w-full" /><span>{e.title}</span></a>)}
          </nav>
          <div className="mt-10 space-y-8">
            {ERAS.map((era) => (
              <article key={era.id} id={era.id} className="scroll-mt-24 border border-ink-200 bg-card">
                <div className="nave grid sm:grid-cols-[13rem_minmax(0,1fr)] md:grid-cols-[17rem_minmax(0,1fr)]" data-theme="dark">
                  <Pane name={ERA_WINDOW[era.id]} className="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[17rem]" />
                  <div className="self-center p-6 md:p-9">
                    <p className="text-base font-medium text-[rgb(var(--gold))]">{era.range}</p>
                    <h3 className="mt-1.5 font-display text-3xl leading-tight text-ink-900 md:text-[2.6rem]">{era.title}</h3>
                    <p className="mt-3 text-[1.0625rem] leading-relaxed text-ink-700">{era.about}</p>
                  </div>
                </div>
                <div className="p-6 md:p-8">
                  {era.id === "creation" && <div className="mb-8"><DaysOfCreation /></div>}
                  <ul className="tl-rows">
                    {rowsOf(era).map((r, i) => (
                      <li key={i}>
                        {r.y !== undefined ? <a href={`#year${r.y}`} className="tl-row-when">{r.when}</a> : <span className="tl-row-when">{r.when}</span>}
                        <span className="text-ink-800">{r.what}</span>
                        {r.ref && <ScriptureRef reference={r.ref} underline={false} className="tl-row-ref" />}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section title="How sure are the dates?">
          <div className="max-w-3xl space-y-4 text-[1.0625rem] leading-relaxed text-ink-700">
            <p>From about 930 BC the dates are quite firm. The books of Kings say how long each king ruled, and records from Assyria and Babylon name some of the same kings and events. We follow the dates that most printed Bibles give. They rest on the work of Edwin Thiele. Some kings ruled together with their fathers for a few years, so their years overlap.</p>
            <p>Before that, dates are worked out from the numbers in the Bible, and we write “about”. We put the Exodus in 1446 BC, because 1 Kings 6:1 counts 480 years from the Exodus to Solomon’s temple. Many scholars put it near 1260 BC instead. Then Moses and Joshua would stand nearly two hundred years later on the strip.</p>
            <p>The Bible gives no dates for creation and the flood, and Christians disagree about how long ago they were. Job, Joel and Obadiah are not on the strip, because nobody is sure when they lived. Jesus died in AD 30 or AD 33. Both dates fit what the Gospels say.</p>
            <p>“In the Bible from” means that the Bible does not say when a person was born or died. We show only the years in which it speaks of them.</p>
            <p><Link href="/people" className="link-underline">See everyone in the Bible</Link></p>
          </div>
        </Section>
      </section>
    </>
  );
}
