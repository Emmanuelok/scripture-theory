"use client";

import { calendarDay } from "@/lib/date-helpers";
import { useEffect, useMemo, useState } from "react";
import { GLASS, type Glass } from "@/components/figure-utils/RoseWindow";
import { SEASONS, seasonOn, feastsInYear, type SeasonId } from "@/lib/calendar";

// ─── Church Year Wheel ─────────────────────────────────────────
// The Christian year as a circle. Nine season arcs sized by their actual
// length in days. A pointer rotates to today's place. Month ticks ring the
// outside. Click a season to read it.

const VIEW = 560;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_OUTER = 250;        // outer edge of season arc
const R_INNER = 170;        // inner edge of season arc
const R_LABEL = 215;        // season label radius
const R_MONTH = 268;        // month tick radius

const SEASON_COLOR: Record<SeasonId, string> = {
  advent: "#7a2a9a",                       // royal purple
  christmas: "#ffffff",                    // white-cream
  epiphany: "#ffdf83",                     // pale gold
  "ordinary-pre-lent": "#3aa85c",          // green
  lent: "#4f1a68",                         // deeper purple
  "holy-week": "#8f1420",                  // red
  easter: "#ffc53a",                       // gold
  "pentecost-season": "#c8202a",           // fire red
  "ordinary-after-pentecost": "#1f8a45",   // green
};

const SEASON_GLASS: Record<SeasonId, Glass> = {
  advent: "purple",
  christmas: "white",
  epiphany: "gold",
  "ordinary-pre-lent": "green",
  lent: "violet",
  "holy-week": "red",
  easter: "gold",
  "pentecost-season": "red",
  "ordinary-after-pentecost": "green",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function polarToCart(r: number, thetaRad: number) {
  return {
    x: CX + r * Math.cos(thetaRad),
    y: CY + r * Math.sin(thetaRad),
  };
}

function arcPath(r1: number, r2: number, thetaStart: number, thetaEnd: number) {
  const large = thetaEnd - thetaStart > Math.PI ? 1 : 0;
  const a = polarToCart(r2, thetaStart);
  const b = polarToCart(r2, thetaEnd);
  const c = polarToCart(r1, thetaEnd);
  const d = polarToCart(r1, thetaStart);
  return `
    M ${a.x} ${a.y}
    A ${r2} ${r2} 0 ${large} 1 ${b.x} ${b.y}
    L ${c.x} ${c.y}
    A ${r1} ${r1} 0 ${large} 0 ${d.x} ${d.y}
    Z
  `;
}

// Day of year (0-based), assuming non-leap = 365.
function dayOfYearFraction(d: Date) {
  const start = Date.UTC(d.getUTCFullYear(), 0, 1);
  const ms = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - start;
  const days = ms / 86_400_000;
  return days / 365;
}

export default function ChurchYearWheel() {
  const [drawn, setDrawn] = useState(false);
  const [active, setActive] = useState<SeasonId | null>(null);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(calendarDay(new Date()));
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Compute season ranges in days-of-year. The exact dates shift year-to-year
  // (Easter floats), so we work them out for the current civil year.
  const seasonArcs = useMemo(() => {
    if (!now) return [];
    const year = now.getUTCFullYear();
    const feasts = feastsInYear(year);
    const f = (id: string) => feasts.find((x) => x.id === id)!.date;

    const adventStart = f("ash-wednesday"); // placeholder, replaced below
    // We need the start dates of each season. Easiest: probe seasonOn() across
    // the year and walk transitions. Cheap enough — once per render.
    const ranges: { id: SeasonId; start: number; end: number }[] = [];
    let lastId: SeasonId | null = null;
    let startDay = 0;
    for (let day = 0; day < 365; day++) {
      const d = new Date(Date.UTC(year, 0, 1 + day));
      const id = seasonOn(d).season.id as SeasonId;
      if (id !== lastId) {
        if (lastId !== null) ranges.push({ id: lastId, start: startDay, end: day });
        lastId = id;
        startDay = day;
      }
    }
    if (lastId) ranges.push({ id: lastId, start: startDay, end: 365 });

    // Coalesce same-id adjacent ranges (ordinary-after-pentecost may wrap)
    void adventStart;
    return ranges;
  }, [now]);

  if (!now) {
    return (
      <div className="skeleton h-[26rem] !md:h-[34rem]" aria-busy="true">
        <span className="sr-only">Loading the year…</span>
      </div>
    );
  }

  // Today's angle on the circle. Start the year at 12 o'clock and sweep clockwise.
  const todayFrac = dayOfYearFraction(now);
  const todayAngle = -Math.PI / 2 + todayFrac * Math.PI * 2;
  const todayTip = polarToCart(R_OUTER + 8, todayAngle);

  const todaySeason = seasonOn(now).season;
  const focusSeason = active ? SEASONS[active] : todaySeason;

  return (
    <figure className="surface-night relative overflow-hidden border p-4 md:p-6">
      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-10">
        <div className="-mx-1 md:mx-0">
          <svg
            viewBox={`-18 -14 ${VIEW + 36} ${VIEW + 28}`}
            className="block mx-auto w-full max-w-[560px] h-auto"
            role="group"
            aria-label="The Christian Year shown as a wheel, with nine season arcs around a circle and a pointer at today."
          >

            {/* Season arcs */}
            {seasonArcs.map((arc, i) => {
              const startA = -Math.PI / 2 + (arc.start / 365) * Math.PI * 2;
              const endA = -Math.PI / 2 + (arc.end / 365) * Math.PI * 2;
              const midA = (startA + endA) / 2;
              const season = SEASONS[arc.id];
              const isOn = active === arc.id || (!active && arc.id === todaySeason.id);
              const labelPos = polarToCart(R_LABEL, midA);

              // Shorten very tight labels
              const shortName = season.name
                .replace("Ordinary Time (winter)", "Ordinary")
                .replace("Ordinary Time", "Ordinary")
                .replace("Christmastide", "Christmas")
                .replace("Eastertide", "Easter")
                .replace("Holy Week", "Holy Wk");

              const arcSpan = endA - startA;
              const weeks = Math.max(1, Math.round((arc.end - arc.start) / 7));

              return (
                <g
                  key={`${arc.id}-${i}`}
                  tabIndex={0}
                  role="button"
                  aria-pressed={active === arc.id}
                  aria-label={`${season.name} — ${season.tagline}`}
                  className="focus:outline-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActive((c) => (c === arc.id ? null : arc.id));
                    }
                  }}
                  onMouseEnter={() => setActive(arc.id)}
                  onMouseLeave={() => setActive((c) => (c === arc.id ? null : c))}
                  onFocus={() => setActive(arc.id)}
                  onClick={() => setActive((c) => (c === arc.id ? null : arc.id))}
                  style={{
                    cursor: "pointer",
                    opacity: drawn ? 1 : 0,
                    transition: `opacity 700ms ease ${300 + i * 80}ms`,
                  }}
                >
                  {Array.from({ length: weeks }, (_, k) => {
                    const a = startA + ((endA - startA) * k) / weeks;
                    const b = startA + ((endA - startA) * (k + 1)) / weeks;
                    const [mid, light, deep] = GLASS[SEASON_GLASS[arc.id]];
                    return (
                      <g key={k} opacity={isOn ? 1 : 0.88} stroke="#0d0b0a" strokeWidth={3} style={{ transition: "opacity 200ms" }}>
                        <path d={arcPath(R_INNER, R_LABEL - 8, a, b)} fill={k % 2 ? light : deep} />
                        <path d={arcPath(R_LABEL - 8, R_OUTER, a, b)} fill={k % 2 ? mid : light} />
                      </g>
                    );
                  })}
                  <path
                    d={arcPath(R_INNER, R_OUTER, startA, endA)}
                    fill="none"
                    stroke="#0d0b0a"
                    strokeWidth={6}
                  />
                  {arcSpan > 0.18 && (
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={["white", "gold"].includes(SEASON_GLASS[arc.id]) ? "#1c1714" : "#fff"}
                      stroke={GLASS[SEASON_GLASS[arc.id]][2]}
                      strokeWidth={["white", "gold"].includes(SEASON_GLASS[arc.id]) ? 0 : 5}
                      className="wheel-word"
                      style={{ paintOrder: "stroke", pointerEvents: "none" }}
                    >
                      {shortName}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Today's season, outlined so it reads at a glance */}
            {seasonArcs
              .filter((arc) => arc.id === todaySeason.id)
              .map((arc, i) => {
                const startA = -Math.PI / 2 + (arc.start / 365) * Math.PI * 2;
                const endA = -Math.PI / 2 + (arc.end / 365) * Math.PI * 2;
                return (
                  <path
                    key={`now-${i}`}
                    d={arcPath(R_INNER, R_OUTER, startA, endA)}
                    fill="none"
                    stroke="rgb(var(--gold-bright))"
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                    pointerEvents="none"
                    style={{ opacity: drawn ? 1 : 0, transition: "opacity 800ms ease 1200ms" }}
                  />
                );
              })}

            {/* Month ticks */}
            {MONTHS.map((m, i) => {
              const a = -Math.PI / 2 + (i / 12) * Math.PI * 2;
              const p = polarToCart(R_MONTH, a);
              const t = polarToCart(R_OUTER + 4, a);
              const t2 = polarToCart(R_OUTER + 14, a);
              return (
                <g key={m} style={{ opacity: drawn ? 0.8 : 0, transition: `opacity 800ms ease ${800 + i * 30}ms` }}>
                  <line x1={t.x} y1={t.y} x2={t2.x} y2={t2.y} stroke="rgb(140 132 114 / 0.6)" strokeWidth={1.5} />
                  <text
                    x={p.x}
                    y={p.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="wheel-word"
                    style={{ fill: "rgb(228 221 207)" }}
                  >
                    {m}
                  </text>
                </g>
              );
            })}

            {/* Today pointer */}
            <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 1000ms ease 1400ms" }}>
              <line
                x1={CX}
                y1={CY}
                x2={todayTip.x}
                y2={todayTip.y}
                stroke="rgb(255 197 58)"
                strokeWidth={2.4}
                strokeLinecap="round"
              />
              <circle cx={todayTip.x} cy={todayTip.y} r={6} fill="rgb(255 197 58)" stroke="rgb(13 11 10)" strokeWidth={1.5} />
              <circle cx={CX} cy={CY} r={6} fill="rgb(255 197 58)" stroke="rgb(13 11 10)" strokeWidth={1.5} />
            </g>

            {/* Centre date label */}
            <text x={CX} y={CY + 44} textAnchor="middle" className="fill-ink-300"
              style={{ font: "400 20px var(--font-sans)" }}>
              Today
            </text>
            <text x={CX} y={CY + 84} textAnchor="middle" className="fill-flame-100"
              style={{ font: "400 40px var(--font-display)" }}>
              {now.toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}
            </text>
          </svg>
        </div>

        <figcaption className="text-sm leading-relaxed">
          <div className="text-sm font-medium text-[rgb(var(--gold-bright))]">
            {active ? "Season" : "Today's season"}
          </div>
          <div className="mt-1 font-serif text-2xl text-white md:text-3xl">{focusSeason.name}</div>
          <p className="mt-2 italic text-white/80">&ldquo;{focusSeason.tagline}&rdquo;</p>
          <p className="mt-3 text-xs text-white/65">
            Christians have kept time by this story for many centuries. Each season has
            its own colour: purple for waiting and repentance, white for the incarnation,
            red for the Spirit and the cross, green for ordinary discipleship and gold
            for the resurrection. The colours preach without a single word.
          </p>

          {/* The same choice as the wedges, for thumbs and keyboards */}
          <div role="group" aria-label="Seasons of the year" className="mt-5 flex flex-wrap gap-1.5">
            {Object.values(SEASONS).map((s) => {
              const on = active === s.id;
              const isNow = s.id === todaySeason.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive((c) => (c === s.id ? null : (s.id as SeasonId)))}
                  className={`inline-flex min-h-[36px] items-center gap-2 border px-3 text-xs transition-colors ${
 on
 ? "border-white/60 bg-white/15 text-white"
 : isNow
 ? "border-[rgb(var(--gold)/0.7)] text-white"
 : "border-white/15 text-white/75 hover:border-white/40 hover:text-white"
 }`}
                >
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/30"
                    style={{ background: SEASON_COLOR[s.id as SeasonId] }}
                  />
                  {s.name}
                  {isNow && <span className="text-[rgb(var(--gold-bright))]">· now</span>}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm italic text-white/65">
            Choose a season on the wheel or here to read about it.
          </p>
        </figcaption>
      </div>
    </figure>
  );
}
