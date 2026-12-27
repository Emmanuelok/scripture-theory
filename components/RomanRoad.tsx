"use client";

import quotations from "@/data/quotes/components-RomanRoad.json";
import { nested, quotesFrom } from "@/lib/quote";
import RefLink from "@/components/library/RefLink";
import StoryWindows from "@/components/figure-utils/StoryWindows";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── The Roman Road ────────────────────────────────────────────
// A simple gospel walk through five verses in Romans, from "all have
// sinned" to "everyone who calls".

type Stop = { num: number; glass: string; title: string; ref: string; text: string; short: string };

const STOPS: Stop[] = [
  { num: 1, glass: "target", title: "All have sinned",
    ref: "Romans 3:23",  text: bible("Romans 3:23"),
    short: "There is no one who hasn't sinned, and every honest examen ends up here." },
  { num: 2, glass: "chain", title: "The wages and the gift",
    ref: "Romans 6:23",  text: bible("Romans 6:23"),
    short: "Notice the two words: wages are earned, but a gift is given. This is where the road turns." },
  { num: 3, glass: "three-crosses", title: "While we were still",
    ref: "Romans 5:8",   text: bible("Romans 5:8"),
    short: "Christ didn't wait for us to clean ourselves up. He died for us while we were still sinners." },
  { num: 4, glass: "flame-heart", title: "Confess and believe",
    ref: "Romans 10:9",  text: bible("Romans 10:9"),
    short: "Confessing with the mouth and believing in the heart go together as two acts of one heart." },
  { num: 5, glass: "door-light", title: "Whoever calls",
    ref: "Romans 10:13", text: bible("Romans 10:13 | Everyone who … be saved"),
    short: "“Whoever” means anyone who calls. It is the widest door in the world." },
];

export default function RomanRoad() {
  return (
    <StoryWindows
      label="The Roman Road: five verses from Romans"
      noun="stop"
      windows={STOPS.map((s, i) => ({
        id: String(s.num),
        name: s.title,
        glass: s.glass,
        rise: i / (STOPS.length - 1),
        eyebrow: <RefLink reference={s.ref} />,
        body: (
          <>
            <p className="font-serif text-xl leading-snug text-white md:text-2xl">&ldquo;{nested(s.text)}&rdquo;</p>
            <p>{s.short}</p>
          </>
        ),
      }))}
      note="This classic way of sharing the gospel follows five verses in Romans, from sin to salvation. Walk through it slowly with someone, or on your own."
    />
  );
}
