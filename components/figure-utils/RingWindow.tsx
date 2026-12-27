"use client";

import { GLASS, type Glass } from "@/components/figure-utils/RoseWindow";

/* ──────────────────────────────────────────────────────────────────
   RingWindow — rings of glass around a centre, for things that widen:
   the reach of a witness, the rhythm of a day, a week, a year.
────────────────────────────────────────────────────────────────── */

const V = 560;
const C = V / 2;
const LEAD = "#0d0b0a";
const f = (n: number) => Math.round(n * 100) / 100;
const at = (r: number, a: number) => `${f(C + r * Math.cos(a))} ${f(C + r * Math.sin(a))}`;
const wedge = (r1: number, r2: number, a: number, b: number) =>
  `M${at(r1, a)}L${at(r2, a)}A${r2} ${r2} 0 0 1 ${at(r2, b)}L${at(r1, b)}A${r1} ${r1} 0 0 0 ${at(r1, a)}Z`;

export type Ring = { id: string; label: string; glass: Glass; panes: number };

export default function RingWindow({
  label,
  rings,
  active,
  bind,
  centre,
}: {
  label: string;
  /** From the centre outward. */
  rings: Ring[];
  active: string | null;
  bind: (id: string, label: string) => React.SVGAttributes<SVGGElement> & { style: React.CSSProperties };
  centre: { small?: string; big: string };
}) {
  const r0 = 62;
  const w = (272 - r0) / rings.length;
  return (
    <svg viewBox={`0 0 ${V} ${V}`} className="mx-auto block h-auto w-full max-w-[32rem]" role="group" aria-label={label}>
      <circle cx={C} cy={C} r={276} fill={LEAD} />
      {rings.map((ring, i) => {
        const [mid, light, deep, ink] = GLASS[ring.glass];
        const a0 = -Math.PI / 2 - Math.PI / ring.panes;
        const step = (Math.PI * 2) / ring.panes;
        const r1 = r0 + i * w;
        const r2 = r1 + w;
        const on = active === ring.id;
        const b = bind(ring.id, ring.label);
        const size = 19;
        const wide = ring.label.length * size * 0.52 + 26;
        return (
          <g key={ring.id} {...b} className="rose-part ring-part" data-dim={(active !== null && !on) || undefined} style={{ ...b.style, animationDelay: `${i * 160}ms` }}>
            <g className="rose-glass">
              {Array.from({ length: ring.panes }, (_, k) => (
                <path key={k} d={wedge(r1, r2, a0 + k * step, a0 + (k + 1) * step)} fill={[mid, light, mid, deep][k % 4]} stroke={LEAD} strokeWidth={4} />
              ))}
              <rect x={f(C - wide / 2)} y={f(C - r2 + w / 2 - 16)} width={f(wide)} height={32} fill={mid} stroke={LEAD} strokeWidth={4} />
              <text x={C} y={f(C - r2 + w / 2 + 6.5)} textAnchor="middle" fill={ink} style={{ font: `600 ${size}px var(--font-sans)` }}>
                {ring.label}
              </text>
            </g>
            <circle cx={C} cy={C} r={f(r2 - 1)} fill="none" className="rose-edge" />
          </g>
        );
      })}
      <circle cx={C} cy={C} r={r0} fill="#fff8e6" stroke={LEAD} strokeWidth={5} pointerEvents="none" />
      <text x={C} textAnchor="middle" fill="#1c1714" pointerEvents="none">
        {centre.small && (
          <tspan x={C} y={C - 12} style={{ font: "400 14px var(--font-sans)" }}>
            {centre.small}
          </tspan>
        )}
        <tspan x={C} y={C + (centre.small ? 14 : 9)} style={{ font: "400 25px var(--font-display)" }}>
          {centre.big}
        </tspan>
      </text>
    </svg>
  );
}
