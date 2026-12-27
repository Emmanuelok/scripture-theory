"use client";

import StoryWindows from "@/components/figure-utils/StoryWindows";
import RefLink from "@/components/library/RefLink";

// ─── The rhythm of the week ────────────────────────────────────
// Six days of making and one of rest: the week of Genesis 1 and 2, which
// is still ours. For Christians the day of rest is the Lord's Day, in the
// light of the resurrection.

const DAYS = [
  { glass: "day-light", name: "Day one", title: "Light from darkness", ref: "Genesis 1:3-5" },
  { glass: "day-sky", name: "Day two", title: "Sky above the sea", ref: "Genesis 1:6-8" },
  { glass: "day-land", name: "Day three", title: "Dry land and plants", ref: "Genesis 1:9-13" },
  { glass: "day-lights", name: "Day four", title: "Sun, moon and stars", ref: "Genesis 1:14-19" },
  { glass: "day-creatures", name: "Day five", title: "Birds and fish", ref: "Genesis 1:20-23" },
  { glass: "day-beasts", name: "Day six", title: "Beasts, and people", ref: "Genesis 1:24-31" },
];

export default function SabbathRhythm() {
  return (
    <StoryWindows
      label="Six days of work and one of rest"
      heading="Six days, and one"
      noun="day"
      windows={[
        ...DAYS.map((d) => ({
          id: d.glass,
          name: d.name,
          glass: d.glass,
          eyebrow: <RefLink reference={d.ref} />,
          title: d.title,
          body: <p>God called His work good, and our work is good too: we labour, build, serve and repair.</p>,
        })),
        {
          id: "rest",
          name: "The seventh",
          glass: "sabbath",
          rise: 0.5,
          eyebrow: <RefLink reference="Genesis 2:2-3" />,
          title: "Rest",
          body: (
            <>
              <p>One day in seven we stop, trust God and worship, knowing the world does not depend on us.</p>
              <p>
                Jesus is Lord of the Sabbath (<RefLink reference="Mark 2:28" className="underline" />), and it is a gift
                rather than a burden.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
