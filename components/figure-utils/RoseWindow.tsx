"use client";

import { useId } from "react";

/* ──────────────────────────────────────────────────────────────────
   RoseWindow — a round window whose lights are the parts of a teaching.

   One petal for each part, coloured glass between them, a rim of small
   panes and a bright centre. Choosing a part leaves its light on and lets
   the rest go dim. Names stand round the window on a wide screen; on a
   phone the petals carry a number and the names are buttons underneath.
────────────────────────────────────────────────────────────────── */

export type RosePart<T extends string | number> = {
  id: T;
  label: string;
  /** A number or letter to stand in the glass. */
  mark?: string;
  /** A second, smaller line outside the window. */
  sub?: string;
  /** Glass colour; taken from the wheel of colours when left out. */
  glass?: Glass;
};

export type Glass = "red" | "orange" | "gold" | "lime" | "green" | "teal" | "sky" | "blue" | "violet" | "purple" | "rose" | "white" | "stone";

/** [middle, light, deep, colour of a letter on it] */
export const GLASS: Record<Glass, [string, string, string, string]> = {
  red: ["#c8202a", "#e23b3a", "#8f1420", "#fff"],
  orange: ["#ee7a1c", "#f79a35", "#c4530f", "#1c1714"],
  gold: ["#ffc53a", "#ffdf83", "#e79c14", "#1c1714"],
  lime: ["#8dc63f", "#b5dc6a", "#5f9a2b", "#1c1714"],
  green: ["#1f8a45", "#3aa85c", "#125c2f", "#fff"],
  teal: ["#0e8f98", "#35b3b5", "#08616b", "#fff"],
  sky: ["#63b7dd", "#a5dbee", "#2f86b4", "#1c1714"],
  blue: ["#1f5fc0", "#4384dc", "#143f86", "#fff"],
  violet: ["#3b3fb2", "#5c62d0", "#24277a", "#fff"],
  purple: ["#7a2a9a", "#9c4cba", "#4f1a68", "#fff"],
  rose: ["#d6487f", "#ea7fa6", "#a32558", "#fff"],
  white: ["#eef0ee", "#ffffff", "#cfd6da", "#1c1714"],
  stone: ["#7d766c", "#9b9489", "#57514a", "#fff"],
};
const ROUND: Glass[] = ["gold", "orange", "red", "rose", "purple", "violet", "blue", "sky", "teal", "green", "lime"];
export const glassAt = (i: number, n: number): Glass => ROUND[Math.floor((i * ROUND.length) / Math.max(n, 1)) % ROUND.length];

const LEAD = "#0d0b0a";
const V = 560;
const C = V / 2;
const R = 272; // outside of the rim
const RIM = 30;
const R0 = 84; // where the petals begin

// The server and the browser may differ in the last digit of a sine.
const f = (n: number) => Math.round(n * 100) / 100;
const at = (r: number, a: number) => `${f(C + r * Math.cos(a))} ${f(C + r * Math.sin(a))}`;
const wedge = (r1: number, r2: number, a: number, b: number) =>
  `M${at(r1, a)}L${at(r2, a)}A${r2} ${r2} 0 0 1 ${at(r2, b)}L${at(r1, b)}A${r1} ${r1} 0 0 0 ${at(r1, a)}Z`;

function twoLines(label: string): string[] {
  if (label.length <= 13 || !label.includes(" ")) return [label];
  const w = label.split(" ");
  let best = [label];
  let least = Infinity;
  for (let i = 1; i < w.length; i++) {
    const pair = [w.slice(0, i).join(" "), w.slice(i).join(" ")];
    const len = Math.max(pair[0].length, pair[1].length);
    if (len < least) [best, least] = [pair, len];
  }
  return best;
}

export default function RoseWindow<T extends string | number>({
  label,
  parts,
  active,
  bind,
  centre,
  onCentre,
  field = "violet",
  start = -Math.PI / 2,
}: {
  /** What the picture shows, for someone who cannot see it. */
  label: string;
  parts: RosePart<T>[];
  active: T | null;
  /** From usePartSelection. */
  bind: (id: T, label: string) => React.SVGAttributes<SVGGElement> & { style: React.CSSProperties };
  centre?: { small?: string; big: string };
  /** The centre may be a part too (the seventh day). */
  onCentre?: { id: T; label: string };
  field?: Glass;
  start?: number;
}) {
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const n = parts.length;
  const step = (Math.PI * 2) / n;
  const half = (step / 2) * (n > 12 ? 0.82 : 0.86);
  const top = R - RIM - 9;
  const shoulder = top / (Math.cos(half) + Math.sin(half));
  const arch = f(shoulder * Math.sin(half));
  const rim = Math.max(24, n * (n < 8 ? 4 : 2));
  const [mid, light, deep] = GLASS[field];
  const markSize = f(Math.min(44, arch * 1.05));
  const inCentre = onCentre !== undefined && active === onCentre.id;
  const some = active !== null;

  return (
    <div className="rose">
      <svg viewBox={`0 0 ${V} ${V}`} role="group" aria-label={label}>
        <circle cx={C} cy={C} r={R + 4} fill={LEAD} />
        {/* the glass behind the petals */}
        <g className="rose-field" data-dim={some || undefined}>
          {parts.map((_, i) => {
            const a = start + i * step + step / 2;
            return (
              <g key={i} stroke={LEAD} strokeWidth={4}>
                <path d={wedge(R0, R - RIM, a - step / 2, a)} fill={i % 2 ? mid : deep} />
                <path d={wedge(R0, R - RIM, a, a + step / 2)} fill={i % 2 ? deep : light} fillOpacity={0.9} />
              </g>
            );
          })}
          {Array.from({ length: rim }, (_, i) => {
            const a = start + (i * Math.PI * 2) / rim;
            const g = GLASS[(["gold", "orange", "gold", "red"] as Glass[])[i % 4]];
            return <path key={i} d={wedge(R - RIM, R, a, a + (Math.PI * 2) / rim)} fill={g[i % 3]} stroke={LEAD} strokeWidth={4} />;
          })}
        </g>

        {/* one light for each part */}
        {parts.map((p, i) => {
          const a = start + i * step;
          const g = GLASS[p.glass ?? glassAt(i, n)];
          const shape = `M${at(R0, a - half)}L${at(shoulder, a - half)}A${arch} ${arch} 0 0 1 ${at(shoulder, a + half)}L${at(R0, a + half)}A${R0} ${R0} 0 0 0 ${at(R0, a - half)}Z`;
          const on = active === p.id;
          const b = bind(p.id, p.sub ? `${p.label}, ${p.sub}` : p.label);
          const cut = [0.34, 0.68].map((k) => R0 + (top - R0) * k);
          const lines = twoLines(p.label);
          const cos = Math.cos(a);
          const anchor = cos > 0.2 ? "start" : cos < -0.2 ? "end" : "middle";
          const sin = Math.sin(a);
          const lift = (sin < -0.9 ? -(lines.length - 1 + (p.sub ? 1 : 0)) * 17 : sin > 0.9 ? 12 : -(lines.length - 1) * 8) + 5;
          return (
            <g key={String(p.id)} {...b} className="rose-part" data-on={on || undefined} data-dim={(some && !on) || undefined} style={{ ...b.style, animationDelay: `${120 + i * 55}ms` }}>
              <clipPath id={`${uid}${i}`}>
                <path d={shape} />
              </clipPath>
              <g className="rose-glass">
                <path d={shape} fill={g[0]} />
                <g clipPath={`url(#${uid}${i})`} stroke={LEAD} strokeWidth={3}>
                  <path d={wedge(R0 - 8, cut[0], a - half, a)} fill={g[1]} />
                  <path d={wedge(R0 - 8, cut[0], a, a + half)} fill={g[2]} />
                  <path d={wedge(cut[0], cut[1], a - half, a)} fill={g[2]} />
                  <path d={wedge(cut[0], cut[1], a, a + half)} fill={g[1]} />
                  <path d={wedge(cut[1], top + 30, a - half - 0.2, a + half + 0.2)} fill={g[0]} />
                </g>
                <path d={shape} fill="none" stroke={LEAD} strokeWidth={5} strokeLinejoin="round" />
                <path d={shape} className="rose-edge" fill="none" />
                {p.mark && (
                  <text x={f(C + shoulder * 0.985 * cos)} y={f(C + shoulder * 0.985 * sin + markSize * 0.34)} textAnchor="middle" fill={g[3]} style={{ fontFamily: "var(--font-display)", fontSize: markSize }}>
                    {p.mark}
                  </text>
                )}
              </g>
              <text className="rose-name" x={f(C + (R + 18) * cos)} y={f(C + (R + 18) * sin + lift)} textAnchor={anchor}>
                {lines.map((l, k) => (
                  <tspan key={k} x={f(C + (R + 18) * cos)} dy={k ? 18 : 0}>
                    {l}
                  </tspan>
                ))}
                {p.sub && (
                  <tspan className="rose-sub" x={f(C + (R + 18) * cos)} dy={17}>
                    {p.sub}
                  </tspan>
                )}
              </text>
            </g>
          );
        })}

        {/* the centre: the brightest glass */}
        <g
          {...(onCentre ? bind(onCentre.id, onCentre.label) : {})}
          className="rose-part"
          data-on={inCentre || undefined}
          data-dim={(some && onCentre !== undefined && !inCentre) || undefined}
          style={{ ...(onCentre ? bind(onCentre.id, onCentre.label).style : {}), animationDelay: "0ms" }}
        >
          <g className="rose-glass">
            <circle cx={C} cy={C} r={R0 + 2} fill={LEAD} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i * Math.PI) / 6;
              const g = GLASS[i % 2 ? "gold" : "orange"];
              return <path key={i} d={wedge(58, R0 - 4, a, a + Math.PI / 6)} fill={g[i % 3 ? 0 : 1]} stroke={LEAD} strokeWidth={4} />;
            })}
            <circle cx={C} cy={C} r={58} fill="#fff8e6" stroke={LEAD} strokeWidth={5} />
          </g>
          {centre && (
            <text x={C} textAnchor="middle" fill="#1c1714">
              {centre.small && (
                <tspan x={C} y={C - 13} style={{ fontFamily: "var(--font-sans)", fontSize: 13 }}>
                  {centre.small}
                </tspan>
              )}
              <tspan x={C} y={C + (centre.small ? 14 : 9)} style={{ fontFamily: "var(--font-display)", fontSize: centre.big.length > 7 ? 21 : 27 }}>
                {centre.big}
              </tspan>
            </text>
          )}
        </g>
      </svg>
    </div>
  );
}
