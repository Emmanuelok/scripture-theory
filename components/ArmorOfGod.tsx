"use client";

import { useEffect, useState } from "react";
import {
  FigureFrame,
  FigureScroller,
  PartRail,
  PartStepper,
  usePartSelection,
} from "@/components/library/PartRail";

// ─── The Armor of God — Ephesians 6:13-18 ──────────────────────
// A simple silhouette of a standing figure with each piece of Paul's armour
// labelled and connected by a thin leader line. Choose a label to see what
// the piece protects and how to put it on.

type Piece = {
  id: string;
  label: string;
  attaches: string;     // what it represents
  practice: string;     // how we "put it on"
  /** Pixel coords inside 600×640 viewBox */
  x: number;
  y: number;
  /** Where the label text sits */
  labelX: number;
  labelY: number;
};

const PIECES: Piece[] = [
  { id: "helmet",   label: "Helmet of salvation",     attaches: "Settled assurance of being saved in Christ.",
    practice: "When fear or self-doubt rises, return to the gospel: I am Christ's. He is mine.",
    x: 300, y: 90,  labelX: 510, labelY: 90 },
  { id: "breastplate", label: "Breastplate of righteousness", attaches: "Right standing with God in Christ; right living before others.",
    practice: "Quick repentance keeps it tight. A double life loosens the straps.",
    x: 300, y: 220, labelX: 510, labelY: 220 },
  { id: "belt",     label: "Belt of truth",            attaches: "God's truth holding the rest together, along with our own truthfulness.",
    practice: "This week, refuse to tell a lie to others or to yourself, and stay in the Word.",
    x: 300, y: 300, labelX: 90,  labelY: 300 },
  { id: "sword",    label: "Sword of the Spirit",      attaches: "The word of God, the only piece used for attack as well as defence.",
    practice: "Memorise it. Quote it back when temptation comes, as Jesus did in the wilderness.",
    x: 410, y: 330, labelX: 510, labelY: 330 },
  { id: "shield",   label: "Shield of faith",          attaches: "Faith that quenches the enemy's arrows of fear, lies and accusation.",
    practice: "When a fiery arrow lands, name it, then name a promise of Christ that answers it.",
    x: 200, y: 330, labelX: 90,  labelY: 360 },
  { id: "feet",     label: "Feet shod with the gospel of peace", attaches: "Readiness to bring the good news wherever you stand.",
    practice: "Ask before tomorrow: who will I meet who needs to hear of Jesus from me?",
    x: 300, y: 540, labelX: 510, labelY: 540 },
];

const PRAYER: Piece = {
  id: "prayer",
  label: "Prayer in the Spirit",
  attaches: "The atmosphere all the armour is worn in. Without prayer the rest is dress-up.",
  practice: "Pray at fixed hours and on the move, and pray for the saints (Ephesians 6:18).",
  x: 300, y: 30, labelX: 300, labelY: 14,
};

// The drawing is 600 wide; the view is widened on both sides so the labels fit beside it.
const VIEW_W = 600;
const VIEW_H = 600;
const PAD_X = 100;

const ALL = [PRAYER, ...PIECES];
const ORDER = ALL.map((p) => p.id);

/** Break a long label into two balanced lines. */
function wrapLabel(label: string): string[] {
  const words = label.split(" ");
  if (label.length <= 20 || words.length < 3) return [label];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export default function ArmorOfGod() {
  const [drawn, setDrawn] = useState(false);
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focused = active ? ALL.find((p) => p.id === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · Ephesians 6:13–18"
      title="Putting on the armour of God"
      action={<PartStepper index={sel.index} total={ALL.length} onStep={sel.step} noun="piece" />}
      caption="Ephesians 6:13 — put on the whole armour of God. Tap a label, or use the buttons and the arrow keys, to read what each piece is and how to put it on."
    >
      <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <FigureScroller minWidth={600}>
          <svg
            viewBox={`${-PAD_X} 0 ${VIEW_W + PAD_X * 2} ${VIEW_H}`}
            className="mx-auto block h-auto w-full max-w-[760px]"
            role="group"
            aria-label="A figure of a believer wearing the armour of God from Ephesians 6."
          >
            <defs>
              <radialGradient id="ag-aura" cx="50%" cy="40%" r="50%">
                <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.45" />
                <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.12" />
                <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="ag-fig" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgb(180 169 158)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="rgb(120 113 108)" stopOpacity="0.35" />
              </linearGradient>
            </defs>

            {/* Aura */}
            <ellipse cx={300} cy={300} rx={180} ry={300} fill="url(#ag-aura)" style={{ opacity: drawn ? 1 : 0, transition: "opacity 1400ms ease 400ms" }} />

            {/* Silhouette: head, body, legs */}
            <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 1200ms ease 500ms" }}>
              {/* Helmet/head */}
              <circle cx={300} cy={90} r={36} fill="url(#ag-fig)" stroke="rgb(254 215 170 / 0.6)" strokeWidth={1.5} />
              {/* Neck */}
              <rect x={290} y={120} width={20} height={20} fill="rgb(120 113 108)" />
              {/* Breastplate / torso */}
              <path d="M 230 145 Q 300 135, 370 145 L 370 280 Q 300 295, 230 280 Z"
                fill="url(#ag-fig)" stroke="rgb(254 215 170 / 0.6)" strokeWidth={1.5} />
              {/* Belt */}
              <rect x={230} y={285} width={140} height={18} fill="rgb(254 215 170 / 0.55)" stroke="rgb(15 23 42)" />
              {/* Skirt / hips */}
              <path d="M 235 305 L 365 305 L 360 380 L 240 380 Z" fill="rgb(120 113 108 / 0.6)" stroke="rgb(254 215 170 / 0.5)" strokeWidth={1.2} />
              {/* Legs */}
              <rect x={250} y={385} width={42} height={130} fill="url(#ag-fig)" stroke="rgb(254 215 170 / 0.5)" strokeWidth={1.2} />
              <rect x={308} y={385} width={42} height={130} fill="url(#ag-fig)" stroke="rgb(254 215 170 / 0.5)" strokeWidth={1.2} />
              {/* Feet (sandals) */}
              <ellipse cx={271} cy={530} rx={28} ry={8} fill="rgb(254 215 170 / 0.65)" />
              <ellipse cx={329} cy={530} rx={28} ry={8} fill="rgb(254 215 170 / 0.65)" />
              {/* Shield in left hand */}
              <ellipse cx={200} cy={330} rx={36} ry={56} fill="rgb(120 113 108 / 0.7)" stroke="rgb(254 215 170 / 0.7)" strokeWidth={1.5} />
              <line x1={200} y1={280} x2={200} y2={380} stroke="rgb(254 215 170 / 0.6)" strokeWidth={1.2} />
              <line x1={170} y1={330} x2={230} y2={330} stroke="rgb(254 215 170 / 0.6)" strokeWidth={1.2} />
              {/* Sword in right hand */}
              <rect x={406} y={300} width={8} height={120} fill="rgb(254 215 170 / 0.8)" />
              <rect x={394} y={300} width={32} height={6} fill="rgb(254 215 170 / 0.8)" />
              <rect x={408} y={420} width={4} height={14} fill="rgb(120 113 108)" />
            </g>

            {/* Leader lines and labels for each armour piece */}
            {ALL.map((p, i) => {
              const isOn = active === p.id;
              const isTop = p.id === "prayer";
              const right = p.labelX > VIEW_W / 2;
              const lines = wrapLabel(p.label);
              const anchor = isTop ? "middle" : right ? "start" : "end";
              const textY = isTop ? 20 : p.labelY + 6 - ((lines.length - 1) * 19) / 2;
              const b = sel.bind(p.id, `${p.label}: ${p.attaches}`);
              return (
                <g
                  key={p.id}
                  {...b}
                  style={{
                    ...b.style,
                    opacity: drawn ? (active && !isOn ? 0.6 : 1) : 0,
                    transition: `opacity 700ms ease ${drawn ? 0 : 500 + i * 130}ms`,
                  }}
                >
                  {/* Wide invisible targets: the marker, the leader and the label. */}
                  <circle cx={p.x} cy={isTop ? 38 : p.y} r={22} fill="transparent" />
                  {!isTop && (
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={right ? p.labelX - 8 : p.labelX + 8}
                      y2={p.labelY}
                      stroke="transparent"
                      strokeWidth={26}
                    />
                  )}
                  <rect
                    x={isTop ? p.labelX - 90 : right ? p.labelX - 4 : p.labelX - 176}
                    y={(isTop ? 20 : p.labelY) - 26}
                    width={180}
                    height={52}
                    fill="transparent"
                  />
                  {/* Leader line from piece to label */}
                  {!isTop && (
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={right ? p.labelX - 8 : p.labelX + 8}
                      y2={p.labelY}
                      stroke={isOn ? "rgb(249 115 22)" : "rgb(254 215 170 / 0.45)"}
                      strokeWidth={isOn ? 1.8 : 1}
                      strokeDasharray="3 3"
                      style={{ transition: "stroke 200ms" }}
                    />
                  )}
                  {/* Marker dot on the figure */}
                  {isOn && (
                    <circle
                      cx={p.x}
                      cy={isTop ? 38 : p.y}
                      r={13}
                      fill="none"
                      stroke="rgb(249 115 22)"
                      strokeWidth={1.4}
                      opacity={0.7}
                    />
                  )}
                  <circle
                    cx={p.x}
                    cy={isTop ? 38 : p.y}
                    r={isOn ? 7 : 5}
                    fill={isOn ? "rgb(249 115 22)" : "rgb(254 215 170)"}
                    stroke="rgb(15 23 42)"
                    strokeWidth={1}
                  />
                  {/* Label */}
                  <text
                    textAnchor={anchor}
                    fill={isOn ? "rgb(254 215 170)" : "rgb(255 255 255 / 0.9)"}
                    style={{
                      font: `${isOn ? "600" : "500"} 17px ui-serif, Georgia, serif`,
                      transition: "fill 200ms",
                    }}
                  >
                    {lines.map((line, li) => (
                      <tspan key={li} x={p.labelX} y={textY + li * 19}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </svg>
        </FigureScroller>

        <div className="min-h-[13rem] text-sm leading-relaxed" aria-live="polite">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
            {focused ? `Piece ${sel.index + 1} of ${ALL.length}` : "Stand firm"}
          </div>
          {focused ? (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
                {focused.label}
              </h3>
              <p className="mt-3 text-[15px] text-white/85">{focused.attaches}</p>
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
                  Put it on
                </div>
                <p className="text-[15px] italic leading-relaxed text-white/90">{focused.practice}</p>
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white">
                Not against flesh and blood.
              </h3>
              <p className="mt-2 text-[15px] italic text-white/75">
                There are six pieces, and prayer is the air they are all worn in. Paul wrote this from a
                Roman cell, watching the soldier chained to his arm. Choose any label to read about that piece.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The pieces of the armour"
        className="mt-5"
        items={ALL.map((p, i) => ({ id: p.id, label: p.label, n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
