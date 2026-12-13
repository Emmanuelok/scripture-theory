"use client";

import { useEffect, useRef, useState } from "react";
import { BEATITUDES } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import {
  FigureFrame,
  FigureScroller,
  PartRail,
  PartStepper,
  centerFigureOn,
  usePartSelection,
} from "@/components/library/PartRail";

// ─── The Beatitudes — a ladder ─────────────────────────────────
// Matthew 5:3-12 opens the Sermon on the Mount with eight blessings. The
// figure shows them as ascending stair-steps, each step naming the posture
// Jesus calls blessed; choosing a step shows the whole verse and its promise.

const VIEW_W = 960;
const VIEW_H = 590;
const ORDER = BEATITUDES.map((b) => b.num);

/** Break a step label into at most two lines that fit the width of a step. */
function wrapLabel(label: string): string[] {
  const words = label.split(" ");
  if (label.length <= 14 || words.length === 1) return [label];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ").length;
    const b = words.slice(i).join(" ").length;
    const diff = Math.abs(a - b);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

export default function BeatitudesLadder() {
  const [drawn, setDrawn] = useState(false);
  const sel = usePartSelection<number>(ORDER);
  const active = sel.active;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focus = active ? BEATITUDES.find((b) => b.num === active) : null;

  // Step geometry — each beatitude is a step rising up
  const stepW = 110;
  const stepH = 58;
  const baseY = VIEW_H - 60;
  const startX = 40;

  // On a phone the staircase is wider than the frame: keep the chosen step in view.
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = sel.pinned;
  useEffect(() => {
    if (pinned === null) return;
    centerFigureOn(scroller.current, (startX + (pinned - 0.5) * stepW) / VIEW_W);
  }, [pinned]);

  return (
    <FigureFrame
      eyebrow="Figure · Matthew 5:3–10"
      title="Eight steps into the kingdom."
      action={<PartStepper index={sel.index} total={BEATITUDES.length} onStep={sel.step} noun="blessing" />}
      caption="Jesus opens His great sermon by overturning the world's idea of blessing. Tap a step — or use the buttons and the arrow keys — to read its promise. The whole staircase ends in His kingdom."
    >
      <FigureScroller minWidth={680} scrollRef={scroller}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full"
          role="group"
          aria-label="A staircase of the eight beatitudes from Matthew 5:3-12."
        >
          <defs>
            <linearGradient id="bl-step" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="bl-step-active" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(254 240 199)" />
              <stop offset="100%" stopColor="rgb(234 88 12)" />
            </linearGradient>
            <radialGradient id="bl-kingdom-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.8" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.2" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Kingdom glow above the highest step */}
          <ellipse
            cx={startX + 7 * stepW + stepW / 2}
            cy={baseY - 8 * stepH + 20}
            rx={180}
            ry={50}
            fill="url(#bl-kingdom-glow)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 1400ms ease 1500ms" }}
          />
          <text
            x={startX + 7 * stepW + stepW / 2}
            y={baseY - 8 * stepH - 16}
            textAnchor="middle"
            fill="rgb(254 215 170)"
            style={{
              font: "italic 700 17px ui-serif, Georgia, serif",
              opacity: drawn ? 1 : 0,
              transition: "opacity 1400ms ease 1700ms",
            }}
          >
            the kingdom of heaven
          </text>

          {/* Steps */}
          {BEATITUDES.map((b, i) => {
            const x = startX + i * stepW;
            const y = baseY - (i + 1) * stepH;
            const isOn = active === b.num;
            const lines = wrapLabel(b.posture);
            const bound = sel.bind(b.num, `${b.num}. ${b.posture}: ${b.promise}`);
            return (
              <g
                key={b.num}
                {...bound}
                style={{
                  ...bound.style,
                  opacity: drawn ? (active && !isOn ? 0.72 : 1) : 0,
                  transition: `opacity 700ms ease ${drawn ? 0 : 400 + i * 130}ms`,
                }}
              >
                {/* The column under the step, so the whole stair is one easy target. */}
                <rect
                  x={x}
                  y={y}
                  width={stepW}
                  height={baseY - y}
                  fill="rgb(254 215 170)"
                  opacity={isOn ? 0.16 : 0.06}
                  rx={4}
                />
                <rect
                  x={x}
                  y={y}
                  width={stepW}
                  height={stepH}
                  fill={isOn ? "url(#bl-step-active)" : "url(#bl-step)"}
                  stroke={isOn ? "rgb(255 247 237)" : "rgb(15 23 42)"}
                  strokeWidth={isOn ? 2 : 1.5}
                  rx={4}
                  style={{ transition: "fill 200ms" }}
                />
                {/* Numbered badge, riding the top-left corner */}
                <circle
                  cx={x + 6}
                  cy={y + 2}
                  r={13}
                  fill="rgb(15 23 42)"
                  stroke="rgb(254 215 170)"
                  strokeWidth={1.2}
                />
                <text
                  x={x + 6}
                  y={y + 7}
                  textAnchor="middle"
                  style={{ font: "700 13px ui-sans-serif, system-ui", fill: "rgb(254 215 170)" }}
                >
                  {b.num}
                </text>
                {/* Posture label on the step */}
                <text
                  textAnchor="middle"
                  style={{
                    font: "600 12.5px ui-sans-serif, system-ui",
                    fill: "rgb(15 23 42)",
                    letterSpacing: "0.01em",
                  }}
                >
                  {lines.map((line, li) => (
                    <tspan
                      key={li}
                      x={x + stepW / 2}
                      y={y + stepH / 2 + 4.5 + (li - (lines.length - 1) / 2) * 15}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>
            );
          })}

          {/* Base labels */}
          <text
            x={startX}
            y={baseY + 30}
            fill="rgb(253 186 116)"
            style={{
              font: "italic 500 13px ui-sans-serif, system-ui",
              letterSpacing: "0.08em",
              opacity: drawn ? 1 : 0,
              transition: "opacity 800ms ease 1300ms",
            }}
          >
            BEGIN HERE — Matthew 5:3
          </text>
          <text
            x={VIEW_W - 40}
            y={baseY + 30}
            textAnchor="end"
            fill="rgb(253 186 116)"
            style={{
              font: "italic 500 13px ui-sans-serif, system-ui",
              letterSpacing: "0.08em",
              opacity: drawn ? 1 : 0,
              transition: "opacity 800ms ease 1400ms",
            }}
          >
            ↑ rejoice & be exceedingly glad
          </text>
        </svg>
      </FigureScroller>

      <div
        aria-live="polite"
        className="mt-4 min-h-[7.5rem] rounded-2xl border border-white/10 bg-white/[0.05] p-4 md:p-5"
      >
        {focus ? (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              Blessing {focus.num} of {BEATITUDES.length} ·{" "}
              <RefLink reference={focus.scripture} className="text-[rgb(var(--gold-bright))]" />
            </div>
            <p className="mt-2 font-serif text-xl italic leading-snug text-white md:text-2xl">
              &ldquo;{focus.text}&rdquo;
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/70">{focus.note}</p>
          </>
        ) : (
          <>
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[rgb(var(--gold-bright))]">
              How to read it
            </div>
            <p className="mt-2 text-[15px] leading-relaxed text-white/75">
              Each step names a posture Jesus calls blessed. Choose one to read the whole verse and
              the promise He attaches to it.
            </p>
          </>
        )}
      </div>

      <PartRail
        label="The eight beatitudes"
        className="mt-4"
        items={BEATITUDES.map((b) => ({ id: b.num, label: b.posture, n: b.num }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
