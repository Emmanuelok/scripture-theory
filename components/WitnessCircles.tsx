"use client";

import { FigureFrame, PartRail, PartStepper, usePartSelection } from "@/components/library/PartRail";
import RingWindow from "@/components/figure-utils/RingWindow";

// ─── Acts 1:8 — concentric circles of witness ──────────────────
// "You shall be my witnesses in Jerusalem, in all Judea and Samaria, and to
// the ends of the earth." Jesus' last words before the ascension drew a map
// — and the church has lived inside it ever since. Four rings, each one a
// further reach, all rooted in the same Spirit-given commission.


type Ring = {
  id: string;
  label: string;
  blurb: string;
  prompt: string;
};

const RINGS: Ring[] = [
  {
    id: "ends",
    label: "Ends of the earth",
    blurb: "Every nation, tribe, and tongue is in this circle, including the unreached and the unheard. The church spent most of its first century learning to mean this.",
    prompt: "Adopt a country, support a translator, or pray Revelation 7:9 over a region you have never visited.",
  },
  {
    id: "samaria",
    label: "Samaria",
    blurb: "These are the people you would rather avoid, whose culture or politics differ from yours, sometimes with a painful history between you. Jesus crossed every Samaria.",
    prompt: "Cross one boundary this month with a meal, a conversation, or an act of service for someone outside your usual circle.",
  },
  {
    id: "judea",
    label: "Judea",
    blurb: "This is your wider community: the city, the workplace, the school. They are the people you share a roof of language with, but not yet a roof of fellowship.",
    prompt: "Name one specific person at work, school, or in the neighborhood who does not know Jesus. Begin to pray for them daily.",
  },
  {
    id: "jerusalem",
    label: "Jerusalem",
    blurb: "This is home and the people closest to you. Witness begins at the kitchen table, which is both the hardest place and the first.",
    prompt: "Tell one person in your household, this week, something true about Jesus that you have seen.",
  },
];

// Stepping follows the verse: Jerusalem, Judea, Samaria, the ends of the earth.
const ORDER = [...RINGS].reverse().map((r) => r.id);

export default function WitnessCircles() {
  const sel = usePartSelection<string>(ORDER, "jerusalem");
  const active = sel.active;

  const focus = RINGS.find((r) => r.id === active) ?? RINGS[RINGS.length - 1];

  return (
    <FigureFrame
      eyebrow="Figure · Acts 1:8"
      title="Witness ripples outward from where you stand."
      action={<PartStepper index={sel.index} total={RINGS.length} onStep={sel.step} noun="circle" />}
      caption="These four circles come from one verse. Tap a ring, or use the buttons and arrow keys, to see who lives there and one step you can take this week."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-10">
        <RingWindow
          label="Four rings of glass from Acts 1:8, reaching from Jerusalem to the ends of the earth."
          rings={ORDER.map((id, i) => ({ id, label: RINGS.find((r) => r.id === id)!.label, glass: (["gold", "orange", "purple", "blue"] as const)[i], panes: [8, 12, 18, 26][i] }))}
          active={active}
          bind={sel.bind}
          centre={{ big: "you" }}
        />

        <div aria-live="polite" className="min-w-0">
          <div className="text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
            {focus.id === "jerusalem" ? "Where it begins" : "Circle"}
          </div>
          <h3 className="mt-1.5 font-serif text-3xl leading-tight text-white">{focus.label}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/80">{focus.blurb}</p>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <div className="text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
              One step this week
            </div>
            <p className="mt-1.5 text-[15px] italic leading-relaxed text-white/90">{focus.prompt}</p>
          </div>
          <p className="mt-4 text-xs italic leading-relaxed text-white/55">
            None of these is optional. Most disciples stay inside the smallest ring all their life.
          </p>
        </div>
      </div>

      <PartRail
        label="The four circles of Acts 1:8"
        className="mt-5"
        active={sel.pinned}
        onSelect={(id) => sel.select(id ?? "jerusalem")}
        items={ORDER.map((id, i) => ({
          id,
          n: i + 1,
          label: RINGS.find((r) => r.id === id)!.label,
        }))}
      />
    </FigureFrame>
  );
}
