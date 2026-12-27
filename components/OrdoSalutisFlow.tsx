"use client";

import StoryWindows from "@/components/figure-utils/StoryWindows";
import RefLink from "@/components/library/RefLink";

// ─── Ordo salutis: the order of salvation ──────────────────────
// Romans 8:29-30 lists the chain: foreknew, predestined, called, justified,
// glorified. The church has drawn it out into a fuller order. Christians
// frame it differently; all confess that every link is grace.

type Stage = { id: string; glass: string; label: string; blurb: string; ref: string };

const STAGES: Stage[] = [
  { id: "election", glass: "name-book", label: "Election",       blurb: "God set His love on us before the foundation of the world.",                    ref: "Ephesians 1:4" },
  { id: "calling", glass: "shepherd", label: "Calling",        blurb: "The Spirit summons by the gospel, outwardly through the Word and inwardly to the heart.", ref: "Romans 8:30" },
  { id: "regeneration", glass: "sprout", label: "New birth",      blurb: "We are born again from above; the dead heart is made alive.",                   ref: "John 3:3-8" },
  { id: "faith", glass: "open-hands", label: "Faith & repentance", blurb: "We turn from sin toward Christ. Faith is the empty hand that receives.",   ref: "Mark 1:15" },
  { id: "justification", glass: "robe", label: "Justification",  blurb: "God declares us righteous in Christ, not because we are righteous but because He is.",  ref: "Romans 5:1" },
  { id: "adoption", glass: "door-light", label: "Adoption",       blurb: "We are received into the family and given a new Father, a new name and an inheritance.", ref: "Galatians 4:4-7" },
  { id: "sanctification", glass: "vine", label: "Sanctification", blurb: "The slow, real work of being made like Christ, which the Spirit carries on day by day.",   ref: "Philippians 2:13" },
  { id: "perseverance", glass: "lighthouse", label: "Perseverance",   blurb: "Those truly in Christ are kept by Him to the end. He does not lose what He bought.", ref: "John 10:28-29" },
  { id: "glorification", glass: "glory", label: "Glorification",  blurb: "The body is raised, sin is gone and we see Him face to face. This last link completes us.",  ref: "1 John 3:2" },
];

export default function OrdoSalutisFlow() {
  return (
    <StoryWindows
      label="The order of salvation, in nine windows"
      heading="It begins with God and ends with God"
      noun="step"
      windows={STAGES.map((s, i) => ({
        id: s.id,
        name: s.label,
        glass: s.glass,
        rise: i / (STAGES.length - 1),
        eyebrow: <RefLink reference={s.ref} />,
        body: <p>{s.blurb}</p>,
      }))}
      note="Christians order these steps differently, but all confess that every link is His work."
    />
  );
}
