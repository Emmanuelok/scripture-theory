"use client";

import { useEffect, useRef, useState } from "react";
import { LAST_WORDS as WORDS } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import {
  FigureFrame,
  FigureScroller,
  PartRail,
  PartStepper,
  centerFigureOn,
  usePartSelection,
} from "@/components/library/PartRail";

// ─── The Seven Last Words from the Cross ───────────────────────
// The seven sayings of Jesus on the cross, in the traditional order. They
// are spread along a horizontal cross-beam, each anchored to a small
// vertical mark — like stations. The sixth word ("It is finished")
// receives a brighter highlight: the climax of redemption.

const VIEW_W = 1100;
const VIEW_H = 360;
const ORDER = WORDS.map((w) => w.n);

export default function SevenLastWords() {
  const [drawn, setDrawn] = useState(false);
  const sel = usePartSelection<number>(ORDER);
  const active = sel.active;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focused = active ? WORDS.find((w) => w.n === active) : null;

  // Crossbeam x positions
  const beamY = 200;
  const xs = WORDS.map((_, i) => Math.round(100 + (i * (VIEW_W - 200)) / (WORDS.length - 1)));

  // On a phone the beam is wider than the frame: keep the chosen saying in view.
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = sel.pinned;
  useEffect(() => {
    if (pinned === null) return;
    centerFigureOn(scroller.current, (100 + ((pinned - 1) * (VIEW_W - 200)) / (WORDS.length - 1)) / VIEW_W);
  }, [pinned]);

  return (
    <FigureFrame
      eyebrow="Figure · from the four Gospels"
      title="The seven sayings from the cross"
      action={<PartStepper index={sel.index} total={WORDS.length} onStep={sel.step} noun="word" />}
      caption="These seven sayings are gathered from the four Gospels and set in their traditional order. The climax comes with the sixth: “It is finished.” Tap a mark, or use the buttons and arrow keys, to hear each one."
    >
      <FigureScroller minWidth={760} scrollRef={scroller}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full"
          role="group"
          aria-label="The seven last words of Jesus from the cross."
        >
          <defs>
            <linearGradient id="sw-beam" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(120 113 108)" />
              <stop offset="50%" stopColor="rgb(249 115 22)" />
              <stop offset="100%" stopColor="rgb(120 113 108)" />
            </linearGradient>
            <radialGradient id="sw-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.65" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Halo around the cross */}
          <ellipse cx={VIEW_W / 2} cy={beamY} rx={500} ry={120} fill="url(#sw-glow)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 1400ms ease 500ms" }} />

          {/* Cross beam (horizontal) */}
          <rect
            x={60} y={beamY - 4}
            width={VIEW_W - 120} height={8}
            rx={3}
            fill="url(#sw-beam)"
            style={{
              opacity: drawn ? 1 : 0,
              transition: "opacity 1200ms ease 400ms",
            }}
          />
          {/* Cross beam (vertical) at centre */}
          <rect
            x={VIEW_W / 2 - 4} y={60}
            width={8} height={260}
            rx={3}
            fill="url(#sw-beam)"
            style={{
              opacity: drawn ? 1 : 0,
              transition: "opacity 1200ms ease 600ms",
            }}
          />

          {/* INRI title plate */}
          <rect x={VIEW_W / 2 - 28} y={64} width={56} height={20} rx={3} fill="rgb(15 23 42)" stroke="rgb(254 215 170 / 0.6)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 800ms ease 1500ms" }} />
          <text x={VIEW_W / 2} y={78} textAnchor="middle" className="fill-flame-200"
            style={{ font: "700 11px ui-serif, Georgia, serif", letterSpacing: "0.18em", opacity: drawn ? 1 : 0, transition: "opacity 800ms ease 1600ms" }}>
            INRI
          </text>

          {/* Saying nodes along the beam */}
          {WORDS.map((w, i) => {
            const x = xs[i];
            const isOn = active === w.n;
            const isClimax = w.n === 6;
            const above = i % 2 === 0;
            const labelY = above ? beamY - 52 : beamY + 74;
            const b = sel.bind(w.n, `${w.n}. ${w.saying}: ${w.fullText}`);
            return (
              <g
                key={w.n}
                {...b}
                style={{
                  ...b.style,
                  opacity: drawn ? (active && !isOn ? 0.6 : 1) : 0,
                  transition: `opacity 700ms ease ${drawn ? 0 : 600 + i * 130}ms`,
                }}
              >
                {/* A tall invisible target covering the mark and its label. */}
                <rect
                  x={x - 70}
                  y={above ? beamY - 96 : beamY - 24}
                  width={140}
                  height={122}
                  fill="transparent"
                />
                {/* tick to the label */}
                <line
                  x1={x}
                  y1={beamY}
                  x2={x}
                  y2={above ? beamY - 30 : beamY + 30}
                  stroke={isOn ? "rgb(253 186 116)" : "rgb(254 215 170 / 0.4)"}
                  strokeWidth={isOn ? 2 : 1.2}
                />
                {/* node */}
                {(isOn || isClimax) && (
                  <circle
                    cx={x}
                    cy={beamY}
                    r={isOn ? 20 : 17}
                    fill="none"
                    stroke={isClimax ? "rgb(249 115 22)" : "rgb(254 215 170)"}
                    strokeWidth={1.4}
                    opacity={isOn ? 0.9 : 0.55}
                  />
                )}
                <circle
                  cx={x}
                  cy={beamY}
                  r={isClimax ? 13 : isOn ? 12 : 10}
                  fill={isClimax ? "rgb(249 115 22)" : "rgb(254 215 170)"}
                  stroke="rgb(15 23 42)"
                  strokeWidth={1.2}
                />
                {/* number */}
                <text
                  x={x}
                  y={beamY + 4.5}
                  textAnchor="middle"
                  style={{
                    font: "700 12px ui-sans-serif, system-ui",
                    fill: "rgb(15 23 42)",
                    pointerEvents: "none",
                  }}
                >
                  {w.n}
                </text>
                {/* short label */}
                <text
                  x={x}
                  y={labelY}
                  textAnchor="middle"
                  fill={isClimax || isOn ? "rgb(254 215 170)" : "rgb(255 255 255 / 0.9)"}
                  style={{ font: `${isClimax || isOn ? "600" : "500"} 16px ui-serif, Georgia, serif` }}
                >
                  {w.saying}
                </text>
                {/* ref */}
                <text
                  x={x}
                  y={labelY + (above ? -19 : 19)}
                  textAnchor="middle"
                  fill="rgb(255 255 255 / 0.65)"
                  style={{ font: "italic 13px ui-serif, Georgia, serif" }}
                >
                  {w.ref}
                </text>
              </g>
            );
          })}
        </svg>
      </FigureScroller>

      <div
        aria-live="polite"
        className="mt-4 min-h-[7.5rem] rounded-2xl border border-white/10 bg-white/[0.05] p-4 md:p-5"
      >
        {focused ? (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              Word {focused.n} of {WORDS.length} · {focused.saying} ·{" "}
              <RefLink reference={focused.ref} className="text-[rgb(var(--gold-bright))]" />
            </div>
            <p className="mt-2 font-serif text-xl italic leading-snug text-white md:text-2xl">
              &ldquo;{focused.fullText}&rdquo;
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{focused.context}</p>
          </>
        ) : (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              How to read it
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-white/75">
              Each mark on the beam is one saying, in order from left to right. Choose one to read
              the words and the moment they were spoken.
            </p>
          </>
        )}
      </div>

      <PartRail
        label="The seven last words"
        className="mt-4"
        items={WORDS.map((w) => ({ id: w.n, label: w.saying, n: w.n }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
