"use client";

import { useEffect, useState } from "react";
import quotations from "@/data/quotes/components-LordsPrayerDiagram.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


// ─── The Lord's Prayer — structure diagram ─────────────────────
// The prayer Jesus taught has a shape: an address ("Our Father"), three
// petitions oriented to God ("Your name… Your kingdom… Your will"), three
// oriented to us ("daily bread… forgive us… deliver us"), and a doxology
// that returns to Him. The figure makes the architecture visible.

type Petition = {
  id: string;
  phrase: string;
  /** Shorter words for the drawing, where the whole petition does not fit. */
  label?: string;
  meditation: string;
};

const ADDRESS: Petition = {
  id: "address",
  phrase: `${bible("Matthew 6:9 | Our Father in heaven")},`,
  meditation: "We begin as children who belong, not as orphans.",
};
const DOXOLOGY: Petition = {
  id: "doxology",
  phrase: bible("Matthew 6:13 WEB | For yours … Amen"),
  meditation: "We end where we began, with Him. (These closing words are from the World English Bible; the oldest copies of Matthew end with the petition before.)",
};
const GODWARD: Petition[] = [
  { id: "name",   phrase: bible("Matthew 6:9 | hallowed be Your name"),                            meditation: "His glory comes before our needs." },
  { id: "kingdom", phrase: `${bible("Matthew 6:10 | Your kingdom come")},`,                                meditation: "We ask the King's rule to come here." },
  { id: "will",    phrase: bible("Matthew 6:10 | Your will … in heaven"),   meditation: "May earth look more like heaven today." },
];
const USWARD: Petition[] = [
  { id: "bread",   phrase: bible("Matthew 6:11"),                 meditation: "We ask for today's bread, not next year's, because trust is daily." },
  { id: "forgive", phrase: bible("Matthew 6:12"), label: `${bible("Matthew 6:12 | ^forgive us our debts")}…`, meditation: "Forgiven people forgive." },
  { id: "deliver", phrase: bible("Matthew 6:13"), label: `${bible("Matthew 6:13 | ^lead us not into temptation")}…`, meditation: "We are weak; Father, steer and rescue." },
];

const VIEW_W = 800;
const VIEW_H = 540;

export default function LordsPrayerDiagram() {
  const [active, setActive] = useState<string | null>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focused: Petition | null = active
    ? [ADDRESS, ...GODWARD, ...USWARD, DOXOLOGY].find((p) => p.id === active) ?? null
    : null;

  // Layout: Address top centre, Godward column left, Usward column right,
  // Doxology bottom centre. Spines from address downward to each column.
  const CX = VIEW_W / 2;
  const colYStart = 160;
  const colYStep = 90;
  const leftX = CX - 200;
  const rightX = CX + 200;
  const addressY = 60;
  const doxologyY = VIEW_H - 50;

  function NodeRect({ x, y, label, id, side }: { x: number; y: number; label: string; id: string; side?: "godward" | "usward" | "anchor" }) {
    const isOn = active === id;
    const color = side === "godward" ? "rgb(245 158 11)" : side === "usward" ? "rgb(249 115 22)" : "rgb(254 215 170)";
    return (
      <g
        tabIndex={0}
        role="button"
        aria-label={label}
        onMouseEnter={() => setActive(id)}
        onMouseLeave={() => setActive((c) => (c === id ? null : c))}
        onFocus={() => setActive(id)}
        onClick={() => setActive((c) => (c === id ? null : id))}
        style={{ cursor: "pointer" }}
      >
        <rect
          x={x - 170}
          y={y - 26}
          width={340}
          height={52}
          rx={26}
          fill={isOn ? "rgb(30 41 59)" : "rgb(15 23 42)"}
          stroke={isOn ? color : "rgb(255 255 255 / 0.18)"}
          strokeWidth={isOn ? 2 : 1}
          style={{ transition: "stroke 200ms, fill 200ms" }}
        />
        <text
          x={x}
          y={y + 5}
          textAnchor="middle"
          fill={isOn ? color : "rgb(248 250 252)"}
          style={{ font: "italic 13px ui-serif, Georgia, serif", pointerEvents: "none", transition: "fill 200ms" }}
        >
          {label}
        </text>
      </g>
    );
  }

  return (
    <figure className="surface-night relative overflow-hidden rounded-[2rem] border p-4 shadow-lift md:p-6">
      <span aria-hidden className="night-wash" />
      <div className="scrollbar-none relative -mx-2 overflow-x-auto md:mx-0">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block w-full min-w-[640px] h-auto"
          role="group"
          aria-label="A diagram of the Lord's Prayer: the address, three Godward petitions, three usward petitions and the doxology."
        >
          <defs>
            <linearGradient id="lp-godward" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(245 158 11)" stopOpacity="0.7" />
              <stop offset="100%" stopColor="rgb(245 158 11)" stopOpacity="0.15" />
            </linearGradient>
            <linearGradient id="lp-usward" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(249 115 22)" stopOpacity="0.15" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Column spines */}
          <line x1={leftX} y1={addressY + 30} x2={leftX} y2={doxologyY - 30} stroke="url(#lp-godward)" strokeWidth={2}
            style={{ strokeDasharray: 600, strokeDashoffset: drawn ? 0 : 600, transition: "stroke-dashoffset 1400ms ease 400ms" }} />
          <line x1={rightX} y1={addressY + 30} x2={rightX} y2={doxologyY - 30} stroke="url(#lp-usward)" strokeWidth={2}
            style={{ strokeDasharray: 600, strokeDashoffset: drawn ? 0 : 600, transition: "stroke-dashoffset 1400ms ease 600ms" }} />

          {/* From Address down to top of each column */}
          <path
            d={`M ${CX} ${addressY + 26} C ${CX - 50} ${addressY + 60}, ${leftX + 50} ${colYStart - 60}, ${leftX} ${colYStart - 26}`}
            fill="none"
            stroke="rgb(245 158 11 / 0.6)"
            strokeWidth={2}
            style={{ strokeDasharray: 400, strokeDashoffset: drawn ? 0 : 400, transition: "stroke-dashoffset 1400ms ease 700ms" }}
          />
          <path
            d={`M ${CX} ${addressY + 26} C ${CX + 50} ${addressY + 60}, ${rightX - 50} ${colYStart - 60}, ${rightX} ${colYStart - 26}`}
            fill="none"
            stroke="rgb(249 115 22 / 0.6)"
            strokeWidth={2}
            style={{ strokeDasharray: 400, strokeDashoffset: drawn ? 0 : 400, transition: "stroke-dashoffset 1400ms ease 800ms" }}
          />

          {/* From bottom of columns to Doxology */}
          <path
            d={`M ${leftX} ${colYStart + colYStep * 2 + 26} C ${leftX + 50} ${doxologyY - 60}, ${CX - 50} ${doxologyY - 60}, ${CX} ${doxologyY - 26}`}
            fill="none"
            stroke="rgb(245 158 11 / 0.6)"
            strokeWidth={2}
            style={{ strokeDasharray: 400, strokeDashoffset: drawn ? 0 : 400, transition: "stroke-dashoffset 1400ms ease 1500ms" }}
          />
          <path
            d={`M ${rightX} ${colYStart + colYStep * 2 + 26} C ${rightX - 50} ${doxologyY - 60}, ${CX + 50} ${doxologyY - 60}, ${CX} ${doxologyY - 26}`}
            fill="none"
            stroke="rgb(249 115 22 / 0.6)"
            strokeWidth={2}
            style={{ strokeDasharray: 400, strokeDashoffset: drawn ? 0 : 400, transition: "stroke-dashoffset 1400ms ease 1600ms" }}
          />

          {/* Column captions */}
          <text x={leftX} y={addressY + 80} textAnchor="middle" className="fill-flame-300"
            style={{ font: "italic 500 11px ui-sans-serif, system-ui", letterSpacing: "0.06em", opacity: drawn ? 1 : 0, transition: "opacity 800ms ease 1100ms" }}>
            GODWARD ↓
          </text>
          <text x={rightX} y={addressY + 80} textAnchor="middle" className="fill-flame-300"
            style={{ font: "italic 500 11px ui-sans-serif, system-ui", letterSpacing: "0.06em", opacity: drawn ? 1 : 0, transition: "opacity 800ms ease 1200ms" }}>
            USWARD ↓
          </text>

          {/* Address */}
          <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 700ms ease 200ms" }}>
            <NodeRect x={CX} y={addressY} label={ADDRESS.phrase} id={ADDRESS.id} side="anchor" />
          </g>

          {/* Godward column */}
          {GODWARD.map((p, i) => (
            <g key={p.id} style={{ opacity: drawn ? 1 : 0, transition: `opacity 700ms ease ${800 + i * 120}ms` }}>
              <NodeRect x={leftX} y={colYStart + i * colYStep} label={p.label ?? p.phrase} id={p.id} side="godward" />
            </g>
          ))}

          {/* Usward column */}
          {USWARD.map((p, i) => (
            <g key={p.id} style={{ opacity: drawn ? 1 : 0, transition: `opacity 700ms ease ${900 + i * 120}ms` }}>
              <NodeRect x={rightX} y={colYStart + i * colYStep} label={p.label ?? p.phrase} id={p.id} side="usward" />
            </g>
          ))}

          {/* Doxology */}
          <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 700ms ease 1800ms" }}>
            <NodeRect x={CX} y={doxologyY} label={`${bible("Matthew 6:13 WEB | For yours is the Kingdom")}… ${bible("Matthew 6:13 WEB | Amen")}`} id={DOXOLOGY.id} side="anchor" />
          </g>
        </svg>
      </div>

      <figcaption className="relative mt-4 min-h-[3rem] px-2 text-sm leading-relaxed md:px-0" aria-live="polite">
        {focused ? (
          <div>
            <span className="text-[10px] uppercase tracking-widest text-flame-300 mr-2">Pray slowly</span>
            <span className="font-serif text-ink-50">{focused.phrase}</span>
            <span className="block mt-1 text-ink-300 italic">{focused.meditation}</span>
          </div>
        ) : (
          <span className="italic text-ink-400">
            Jesus gave the prayer a shape. We begin by belonging to the Father, then glorify Him in the three Godward
            petitions, ask in the three usward petitions and return to Him in the doxology. Hover over any line to read it slowly.
          </span>
        )}
      </figcaption>
    </figure>
  );
}
