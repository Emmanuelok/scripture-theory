"use client";

import { nested } from "@/lib/quote";
import { LAST_WORDS as WORDS } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── The seven last words from the cross ───────────────────────
// The seven sayings of Jesus on the cross, in the traditional order. The
// sixth, "It is finished", stands highest.

const GLASS = ["forgive", "paradise", "beloved", "eclipse", "hyssop", "veil", "commend"];

export default function SevenLastWords() {
  return (
    <StoryWindows
      label="The seven sayings of Jesus from the cross"
      heading="The seven sayings from the cross"
      noun="saying"
      windows={WORDS.map((w, i) => ({
        id: String(w.n),
        name: w.saying,
        glass: GLASS[i],
        rise: [0.2, 0.35, 0.5, 0, 0.5, 1, 0.7][i],
        eyebrow: <RefLink reference={w.ref} />,
        body: (
          <>
            <p className="font-serif text-xl leading-snug text-white md:text-2xl">&ldquo;{nested(w.fullText)}&rdquo;</p>
            <p>{w.context}</p>
          </>
        ),
      }))}
      note="These seven sayings are gathered from the four Gospels and set in their traditional order."
    />
  );
}
