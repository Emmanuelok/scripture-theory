"use client";

import { nested } from "@/lib/quote";
import { BEATITUDES } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import { BEATITUDE_WINDOWS } from "@/lib/pictures";
import StoryWindows from "@/components/figure-utils/StoryWindows";

// ─── The Beatitudes: a ladder ──────────────────────────────────
// Matthew 5:3-12 opens the Sermon on the Mount with eight blessings, each
// window one step nearer the kingdom.


export default function BeatitudesLadder() {
  return (
    <StoryWindows
      label="The eight beatitudes"
      heading="Eight steps into the kingdom"
      noun="blessing"
      windows={BEATITUDES.map((b, i) => ({
        id: String(b.num),
        name: b.posture,
        glass: BEATITUDE_WINDOWS[i],
        rise: i / (BEATITUDES.length - 1),
        eyebrow: <RefLink reference={b.scripture} />,
        body: (
          <>
            <p className="font-serif text-xl leading-snug text-white md:text-2xl">&ldquo;{nested(b.text)}&rdquo;</p>
            <p>{b.note}</p>
          </>
        ),
      }))}
      note="Jesus opens His great sermon by overturning the world's idea of blessing. The first blessing and the last make the same promise: the kingdom of heaven."
    />
  );
}
