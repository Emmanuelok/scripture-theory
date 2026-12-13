"use client";

import { useEffect, useState } from "react";
import { FigureFrame, PartRail, PartStepper, usePartSelection } from "@/components/library/PartRail";

// ─── Acts 1:8 — concentric circles of witness ──────────────────
// "You shall be my witnesses in Jerusalem, in all Judea and Samaria, and to
// the ends of the earth." Jesus' last words before the ascension drew a map
// — and the church has lived inside it ever since. Four rings, each one a
// further reach, all rooted in the same Spirit-given commission.

const VIEW = 560;
const CX = VIEW / 2;
const CY = VIEW / 2;

type Ring = {
  id: string;
  label: string;
  blurb: string;
  prompt: string;
  r: number; // radius
  color: string;
  textColor?: string;
};

// Drawn outermost first so each inner ring sits on top of the one around it.
const RINGS: Ring[] = [
  {
    id: "ends",
    label: "Ends of the earth",
    blurb: "Every nation, tribe, and tongue is in this circle, including the unreached and the unheard. The church spent most of its first century learning to mean this.",
    prompt: "Adopt a country, support a translator, or pray Revelation 7:9 over a region you have never visited.",
    r: 250,
    color: "#1e3a8a",
  },
  {
    id: "samaria",
    label: "Samaria",
    blurb: "These are the people you would rather avoid, whose culture or politics differ from yours, sometimes with a painful history between you. Jesus crossed every Samaria.",
    prompt: "Cross one boundary this month with a meal, a conversation, or an act of service for someone outside your usual circle.",
    r: 195,
    color: "#7c3aed",
  },
  {
    id: "judea",
    label: "Judea",
    blurb: "This is your wider community: the city, the workplace, the school. They are the people you share a roof of language with, but not yet a roof of fellowship.",
    prompt: "Name one specific person at work, school, or in the neighborhood who does not know Jesus. Begin to pray for them daily.",
    r: 140,
    color: "#b45309",
  },
  {
    id: "jerusalem",
    label: "Jerusalem",
    blurb: "This is home and the people closest to you. Witness begins at the kitchen table, which is both the hardest place and the first.",
    prompt: "Tell one person in your household, this week, something true about Jesus that you have seen.",
    r: 85,
    color: "#ea580c",
    textColor: "#0f172a",
  },
];

// Stepping follows the verse: Jerusalem, Judea, Samaria, the ends of the earth.
const ORDER = [...RINGS].reverse().map((r) => r.id);

export default function WitnessCircles() {
  const [drawn, setDrawn] = useState(false);
  const sel = usePartSelection<string>(ORDER, "jerusalem");
  const active = sel.active;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focus = RINGS.find((r) => r.id === active) ?? RINGS[RINGS.length - 1];

  return (
    <FigureFrame
      eyebrow="Figure · Acts 1:8"
      title="Witness ripples outward from where you stand."
      action={<PartStepper index={sel.index} total={RINGS.length} onStep={sel.step} noun="circle" />}
      caption="These four circles come from one verse. Tap a ring, or use the buttons and arrow keys, to see who lives there and one step you can take this week."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] lg:gap-10">
        <svg
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          className="mx-auto block h-auto w-full max-w-[520px]"
          role="group"
          aria-label="Concentric circles of witness from Acts 1:8, reaching from Jerusalem to the ends of the earth."
        >
          <defs>
            <radialGradient id="wc-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.8" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Outer halo */}
          <circle cx={CX} cy={CY} r={270} fill="url(#wc-core)" style={{ opacity: drawn ? 1 : 0, transition: "opacity 1400ms ease 600ms" }} />

          {/* Concentric rings, outermost first */}
          {RINGS.map((ring, i) => {
            const isOn = active === ring.id;
            const labelY = CY - ring.r + 24;
            const b = sel.bind(ring.id, `${ring.label} — ${ring.blurb}`);
            return (
              <g
                key={ring.id}
                {...b}
                style={{
                  ...b.style,
                  opacity: drawn ? 1 : 0,
                  transition: `opacity 700ms ease ${drawn ? 0 : 300 + i * 220}ms`,
                }}
              >
                <circle
                  cx={CX}
                  cy={CY}
                  r={ring.r}
                  fill={ring.color}
                  opacity={isOn ? 1 : 0.72}
                  stroke={isOn ? "rgb(254 215 170)" : "rgb(15 23 42)"}
                  strokeWidth={isOn ? 3 : 1.5}
                  style={{ transition: "opacity 200ms, stroke 200ms" }}
                />
                {/* ring label along the top of its band */}
                <text
                  x={CX}
                  y={labelY}
                  textAnchor="middle"
                  style={{
                    font: `${isOn ? "700" : "600"} 16px ui-sans-serif, system-ui`,
                    fill: ring.textColor ?? "rgb(248 250 252)",
                    letterSpacing: "0.06em",
                    pointerEvents: "none",
                  }}
                >
                  {ring.label.toUpperCase()}
                </text>
              </g>
            );
          })}

          {/* Centre marker — the believer / the church */}
          <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 900ms ease 1400ms", pointerEvents: "none" }}>
            <circle cx={CX} cy={CY} r={20} fill="rgb(15 23 42)" stroke="rgb(254 215 170)" strokeWidth={1.5} />
            <text x={CX} y={CY + 5} textAnchor="middle" className="fill-flame-100"
              style={{ font: "italic 15px ui-serif, Georgia, serif" }}>
              you
            </text>
          </g>
        </svg>

        <div aria-live="polite" className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
            {focus.id === "jerusalem" ? "Where it begins" : "Circle"}
          </div>
          <h3 className="mt-1.5 font-serif text-3xl leading-tight text-white">{focus.label}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-white/80">{focus.blurb}</p>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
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
