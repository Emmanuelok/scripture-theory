"use client";

import StoryWindows from "@/components/figure-utils/StoryWindows";
import RefLink from "@/components/library/RefLink";

// ─── The Sermon on the Mount, Matthew 5-7 ──────────────────────
// Not a loose collection of sayings but a carefully built teaching: eight
// movements that climb from the Beatitudes to the house on the rock.

type Section = { num: string; glass: string; title: string; refs: string; blurb: string };

const SECTIONS: Section[] = [
  { num: "01", glass: "beatitudes", title: "Beatitudes",            refs: "5:3-12",  blurb: "Eight blessings that paint a portrait of kingdom life." },
  { num: "02", glass: "lamp-stand", title: "Salt & Light",          refs: "5:13-16", blurb: "Identity comes before behaviour, and the world is meant to see it." },
  { num: "03", glass: "tablets", title: "Christ & the Law",      refs: "5:17-20", blurb: "Christ fulfils the Law rather than abolishing it, and our righteousness must exceed that of the Pharisees." },
  { num: "04", glass: "heart", title: "Six antitheses",        refs: "5:21-48", blurb: "Anger, lust, divorce, oaths, retaliation and enemies: in each one the law reaches the heart." },
  { num: "05", glass: "secret-place", title: "Righteousness in secret", refs: "6:1-18", blurb: "Giving, prayer (with the Lord's Prayer) and fasting, all done for the Father who sees." },
  { num: "06", glass: "lilies", title: "Treasure & anxiety",    refs: "6:19-34", blurb: "Your treasure shows where your heart is. Jesus speaks of the single eye and calls us to seek first the kingdom." },
  { num: "07", glass: "door", title: "Judging & asking",      refs: "7:1-12",  blurb: "Take the plank out of your own eye first. Ask, seek and knock, and live by the Golden Rule." },
  { num: "08", glass: "rock-house", title: "Two builders",          refs: "7:13-29", blurb: "Jesus ends with the narrow way, false prophets and the house on the rock, and the crowd is astonished." },
];

export default function SermonOnMountSweep() {
  return (
    <StoryWindows
      label="The Sermon on the Mount, in eight windows"
      noun="movement"
      windows={SECTIONS.map((s, i) => ({
        id: s.num,
        name: s.title,
        glass: s.glass,
        rise: i / (SECTIONS.length - 1),
        eyebrow: <RefLink reference={`Matthew ${s.refs}`} />,
        body: <p>{s.blurb}</p>,
      }))}
      note="Jesus sits down to teach (Matthew 5:1-2), and when He finishes the crowds are astonished (7:28)."
    />
  );
}
