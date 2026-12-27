"use client";

import { useEffect, useState } from "react";
import quotations from "@/data/quotes/components-HoursClock.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── The Daily Office — 24-hour clock ──────────────────────────
// A circular 24-hour face with the four offices placed at their canonical
// hours: Morning (06:00), Midday (12:00), Evening (18:00), Night (21:00).
// A clock hand rotates to the current local hour so you can see which
// office is closest right now.

type Office = {
  id: "morning" | "midday" | "evening" | "night";
  hour: number;        // 0-23, target hour
  windowStart: number; // local hour from which this office is "current"
  windowEnd: number;   // exclusive
  name: string;
  altName: string;
  prayer: string;
};

const OFFICES: Office[] = [
  { id: "morning", hour: 6,  windowStart: 4,  windowEnd: 11, name: "Morning Prayer", altName: "Lauds",
    prayer: `${bible("Psalm 51:15")} (Ps 51:15)` },
  { id: "midday",  hour: 12, windowStart: 11, windowEnd: 15, name: "Midday Prayer",  altName: "Sext",
    prayer: `${bible("Psalm 121:1")} (Ps 121:1)` },
  { id: "evening", hour: 18, windowStart: 15, windowEnd: 20, name: "Evening Prayer", altName: "Vespers",
    prayer: `${bible("Psalm 141:2")} (Ps 141:2)` },
  { id: "night",   hour: 21, windowStart: 20, windowEnd: 28, name: "Night Prayer",   altName: "Compline",
    prayer: `${bible("Psalm 31:5")} (Ps 31:5)` },
];

const VIEW = 560;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_HOUR = 200;       // hour-tick radius
const R_OFFICE = 200;     // office node radius
const R_LABEL = 246;      // office label radius
const R_HAND = 142;       // clock hand reach

function polarHour(r: number, hour: number) {
  // 0h at top, then clockwise around 24h
  const t = -Math.PI / 2 + (hour / 24) * Math.PI * 2;
  // Rounded so the server and the browser print the same coordinates.
  const round = (n: number) => Math.round(n * 100) / 100;
  return { x: round(CX + r * Math.cos(t)), y: round(CY + r * Math.sin(t)) };
}

// Midnight to midnight, as the sky goes.
const SKY = ["#1b2478", "#151a5e", "#1b2478", "#232e92", "#3b3fb2", "#d6487f", "#f79a35", "#ffc53a", "#ffdf83", "#a5dbee", "#8fd3e8", "#b9e5ee", "#a5dbee", "#8fd3e8", "#b9e5ee", "#a5dbee", "#ffdf83", "#f79a35", "#e23b3a", "#8f1420", "#4f1a68", "#24277a", "#151a5e", "#1b2478"];
function pane(r1: number, r2: number, h: number) {
  const [a, b, c, d] = [polarHour(r1, h), polarHour(r2, h), polarHour(r2, h + 1), polarHour(r1, h + 1)];
  return `M${a.x} ${a.y}L${b.x} ${b.y}A${r2} ${r2} 0 0 1 ${c.x} ${c.y}L${d.x} ${d.y}A${r1} ${r1} 0 0 0 ${a.x} ${a.y}Z`;
}

export default function HoursClock() {
  const [active, setActive] = useState<string | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const tick = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearInterval(tick);
    };
  }, []);

  // Current local hour as a fractional 0-24
  const hourFrac = now ? now.getHours() + now.getMinutes() / 60 : 0;
  const handTip = polarHour(R_HAND, hourFrac);

  // The office closest to now (by window membership; window crosses midnight for "night")
  function isCurrent(o: Office) {
    if (!now) return false;
    const h = hourFrac;
    if (o.windowEnd > 24) {
      return h >= o.windowStart || h < o.windowEnd - 24;
    }
    return h >= o.windowStart && h < o.windowEnd;
  }
  const currentOffice = OFFICES.find(isCurrent) ?? OFFICES[0];
  const focused = active ? OFFICES.find((o) => o.id === active) : currentOffice;

  return (
    <figure className="surface-night relative overflow-hidden border p-4 md:p-6">
      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-10">
        <div>
          <svg viewBox={`-36 24 ${VIEW + 72} ${VIEW - 48}`} className="mx-auto block h-auto w-full max-w-[34rem] overflow-visible"
            role="group" aria-label="A 24-hour clock with the four daily prayer offices.">

            <circle cx={CX} cy={CY} r={R_HOUR + 4} fill="#0d0b0a" />
            {/* Twenty-four panes, coloured by the sky at that hour */}
            {SKY.map((c, h) => (
              <path key={h} d={pane(150, R_HOUR, h)} fill={c} stroke="#0d0b0a" strokeWidth={4} />
            ))}
            {SKY.map((c, h) => (
              <path key={`in${h}`} d={pane(66, 150, h)} fill={c} opacity={0.72} stroke="#0d0b0a" strokeWidth={4} />
            ))}
            {[0, 6, 12, 18].map((h) => {
              const p = polarHour(174, h + 0.5);
              return (
                <text key={h} x={p.x} y={p.y + 5} textAnchor="middle" fill={h === 0 || h === 18 ? "#fff" : "#1c1714"} style={{ font: "600 15px var(--font-sans)" }}>
                  {h}
                </text>
              );
            })}

            {/* The four offices */}
            {OFFICES.map((o, i) => {
              const isOn = focused?.id === o.id;
              const p = polarHour(R_OFFICE, o.hour);
              const lp = polarHour(R_LABEL, o.hour);
              const [fill, ink] = [["#ffc53a", "#1c1714"], ["#ffffff", "#1c1714"], ["#c8202a", "#fff"], ["#7a2a9a", "#fff"]][i];
              const side = Math.cos(-Math.PI / 2 + (o.hour / 24) * Math.PI * 2);
              const anchor = side > 0.3 ? "start" : side < -0.3 ? "end" : "middle";
              return (
                <g
                  key={o.id}
                  tabIndex={0}
                  role="button"
                  aria-pressed={active === o.id}
                  aria-label={`${o.name}, ${o.altName}, at ${o.hour}:00`}
                  onClick={() => setActive((c) => (c === o.id ? null : o.id))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive((c) => (c === o.id ? null : o.id));
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <circle cx={p.x} cy={p.y} r={isOn ? 31 : 25} fill={fill} stroke={isOn ? "rgb(255 197 58)" : "#0d0b0a"} strokeWidth={isOn ? 6 : 5} style={{ transition: "r 200ms ease" }} />
                  <text x={p.x} y={p.y + 7} textAnchor="middle" fill={ink} style={{ font: "400 21px var(--font-display)" }}>
                    {o.hour}
                  </text>
                  <text x={lp.x} y={lp.y + 1} textAnchor={anchor} fill={isOn ? "rgb(255 197 58)" : "rgb(251 248 242)"} style={{ font: "600 16px var(--font-sans)" }}>
                    {o.name.replace(" Prayer", "")}
                  </text>
                  <text x={lp.x} y={lp.y + 18} textAnchor={anchor} fill="rgb(200 191 173)" style={{ font: "400 13px var(--font-sans)" }}>
                    {o.altName}
                  </text>
                </g>
              );
            })}

            {/* The hand, and the time */}
            {now && (
              <>
                <line x1={CX} y1={CY} x2={handTip.x} y2={handTip.y} stroke="#0d0b0a" strokeWidth={12} strokeLinecap="round" />
                <line x1={CX} y1={CY} x2={handTip.x} y2={handTip.y} stroke="rgb(255 197 58)" strokeWidth={6} strokeLinecap="round" />
              </>
            )}
            <circle cx={CX} cy={CY} r={62} fill="#fff8e6" stroke="#0d0b0a" strokeWidth={5} />
            {now && (
              <text x={CX} textAnchor="middle" fill="#1c1714">
                <tspan x={CX} y={CY - 13} style={{ font: "400 13px var(--font-sans)" }}>
                  now
                </tspan>
                <tspan x={CX} y={CY + 13} style={{ font: "400 23px var(--font-display)" }}>
                  {now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </tspan>
              </text>
            )}
          </svg>
        </div>

        <figcaption className="min-h-[10rem] px-2 pb-2 text-sm leading-relaxed md:px-0 md:pb-0" aria-live="polite">
          <div className="text-[13px] text-flame-300">
            {active ? "Office" : "Closest office to now"}
          </div>
          <div className="mt-1 font-serif text-2xl text-ink-50">{focused?.name}</div>
          <p className="text-[13px] text-flame-300/80 mt-0.5">{focused?.altName}</p>
          <p className="mt-3 font-serif text-xl leading-snug text-ink-50">&ldquo;{focused?.prayer}&rdquo;</p>
          <p className="mt-3 text-[13px] text-ink-400">
            Each office takes five minutes. You don&rsquo;t have to pray all four, since even
            one fixed hour shapes a day.
          </p>
        </figcaption>
      </div>
    </figure>
  );
}
