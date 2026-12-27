"use client";

import { FigureFrame, PartRail, usePartSelection } from "@/components/library/PartRail";
import GlassPanes, { type Panes } from "@/components/figure-utils/GlassPanes";
import trinity from "@/components/figure-utils/trinity.json";

// ─── Scutum Fidei — the medieval Trinity Shield ───────────────
// Three Persons at the corners of an equilateral triangle, "God" in the
// centre. The edges between any two Persons read "is not" — the Father is
// not the Son, etc. — and the spokes from each Person to the centre read
// "is" — the Father IS God, the Son IS God, the Spirit IS God. The classic
// orthodox confession in one image.

type Node = { id: string; label: string; cx: number; cy: number };

const NODES: Node[] = [
  { id: "father", label: "Father", cx: 118, cy: 122 },
  { id: "son", label: "Son", cx: 482, cy: 122 },
  { id: "spirit", label: "Holy Spirit", cx: 300, cy: 506 },
];
const CENTRE = { id: "god", label: "God", cx: 300, cy: 256 };

// What each band says, and the corners it belongs to.
const WINDOW = trinity as unknown as Record<string, Panes>;
const BANDS = [
  { id: "father-son", of: ["father", "son"], says: "is not", x: 300, y: 122, turn: 0 },
  { id: "son-spirit", of: ["son", "spirit"], says: "is not", x: 391, y: 314, turn: -64.6 },
  { id: "father-spirit", of: ["father", "spirit"], says: "is not", x: 209, y: 314, turn: 64.6 },
  { id: "father-god", of: ["father", "god"], says: "is", x: 216.3, y: 194.4, turn: 36.4 },
  { id: "son-god", of: ["son", "god"], says: "is", x: 383.7, y: 194.4, turn: -36.4 },
  { id: "spirit-god", of: ["spirit", "god"], says: "is", x: 300, y: 371, turn: 0 },
];
const ORDER = ["father", "son", "spirit", "god"];

// What the shield says when you start from one corner. These are the
// diagram's own six statements, read from each Person's side.
const READINGS: Record<string, { title: string; is: string[]; isNot: string[] }> = {
  father: { title: "The Father", is: ["The Father is God."], isNot: ["The Father is not the Son.", "The Father is not the Holy Spirit."] },
  son: { title: "The Son", is: ["The Son is God."], isNot: ["The Son is not the Father.", "The Son is not the Holy Spirit."] },
  spirit: { title: "The Holy Spirit", is: ["The Holy Spirit is God."], isNot: ["The Holy Spirit is not the Father.", "The Holy Spirit is not the Son."] },
  god: { title: "God", is: ["The Father is God.", "The Son is God.", "The Holy Spirit is God."], isNot: [] },
};

export default function TrinityShield() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;

  return (
    <FigureFrame
      eyebrow="Figure · Scutum Fidei"
      title="One God in three Persons"
      caption="This is the medieval Shield of the Faith. Press a circle, or a name below, to read the shield from that corner."
    >
      <div className="grid items-center gap-6 md:grid-cols-[1fr_320px]">
        <div>
          <svg
            viewBox="0 0 600 655"
            className="mx-auto block h-auto w-full max-w-[30rem]"
            role="group"
            aria-label="Scutum Fidei, the Trinity Shield, in stained glass. The Father, the Son, and the Holy Spirit are each God, and none of them is any of the others."
          >
            <g stroke="#0d0b0a" strokeWidth={5} strokeLinejoin="round">
              <g className="armour-rest" data-dim={active !== null || undefined}>
                <GlassPanes panes={WINDOW.field} />
              </g>
              {BANDS.map((b) => (
                <g key={b.id} className="armour-rest" data-dim={(active !== null && !b.of.includes(active)) || undefined}>
                  <GlassPanes panes={WINDOW[b.id]} />
                  <text x={b.x} y={b.y} transform={`rotate(${b.turn} ${b.x} ${b.y})`} dy="0.34em" textAnchor="middle" fill="#1c1714" stroke="none" style={{ font: "600 19px var(--font-sans)" }}>
                    {b.says}
                  </text>
                </g>
              ))}
              {[...NODES, CENTRE].map((n) => (
                <g key={n.id} {...sel.bind(n.id, n.label)} className="armour-piece" data-dim={(active !== null && active !== n.id && active !== "god" && n.id !== "god") || undefined}>
                  <GlassPanes panes={WINDOW[n.id]} />
                  <text x={n.cx} textAnchor="middle" fill={n.id === "god" ? "#1c1714" : "#fff"} stroke="none" pointerEvents="none" style={{ font: `400 ${n.id === "god" ? 31 : 25}px var(--font-display)` }}>
                    {n.label.split(" ").map((w, i, all) => (
                      <tspan key={w} x={n.cx} y={n.cy + 9 + (i - (all.length - 1) / 2) * 26}>
                        {w}
                      </tspan>
                    ))}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        <aside className="min-h-[13rem] text-base leading-relaxed" aria-live="polite">
          {active && READINGS[active] ? (
            <>
              <div className="text-[13px] text-flame-300">Read from this corner</div>
              <h3 className="mt-1 font-serif text-2xl text-ink-50">{READINGS[active].title}</h3>
              <ul className="mt-3 space-y-2">
                {READINGS[active].is.map((line) => (
                  <li key={line} className="flex gap-2.5 text-ink-100">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-flame-500" />
                    <span className="font-serif text-lg leading-snug">{line}</span>
                  </li>
                ))}
                {READINGS[active].isNot.map((line) => (
                  <li key={line} className="flex gap-2.5 text-ink-300">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-400" />
                    <span className="font-serif text-lg italic leading-snug">{line}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => sel.select(null)}
                className="mt-4 text-xs text-ink-300 underline underline-offset-2 hover:text-ink-50"
              >
                Show the whole shield
              </button>
            </>
          ) : (
            <>
              <div className="text-[13px] text-flame-300">Trinity Shield</div>
              <p className="mt-3 text-ink-200">
                The medieval church drew this diagram to keep two truths together: that
                the Father, the Son, and the Holy Spirit are each fully God, and that
                no one of them is the other.
              </p>
              <ul className="mt-3 space-y-1 text-ink-300">
                <li>Father <span className="text-flame-300">is</span> God · Son <span className="text-flame-300">is</span> God · Spirit <span className="text-flame-300">is</span> God</li>
                <li>Father <span className="text-ink-400 italic">is not</span> the Son · Son <span className="text-ink-400 italic">is not</span> the Spirit · Father <span className="text-ink-400 italic">is not</span> the Spirit</li>
              </ul>
              <p className="mt-3 text-ink-400 italic text-xs">
                God is one in essence and three in Person: not three Gods, and not three masks worn by
                one Person. This is the mystery the church confesses without explaining it away.
              </p>
            </>
          )}
        </aside>
      </div>
      <PartRail
        label="The Persons of the Trinity"
        className="mt-5"
        active={sel.pinned}
        onSelect={sel.select}
        items={[...NODES, CENTRE].map((n) => ({ id: n.id, label: n.label }))}
      />
    </FigureFrame>
  );
}
