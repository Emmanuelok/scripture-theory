"use client";

import { useEffect, useState } from "react";
import { TWELVE } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import {
  FigureFrame,
  PartRail,
  PartStepper,
  usePartSelection,
} from "@/components/library/PartRail";

// ─── The Twelve — a constellation around Christ ─────────────────
// The twelve apostles arranged as twelve points orbiting a central marker
// for Christ. Each node carries the name, the trade or background where
// Scripture gives one, and tradition about how the apostle ended.

const VIEW = 600;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_NODE = 206;
const R_LABEL = 254;

// Rounded so the server and the browser print the same coordinates.
function polar(r: number, t: number) {
  return {
    x: Math.round((CX + r * Math.cos(t)) * 100) / 100,
    y: Math.round((CY + r * Math.sin(t)) * 100) / 100,
  };
}

const ORDER = TWELVE.map((a) => a.id);

/** "James (the Greater)" → ["James", "(the Greater)"] so long names fit on two lines. */
function nameLines(name: string): [string, string | null] {
  const i = name.indexOf(" (");
  if (i > 0) return [name.slice(0, i), name.slice(i + 1)];
  const j = name.indexOf(" ");
  return j > 0 ? [name.slice(0, j), name.slice(j + 1)] : [name, null];
}

export default function ApostlesConstellation() {
  const [drawn, setDrawn] = useState(false);
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focused = active ? TWELVE.find((a) => a.id === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · the Twelve"
      title="The Twelve around Christ"
      action={<PartStepper index={sel.index} total={TWELVE.length} onStep={sel.step} noun="apostle" />}
      caption="Mark 3:14 — He appointed twelve, that they might be with Him. Tap a name, or use the buttons and the arrow keys, to read about each apostle."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_19rem]">
        <svg
          viewBox={`0 0 ${VIEW} ${VIEW}`}
          className="mx-auto block h-auto w-full max-w-[560px]"
          role="group"
          aria-label="The twelve apostles arranged around Christ at the centre."
        >
          <defs>
            <radialGradient id="ac-centre" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.75" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx={CX}
            cy={CY}
            r={140}
            fill="url(#ac-centre)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 1200ms ease 500ms" }}
          />

          {/* Lines from each apostle to Christ */}
          {TWELVE.map((a, i) => {
            const angle = -Math.PI / 2 + (i / TWELVE.length) * Math.PI * 2;
            const p = polar(R_NODE - 16, angle);
            const c = polar(70, angle);
            const isJudas = a.id === "judas";
            const isOn = active === a.id;
            return (
              <line
                key={`line-${a.id}`}
                x1={c.x}
                y1={c.y}
                x2={p.x}
                y2={p.y}
                stroke={
                  isJudas
                    ? "rgb(168 162 158 / 0.5)"
                    : isOn
                      ? "rgb(253 186 116 / 0.95)"
                      : "rgb(254 215 170 / 0.35)"
                }
                strokeWidth={isOn ? 2 : 1}
                style={{
                  strokeDasharray: isJudas ? "3 4" : 280,
                  strokeDashoffset: drawn ? 0 : 280,
                  transition: `stroke-dashoffset 1000ms ease ${300 + i * 80}ms, stroke 200ms`,
                }}
              />
            );
          })}

          {/* Apostle nodes */}
          {TWELVE.map((a, i) => {
            const angle = -Math.PI / 2 + (i / TWELVE.length) * Math.PI * 2;
            const p = polar(R_NODE, angle);
            // Labels at 3 and 9 o'clock sit beside their dot, so they need a little more room.
            const lp = polar(R_LABEL + 10 * Math.cos(angle) ** 2, angle);
            const isOn = active === a.id;
            const isJudas = a.id === "judas";
            const color = isJudas ? "rgb(168 162 158)" : "rgb(254 215 170)";
            const [line1, line2] = nameLines(a.name);
            const b = sel.bind(a.id, a.also ? `${a.name}, also called ${a.also}` : a.name);

            return (
              <g
                key={a.id}
                {...b}
                style={{
                  ...b.style,
                  opacity: drawn ? (active && !isOn ? 0.6 : 1) : 0,
                  transition: `opacity 600ms ease ${drawn ? 0 : 500 + i * 70}ms`,
                }}
              >
                {/* A generous invisible target covering the dot and its label. */}
                <circle cx={(p.x + lp.x) / 2} cy={(p.y + lp.y) / 2} r={44} fill="transparent" />
                {isOn && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={20}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.4}
                    opacity={0.6}
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isOn ? 12 : 10}
                  fill={isOn && !isJudas ? "rgb(251 146 60)" : color}
                  stroke="rgb(15 23 42)"
                  strokeWidth={1.4}
                />
                <text
                  x={lp.x}
                  y={lp.y + (line2 ? -3 : 5)}
                  textAnchor="middle"
                  fill={isOn ? "rgb(254 215 170)" : isJudas ? "rgb(214 211 209)" : "rgb(255 255 255 / 0.9)"}
                  style={{
                    font: `${isOn ? "600" : "500"} 15px ui-serif, Georgia, serif`,
                    letterSpacing: "0.01em",
                    transition: "fill 200ms",
                  }}
                >
                  <tspan x={lp.x}>{line1}</tspan>
                  {line2 && (
                    <tspan x={lp.x} dy={15} style={{ fontSize: 12, fontStyle: "italic" }}>
                      {line2}
                    </tspan>
                  )}
                </text>
              </g>
            );
          })}

          {/* Christ at the centre */}
          <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 900ms ease 1300ms" }}>
            <circle
              cx={CX}
              cy={CY}
              r={52}
              fill="rgb(15 23 42)"
              stroke="rgb(249 115 22)"
              strokeWidth={2.4}
            />
            <text
              x={CX}
              y={CY + 7}
              textAnchor="middle"
              fill="rgb(255 237 213)"
              style={{ font: "700 20px ui-serif, Georgia, serif", letterSpacing: "0.02em" }}
            >
              Christ
            </text>
          </g>
        </svg>

        <div className="min-h-[13rem] text-sm leading-relaxed" aria-live="polite">
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
            {focused ? `Apostle ${sel.index + 1} of ${TWELVE.length}` : "The Twelve"}
          </div>
          {focused ? (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
                {focused.name}
              </h3>
              {focused.also && (
                <p className="mt-1 text-sm italic text-[rgb(var(--gold-bright))]">
                  also: {focused.also}
                </p>
              )}
              <p className="mt-3 text-[15px] text-white/85">{focused.background}</p>
              <p className="mt-3 italic text-white/65">{focused.endTradition}</p>
              <p className="mt-3 text-sm">
                <RefLink
                  reference={focused.ref}
                  className="font-medium text-[rgb(var(--gold-bright))]"
                />
              </p>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white">
                Jesus called ordinary men
              </h3>
              <p className="mt-2 text-[15px] italic text-white/75">
                He chose fishermen, a tax collector, a zealot, and a traitor, so the world would know
                the power is His, not theirs. Choose any name to read about him.
              </p>
              <p className="mt-3 text-xs text-white/50">
                The dotted line is Judas, who walked from the circle into the dark.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The twelve apostles"
        className="mt-5"
        items={TWELVE.map((a, i) => ({ id: a.id, label: a.name, n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
