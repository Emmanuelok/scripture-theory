"use client";

import { useEffect, useMemo, useRef } from "react";
import { useStepReveal } from "./figure-utils/useStepReveal";
import StepControls, { StepProgress } from "./figure-utils/StepControls";
import { FigureFrame, FigureScroller, centerFigureOn } from "@/components/library/PartRail";

// ─── Sermon on the Mount — the structural sweep ────────────────
// Matthew 5-7 is not a loose collection of sayings but a carefully built
// teaching. Eight sections rise from the Beatitudes through deeper Torah,
// hidden righteousness, and warnings, to the climax: two builders. Walks
// through the sermon one movement at a time.

type Section = {
  num: string;
  title: string;
  refs: string;
  blurb: string;
};

const SECTIONS: Section[] = [
  { num: "01", title: "Beatitudes",            refs: "5:3-12",  blurb: "Eight blessings that paint a portrait of kingdom life." },
  { num: "02", title: "Salt & Light",          refs: "5:13-16", blurb: "Identity comes before behaviour, and the world is meant to see it." },
  { num: "03", title: "Christ & the Law",      refs: "5:17-20", blurb: "Christ fulfils the Law rather than abolishing it, and our righteousness must exceed that of the Pharisees." },
  { num: "04", title: "Six antitheses",        refs: "5:21-48", blurb: "Anger, lust, divorce, oaths, retaliation and enemies: in each one the law reaches the heart." },
  { num: "05", title: "Righteousness in secret", refs: "6:1-18", blurb: "Giving, prayer (with the Lord's Prayer) and fasting, all done for the Father who sees." },
  { num: "06", title: "Treasure & anxiety",    refs: "6:19-34", blurb: "Your treasure shows where your heart is. Jesus speaks of the single eye and calls us to seek first the kingdom." },
  { num: "07", title: "Judging & asking",      refs: "7:1-12",  blurb: "Take the plank out of your own eye first. Ask, seek and knock, and live by the Golden Rule." },
  { num: "08", title: "Two builders",          refs: "7:13-29", blurb: "Jesus ends with the narrow way, false prophets and the house on the rock, and the crowd is astonished." },
];

const VIEW_W = 1200;
const VIEW_H = 380;

export default function SermonOnMountSweep() {
  const state = useStepReveal(SECTIONS.length, 1700);
  const { step } = state;
  const activeIdx = step > 0 ? step - 1 : -1;
  const focused = activeIdx >= 0 ? SECTIONS[activeIdx] : null;

  // X positions across width
  const xs = useMemo(() => SECTIONS.map((_, i) => 90 + (i * (VIEW_W - 180)) / (SECTIONS.length - 1)), []);
  const Y_BASE = VIEW_H - 100;
  const RISE = 160;
  const ys = useMemo(() => SECTIONS.map((_, i) => Y_BASE - (i / (SECTIONS.length - 1)) * RISE), []);

  // Per-segment paths between consecutive sections (revealed step by step).
  const segments = useMemo(() => {
    const out: { i: number; d: string }[] = [];
    for (let i = 0; i < SECTIONS.length - 1; i++) {
      const px = xs[i];
      const py = ys[i];
      const cx = xs[i + 1];
      const cy = ys[i + 1];
      const mx = (px + cx) / 2;
      const my = (py + cy) / 2 - 18;
      out.push({ i, d: `M ${px} ${py} Q ${mx} ${my}, ${cx} ${cy}` });
    }
    return out;
  }, [xs, ys]);

  // On a phone the sweep is wider than the frame: follow the current step.
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (activeIdx < 0) return;
    centerFigureOn(scroller.current, xs[activeIdx] / VIEW_W);
  }, [activeIdx, xs]);

  return (
    <FigureFrame
      eyebrow={
        <>
          Step {Math.max(1, step)} of {SECTIONS.length}
          {focused && <> · Matthew {focused.refs}</>}
        </>
      }
      title={focused ? focused.title : "Sermon on the Mount"}
      action={<StepControls state={state} />}
      caption="This takes you through Matthew 5–7 one movement at a time. Use the buttons to step through, or jump to any section below."
    >
      <p className="-mt-2 mb-4 min-h-[2.75rem] max-w-2xl text-[15px] italic leading-relaxed text-white/75" aria-live="polite">
        {focused ? focused.blurb : ""}
      </p>

      <StepProgress state={state} />

      <FigureScroller minWidth={860} scrollRef={scroller}>
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Sermon on the Mount, step ${Math.max(1, step)} of ${SECTIONS.length}.`}
        >
          <defs>
            <linearGradient id="som-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgb(254 215 170)" />
              <stop offset="50%" stopColor="rgb(249 115 22)" />
              <stop offset="100%" stopColor="rgb(254 240 199)" />
            </linearGradient>
            <radialGradient id="som-peak" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.65" />
              <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.18" />
              <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Halo at the climax — appears only when the climax step is reached */}
          {step >= SECTIONS.length && (
            <ellipse cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} rx={140} ry={70} fill="url(#som-peak)"
              style={{ opacity: 1, transition: "opacity 1200ms ease" }} />
          )}

          {/* Segments — revealed step by step */}
          {segments.map((seg) => {
            const visible = step >= seg.i + 2;
            return (
              <path
                key={`seg-${seg.i}`}
                d={seg.d}
                fill="none"
                stroke="url(#som-line)"
                strokeWidth={3}
                strokeLinecap="round"
                style={{
                  strokeDasharray: 320,
                  strokeDashoffset: visible ? 0 : 320,
                  opacity: visible ? 1 : 0,
                  transition: "stroke-dashoffset 900ms cubic-bezier(.22,1,.36,1), opacity 350ms ease",
                }}
              />
            );
          })}

          {/* Section nodes */}
          {SECTIONS.map((s, i) => {
            const shown = step > i;
            const isActive = activeIdx === i;
            const isClimax = i === SECTIONS.length - 1;
            const x = xs[i];
            const y = ys[i];
            const r = isClimax ? 11 : 8;
            const labelY = y - 38;
            const labelFontSize = isActive ? 15 : 13;
            const labelWeight = isActive ? 700 : isClimax ? 700 : 600;
            const labelFill = isActive ? "rgb(254 240 199)" : isClimax ? "rgb(254 215 170)" : "rgb(226 232 240)";
            return (
              <g
                key={i}
                style={{
                  opacity: shown ? 1 : 0,
                  transition: "opacity 500ms ease",
                }}
              >
                {(isActive || (isClimax && shown)) && (
                  <circle cx={x} cy={y} r={r + 8} fill="none"
                    stroke={isClimax ? "rgb(249 115 22)" : "rgb(254 215 170)"} strokeWidth={1.4} opacity={0.6} />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? r + 2 : r}
                  fill={isClimax ? "rgb(249 115 22)" : "rgb(254 215 170)"}
                  stroke="rgb(15 23 42)"
                  strokeWidth={1.4}
                />
                {/* Step badge */}
                <text x={x} y={y + 24} textAnchor="middle" className="fill-ink-200"
                  style={{ font: "italic 10.5px ui-serif, Georgia, serif" }}>
                  {s.num}
                </text>
                {/* Pill background for active label */}
                {isActive && (
                  <rect
                    x={x - estimateWidth(s.title, labelFontSize) / 2 - 8}
                    y={labelY - labelFontSize - 4}
                    width={estimateWidth(s.title, labelFontSize) + 16}
                    height={labelFontSize + 10}
                    rx={6}
                    fill="rgb(15 23 42 / 0.85)"
                    stroke="rgb(249 115 22)"
                    strokeWidth={1.2}
                  />
                )}
                <text x={x} y={labelY} textAnchor="middle"
                  style={{
                    font: `${labelWeight} ${labelFontSize}px ui-serif, Georgia, serif`,
                    fill: labelFill,
                  }}>
                  {s.title}
                </text>
                <text x={x} y={labelY - (isActive ? labelFontSize + 10 : 16)} textAnchor="middle" className="fill-ink-300"
                  style={{ font: "italic 10.5px ui-serif, Georgia, serif" }}>
                  Matt {s.refs}
                </text>
              </g>
            );
          })}

          {/* Endpoints */}
          <text x={90} y={28} className="fill-flame-300"
            style={{ font: "italic 600 11.5px ui-sans-serif, system-ui", letterSpacing: "0.06em" }}>
            JESUS SITS DOWN — Matthew 5:1-2
          </text>
          <text x={VIEW_W - 90} y={28} textAnchor="end" className="fill-flame-300"
            style={{ font: "italic 600 11.5px ui-sans-serif, system-ui", letterSpacing: "0.06em" }}>
            THE CROWDS ARE ASTONISHED — 7:28
          </text>
        </svg>
      </FigureScroller>

      {/* Jump chips */}
      <div
        role="group"
        aria-label="Jump to a section of the sermon"
        className="mask-fade-r -mx-4 mt-4 flex gap-1.5 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:[mask-image:none] md:[-webkit-mask-image:none]"
      >
        {SECTIONS.map((s, i) => {
          const shown = step > i;
          const isActive = activeIdx === i;
          return (
            <button
              key={`som-chip-${i}`}
              type="button"
              onClick={() => state.jumpTo(i + 1)}
              aria-pressed={isActive}
              className={`inline-flex min-h-[2.75rem] shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors md:min-h-[2.25rem] ${
                isActive
                  ? "border-flame-500 bg-flame-500 font-medium text-white"
                  : shown
                    ? "border-white/25 bg-white/10 text-white"
                    : "border-white/15 bg-white/[0.04] text-white/60 hover:border-white/35 hover:text-white"
              }`}
              aria-label={`Step ${i + 1}: ${s.title}`}
            >
              <span className="tabular text-[10px] uppercase tracking-widest">{s.num}</span>
              <span>{s.title}</span>
            </button>
          );
        })}
        <span aria-hidden className="w-6 shrink-0 md:hidden" />
      </div>
    </FigureFrame>
  );
}

function estimateWidth(text: string, fontSize: number): number {
  return text.length * fontSize * 0.55;
}
