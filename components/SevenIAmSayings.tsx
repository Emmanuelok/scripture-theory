"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import quotations from "@/data/quotes/components-SevenIAmSayings.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);


// ─── Seven "I AM" sayings of Jesus ─────────────────────────────
// John's gospel records seven self-disclosures of Jesus, each using the
// divine name "I AM" (egō eimi, the Greek of Exodus 3:14). The figure
// arranges them as seven spokes around a centre marked "ἐγώ εἰμι" —
// the eighth, absolute "I AM" of John 8:58 stands at the centre.

type Saying = {
  num: number;
  text: string;
  ref: string;
  short: string;
};

const SAYINGS: Saying[] = [
  { num: 1, text: bible("John 6:35 | I am the … of life"),                  ref: "John 6:35",  short: "Daily bread is good; eternal bread is Christ Himself." },
  { num: 2, text: bible("John 8:12 | I am the … the world"),             ref: "John 8:12",  short: "Walk with Him and you do not walk in darkness." },
  { num: 3, text: bible("John 10:7 | I am the … the sheep"),              ref: "John 10:9",  short: "He is the way in to safety, to pasture and to the Father." },
  { num: 4, text: bible("John 10:11 | I am the good shepherd"),                  ref: "John 10:11", short: "The shepherd who lays down His life for the sheep." },
  { num: 5, text: bible("John 11:25 | I am the … the life"),      ref: "John 11:25", short: "He doesn't only give resurrection and life; He is both. He said this at Lazarus's tomb." },
  { num: 6, text: bible("John 14:6 | I am the … the life"),   ref: "John 14:6",  short: "The way, the truth and the life are one Person, and no one comes to the Father but by Him." },
  { num: 7, text: bible("John 15:1 | I am the true vine"),                      ref: "John 15:1",  short: "Apart from Him we can do nothing; abide in Him and we bear much fruit." },
];

const VIEW = 580;
const CX = VIEW / 2;
const CY = VIEW / 2;
const R_NODE = 215;
const R_LABEL = 250;

function polar(r: number, t: number) {
  return { x: CX + r * Math.cos(t), y: CY + r * Math.sin(t) };
}

// Where a spoke's caption goes. On the near-horizontal spokes a centred
// caption would sit on top of its own node and run off the edge of the
// figure, so those are tucked under the node and pinned to the edge instead.
function captionPlace(angle: number, node: { x: number; y: number }) {
  const c = Math.cos(angle);
  if (c > 0.85) return { x: VIEW - 8, y: node.y + 40, anchor: "end" as const };
  if (c < -0.85) return { x: 8, y: node.y + 40, anchor: "start" as const };
  const lp = polar(R_LABEL, angle);
  return { x: lp.x, y: lp.y, anchor: "middle" as const };
}

function caption(s: Saying) {
  return s.text.replace(/^I am /, "").replace(/\.$/, "");
}

/** "John 6:35" → /verse/john/6/35 */
function verseHref(ref: string) {
  const m = ref.match(/^John (\d+):(\d+)$/);
  return m ? `/verse/john/${m[1]}/${m[2]}` : "/bible/john";
}

export default function SevenIAmSayings() {
  const [drawn, setDrawn] = useState(false);
  // Hovering (or focusing) previews a saying; clicking pins it, so it stays
  // put while the pointer travels to its link. Touch has no hover, and a tap
  // must never undo its own preview, which a single toggling state would do.
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hover ?? pinned;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setDrawn(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const focused = active ? SAYINGS.find((s) => s.num === active) : null;

  return (
    <figure className="rounded-3xl border border-ink-200 bg-gradient-to-b from-ink-900 to-ink-800 text-ink-50 p-4 md:p-6 glow-ring">
      <div className="grid md:grid-cols-[1fr_300px] gap-6 items-center">
        <div className="-mx-2 md:mx-0 overflow-x-auto">
          <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className="block mx-auto w-full max-w-[560px] h-auto"
            role="group" aria-label="Seven I AM sayings of Jesus from the Gospel of John.">
            <defs>
              <radialGradient id="ia-centre" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgb(254 215 170)" stopOpacity="0.8" />
                <stop offset="60%" stopColor="rgb(249 115 22)" stopOpacity="0.2" />
                <stop offset="100%" stopColor="rgb(249 115 22)" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle cx={CX} cy={CY} r={150} fill="url(#ia-centre)" style={{ opacity: drawn ? 1 : 0, transition: "opacity 1200ms ease 500ms" }} />

            {/* Spokes */}
            {SAYINGS.map((s, i) => {
              const angle = -Math.PI / 2 + (i / SAYINGS.length) * Math.PI * 2;
              const startP = polar(80, angle);
              const endP = polar(R_NODE - 14, angle);
              const isOn = active === s.num;
              return (
                <line
                  key={`spoke-${s.num}`}
                  x1={startP.x} y1={startP.y}
                  x2={endP.x} y2={endP.y}
                  stroke={isOn ? "rgb(249 115 22)" : "rgb(254 215 170 / 0.4)"}
                  strokeWidth={isOn ? 1.8 : 1.2}
                  style={{
                    strokeDasharray: 240,
                    strokeDashoffset: drawn ? 0 : 240,
                    transition: `stroke-dashoffset 900ms ease ${500 + i * 110}ms, stroke 200ms`,
                  }}
                />
              );
            })}

            {/* Saying nodes */}
            {SAYINGS.map((s, i) => {
              const angle = -Math.PI / 2 + (i / SAYINGS.length) * Math.PI * 2;
              const p = polar(R_NODE, angle);
              const lp = captionPlace(angle, p);
              const isOn = active === s.num;
              const pin = () => setPinned((c) => (c === s.num ? null : s.num));
              return (
                <g
                  key={s.num}
                  tabIndex={0}
                  role="button"
                  aria-label={`${s.text} ${s.ref}`}
                  aria-pressed={pinned === s.num}
                  onMouseEnter={() => setHover(s.num)}
                  onMouseLeave={() => setHover((c) => (c === s.num ? null : c))}
                  onFocus={() => setHover(s.num)}
                  onBlur={() => setHover((c) => (c === s.num ? null : c))}
                  onClick={pin}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pin();
                    }
                  }}
                  className="focus:outline-none [&:focus-visible>circle.node]:stroke-flame-400"
                  style={{
                    cursor: "pointer",
                    opacity: drawn ? 1 : 0,
                    transition: `opacity 700ms ease ${700 + i * 130}ms`,
                  }}
                >
                  {/* Generous invisible target: the drawn node is small once the
                      figure is scaled down to a phone. */}
                  <circle cx={p.x} cy={p.y} r={34} fill="transparent" />
                  {isOn && <circle cx={p.x} cy={p.y} r={20} fill="none" stroke="rgb(249 115 22)" strokeWidth={1.4} opacity={0.55} />}
                  <circle className="node" cx={p.x} cy={p.y} r={isOn ? 14 : 12}
                    fill={isOn ? "rgb(249 115 22)" : "rgb(254 215 170)"}
                    stroke="rgb(15 23 42)" strokeWidth={1.4} />
                  <text x={p.x} y={p.y + 4} textAnchor="middle"
                    style={{ font: "700 11px ui-sans-serif, system-ui", fill: "rgb(15 23 42)", pointerEvents: "none" }}>
                    {s.num}
                  </text>
                  {/* Truncated saying as label */}
                  <text x={lp.x} y={lp.y - 4} textAnchor={lp.anchor}
                    className={isOn ? "fill-flame-200" : "fill-ink-100"}
                    style={{ font: `${isOn ? "600" : "500"} 12.5px ui-serif, Georgia, serif`, letterSpacing: "0.01em", transition: "fill 200ms" }}>
                    {caption(s)}
                  </text>
                  <text x={lp.x} y={lp.y + 11} textAnchor={lp.anchor} className="fill-ink-300"
                    style={{ font: "italic 11px ui-serif, Georgia, serif" }}>
                    {s.ref}
                  </text>
                </g>
              );
            })}

            {/* Centre — egō eimi */}
            <g style={{ opacity: drawn ? 1 : 0, transition: "opacity 900ms ease 1500ms" }}>
              <circle cx={CX} cy={CY} r={64} fill="rgb(15 23 42)" stroke="rgb(249 115 22)" strokeWidth={2.4} />
              <text x={CX} y={CY - 10} textAnchor="middle" className="fill-flame-300"
                style={{ font: "italic 10px ui-serif, Georgia, serif" }}>
                Exodus 3:14 · John 8:58
              </text>
              <text x={CX} y={CY + 10} textAnchor="middle" className="fill-flame-100"
                style={{ font: "italic 700 18px 'EB Garamond', ui-serif, Georgia, serif", letterSpacing: "0.04em" }}>
                ἐγώ εἰμι
              </text>
              <text x={CX} y={CY + 26} textAnchor="middle" className="fill-flame-300"
                style={{ font: "italic 10.5px ui-serif, Georgia, serif" }}>
                I AM
              </text>
            </g>
          </svg>
        </div>

        {/* The same seven as plain buttons. Scaled to a phone the wheel's
            captions are small, so this is the comfortable way to choose one. */}
        <div className="flex flex-wrap gap-1.5 md:hidden" role="group" aria-label="The seven sayings">
          {SAYINGS.map((s) => {
            const isOn = active === s.num;
            return (
              <button
                key={s.num}
                type="button"
                aria-pressed={isOn}
                onClick={() => {
                  setHover(null);
                  setPinned(isOn ? null : s.num);
                }}
                className={`inline-flex min-h-[2.25rem] items-center gap-1.5 rounded-full border px-3 text-xs transition-colors ${
                  isOn
                    ? "border-flame-300 bg-flame-600 text-ink-50"
                    : "border-ink-700/60 bg-ink-800/60 text-ink-100"
                }`}
              >
                <span className="text-[10px] opacity-70 tabular">{s.num}</span>
                {caption(s)}
              </button>
            );
          })}
        </div>

        <aside className="text-sm leading-relaxed min-h-[10rem]" aria-live="polite">
          <div className="text-[10px] uppercase tracking-widest text-flame-300">
            {focused ? `Saying ${focused.num} · ${focused.ref}` : "The seven I AMs of John"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1 italic">
                &ldquo;{focused.text}&rdquo;
              </h3>
              <p className="mt-3 text-ink-200">{focused.short}</p>
              <Link
                href={verseHref(focused.ref)}
                className="mt-4 inline-flex min-h-[2.5rem] items-center gap-1.5 rounded-full border border-flame-300/50 px-4 text-xs font-medium text-flame-200 hover:border-flame-300 hover:text-ink-50"
              >
                Read {focused.ref}
                <span aria-hidden>→</span>
              </Link>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">He says it of Himself.</h3>
              <p className="mt-2 text-ink-200 italic">
                The Greek <span className="not-italic">ἐγώ εἰμι</span> is the verb of Exodus 3:14,
                the name God gave Moses at the burning bush. When Jesus uses it of Himself, His
                hearers reach for stones (John 8:58-59). All seven sayings are words of grace, and
                together they are one disclosure of who He is.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
