"use client";

import Link from "next/link";
import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import quotations from "@/data/quotes/components-SevenIAmSayings.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── Seven "I AM" sayings of Jesus ─────────────────────────────
// John's gospel records seven self-disclosures of Jesus, each using the
// divine name "I AM" (egō eimi, the Greek of Exodus 3:14). The figure
// arranges them as seven spokes around a centre marked "ἐγώ εἰμι" —
// the eighth, absolute "I AM" of John 8:58 stands at the centre.

type Saying = {
  num: number;
  text: string;
  ref: string;
  short: string;
};

const SAYINGS: Saying[] = [
  { num: 1, text: bible("John 6:35 | I am the … of life"),                  ref: "John 6:35",  short: "Daily bread is good; eternal bread is Christ Himself." },
  { num: 2, text: bible("John 8:12 | I am the … the world"),             ref: "John 8:12",  short: "Walk with Him and you do not walk in darkness." },
  { num: 3, text: bible("John 10:7 | I am the … the sheep"),              ref: "John 10:9",  short: "He is the way in to safety, to pasture and to the Father." },
  { num: 4, text: bible("John 10:11 | I am the good shepherd"),                  ref: "John 10:11", short: "The shepherd who lays down His life for the sheep." },
  { num: 5, text: bible("John 11:25 | I am the … the life"),      ref: "John 11:25", short: "He doesn't only give resurrection and life; He is both. He said this at Lazarus's tomb." },
  { num: 6, text: bible("John 14:6 | I am the … the life"),   ref: "John 14:6",  short: "The way, the truth and the life are one Person, and no one comes to the Father but by Him." },
  { num: 7, text: bible("John 15:1 | I am the true vine"),                      ref: "John 15:1",  short: "Apart from Him we can do nothing; abide in Him and we bear much fruit." },
];


// Where a spoke's caption goes. On the near-horizontal spokes a centred
// caption would sit on top of its own node and run off the edge of the
// figure, so those are tucked under the node and pinned to the edge instead.
function caption(s: Saying) {
  return s.text.replace(/^I am /, "").replace(/\.$/, "");
}

/** "John 6:35" → /verse/john/6/35 */
function verseHref(ref: string) {
  const m = ref.match(/^John (\d+):(\d+)$/);
  return m ? `/verse/john/${m[1]}/${m[2]}` : "/bible/john";
}

const ORDER = SAYINGS.map((s) => s.num);

export default function SevenIAmSayings() {
  const sel = usePartSelection<number>(ORDER);
  const active = sel.active;

  const focused = active ? SAYINGS.find((s) => s.num === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_300px] gap-6 items-center">
        <div>
          <RoseWindow
            label="The seven I AM sayings of Jesus in John's Gospel, seven lights around the name He gives Himself."
            parts={SAYINGS.map((s) => ({ id: s.num, label: caption(s).replace(/^./, (c) => c.toUpperCase()), mark: String(s.num) }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "Exodus 3:14", big: "I AM" }}
            field="violet"
          />
          <PartRail
            label="The seven sayings"
            className="mt-5 md:hidden"
            items={SAYINGS.map((s) => ({ id: s.num, label: caption(s), n: s.num }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[10rem] text-base leading-relaxed" aria-live="polite">
          <div className="text-[13px] text-flame-300">
            {focused ? `Saying ${focused.num} · ${focused.ref}` : "The seven I AMs of John"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1 italic">
                &ldquo;{nested(focused.text)}&rdquo;
              </h3>
              <p className="mt-3 text-ink-200">{focused.short}</p>
              <Link
                href={verseHref(focused.ref)}
                className="mt-4 inline-flex min-h-[2.5rem] items-center gap-1.5 border border-flame-300/50 px-4 text-xs font-medium text-flame-200 hover:border-flame-300 hover:text-ink-50"
              >
                Read {focused.ref}
                <span aria-hidden>→</span>
              </Link>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">He says it of Himself.</h3>
              <p className="mt-2 text-ink-200 italic">
                The Greek <span className="not-italic">ἐγώ εἰμι</span> is the verb of Exodus 3:14,
                the name God gave Moses at the burning bush. When Jesus uses it of Himself, His
                hearers reach for stones (John 8:58-59). All seven sayings are words of grace, and
                together they are one disclosure of who He is.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
