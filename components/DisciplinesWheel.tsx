"use client";

import { useEffect, useState } from "react";
import { DISCIPLINES } from "@/data/resources/disciplines";
import { FigureFrame, PartRail, usePartSelection } from "@/components/library/PartRail";
import { ArrowIcon } from "@/components/library/icons";

// ─── Spiritual disciplines wheel ───────────────────────────────
// The eight historic disciplines arranged as spokes around a centre marked
// "Christ." None earns grace; together they prepare the soil. Choosing a spoke
// shows its one-line summary and a jump link to the section below.

const VIEW = 580;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_NODE = 196;
const R_NODE_INNER = 80;

const COLORS = [
  "#ea580c", "#dc2626", "#b45309", "#7c3aed",
  "#1d4ed8", "#0d9488", "#16a34a", "#facc15",
];

// Rounded so the server and the browser print the same coordinates.
function polar(r: number, t: number) {
  return {
    x: Math.round((CX + r * Math.cos(t)) * 100) / 100,
    y: Math.round((CY + r * Math.sin(t)) * 100) / 100,
  };
}

const ORDER = DISCIPLINES.map((d) => d.slug);

function shortName(name: string) {
  return name.split(" ")[0].replace("&", "·");
}

export default function DisciplinesWheel() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focus = active ? DISCIPLINES.find((d) => d.slug === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · the wheel"
      title="Eight practices with Christ at the centre"
      caption="Tap a spoke, or use the buttons and arrow keys, then jump to that discipline below."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_17.5rem]">
        <svg
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          className="mx-auto block h-auto w-full max-w-[520px]"
          role="group"
          aria-label="A wheel of the eight historic spiritual disciplines around a centre marked Christ."
        >
          <defs>
            <radialGradient id="dw-centre" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.75" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Centre halo */}
          <circle
            cx={CX}
            cy={CY}
            r={140}
            fill="url(#dw-centre)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 1200ms ease 600ms" }}
          />

          {/* Spokes from centre to each discipline */}
          {DISCIPLINES.map((d, i) => {
            const angle = (i / DISCIPLINES.length) * Math.PI * 2 - Math.PI / 2;
            const start = polar(R_NODE_INNER, angle);
            const end = polar(R_NODE, angle);
            const isOn = active === d.slug;
            return (
              <line
                key={`spoke-${d.slug}`}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke={COLORS[i % COLORS.length]}
                strokeWidth={isOn ? 2.6 : 1.5}
                strokeLinecap="round"
                opacity={active && !isOn ? 0.18 : isOn ? 0.95 : 0.55}
                style={{
                  strokeDasharray: 280,
                  strokeDashoffset: drawn ? 0 : 280,
                  transition: `stroke-dashoffset 900ms ease ${300 + i * 80}ms, opacity 200ms`,
                }}
              />
            );
          })}

          {/* Discipline nodes */}
          {DISCIPLINES.map((d, i) => {
            const angle = (i / DISCIPLINES.length) * Math.PI * 2 - Math.PI / 2;
            const p = polar(R_NODE, angle);
            // Labels sit further out along the spoke — except at 3 and 9 o'clock, where a
            // word beside the node would run off the edge, so it goes underneath instead.
            const sideways = Math.abs(Math.cos(angle)) > 0.9;
            const labelP = sideways ? { x: p.x, y: p.y + 42 } : polar(R_NODE + 44, angle);
            const isOn = active === d.slug;
            const dimmed = active && !isOn;
            const color = COLORS[i % COLORS.length];
            const b = sel.bind(d.slug, `${d.name}: ${d.oneLine}`);

            return (
              <g
                key={d.slug}
                {...b}
                style={{
                  ...b.style,
                  opacity: drawn ? (dimmed ? 0.5 : 1) : 0,
                  transition: `opacity 700ms ease ${drawn ? 0 : 500 + i * 90}ms`,
                }}
              >
                {/* A generous invisible target so a thumb doesn't have to aim. */}
                <circle cx={p.x} cy={p.y} r={36} fill="transparent" />
                {isOn && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={30}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.4}
                    opacity={0.5}
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isOn ? 22 : 18}
                  fill={color}
                  stroke="rgb(15 23 42)"
                  strokeWidth={1.5}
                />
                <text
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="rgb(15 23 42)"
                  style={{ font: "700 13px ui-sans-serif, system-ui, sans-serif" }}
                  aria-hidden
                >
                  {i + 1}
                </text>
                <text
                  x={labelP.x}
                  y={labelP.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isOn ? "rgb(254 215 170)" : "rgb(255 255 255 / 0.86)"}
                  style={{
                    font: `${isOn ? "600" : "500"} 16px ui-serif, Georgia, serif`,
                    letterSpacing: "0.02em",
                    transition: "fill 200ms",
                  }}
                >
                  {shortName(d.name)}
                </text>
              </g>
            );
          })}

          {/* Centre node — Christ */}
          <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 900ms ease 1300ms" }}>
            <circle
              cx={CX}
              cy={CY}
              r={56}
              fill="rgb(15 23 42)"
              stroke="rgb(249 115 22)"
              strokeWidth={2.4}
            />
            <text
              x={CX}
              y={CY - 8}
              textAnchor="middle"
              fill="rgb(253 186 116)"
              style={{ font: "italic 12px ui-serif, Georgia, serif" }}
            >
              centre
            </text>
            <text
              x={CX}
              y={CY + 15}
              textAnchor="middle"
              fill="rgb(255 237 213)"
              style={{ font: "700 20px ui-serif, Georgia, serif" }}
            >
              Christ
            </text>
          </g>
        </svg>

        <div className="min-h-[11rem] text-sm leading-relaxed" aria-live="polite">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
            {focus ? `Discipline ${ORDER.indexOf(focus.slug) + 1} of ${ORDER.length}` : "How saints have grown"}
          </div>
          {focus ? (
            <>
              <h3 className="mt-2 font-serif text-2xl text-white">{focus.name}</h3>
              <p className="mt-2 italic text-white/75">{focus.oneLine}</p>
              <a href={`#${focus.slug}`} className="btn btn-primary btn-sm mt-4">
                Read about this discipline
                <ArrowIcon size={14} className="rotate-90" />
              </a>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl text-white">Pick one and walk with it</h3>
              <p className="mt-2 italic text-white/75">
                Each one prepares the soil, though none of them earns anything. The centre of the
                wheel is a Person, Christ Himself, rather than another practice.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The eight disciplines"
        className="mt-5"
        items={DISCIPLINES.map((d, i) => ({ id: d.slug, label: shortName(d.name), n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
