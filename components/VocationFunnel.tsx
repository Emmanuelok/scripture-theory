"use client";

import { usePartSelection } from "@/components/library/PartRail";
import quotations from "@/data/quotes/components-VocationFunnel.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── Vocation discernment funnel ───────────────────────────────
// Five widening-then-narrowing bands that picture how the Spirit
// confirms a call: from the broad call shared by every believer down
// to the particular sending of a particular person to a particular work.

type Band = {
  id: string;
  title: string;
  question: string;
  scripture: string;
  ref: string;
  /** Width of the band at this row, 0..1 */
  width: number;
};

const BANDS: Band[] = [
  { id: "made",       title: "Made on purpose",     question: "Do I know I was made by God, for God?",
    scripture: bible("Ephesians 2:10 | For we … good works"), ref: "Ephesians 2:10", width: 1.0 },
  { id: "saved",      title: "Saved by grace",      question: "Have I trusted Christ, and not my résumé, for my standing with God?",
    scripture: bible("Ephesians 2:8-9 | For it … through faith || not by … can boast"), ref: "Ephesians 2:8-9", width: 0.85 },
  { id: "discipled",  title: "Walking with Him",    question: "Am I being shaped by the Word, prayer, sabbath, and fellowship?",
    scripture: bible("John 15:4 | Remain in … by itself"),            ref: "John 15:4",   width: 0.7 },
  { id: "gifted",     title: "Gifts named",         question: "What gifts have other believers seen and confirmed in me?",
    scripture: bible("1 Peter 4:10"), ref: "1 Peter 4:10", width: 0.55 },
  { id: "burden",     title: "Burden and joy",      question: "What can I not stop thinking about? What lights me up to serve?",
    scripture: bible("Psalm 37:4"),      ref: "Psalm 37:4",  width: 0.42 },
  { id: "sent",       title: "Sent",                question: "Has the church confirmed and sent me, or am I appointing myself?",
    scripture: bible("Acts 13:3 | ^they laid … them off"),                                  ref: "Acts 13:3",   width: 0.28 },
];

const GLASS: [string, string][] = [
  ["#ffc53a", "#1c1714"],
  ["#ee7a1c", "#1c1714"],
  ["#c8202a", "#fff"],
  ["#7a2a9a", "#fff"],
  ["#3b3fb2", "#fff"],
  ["#1f5fc0", "#fff"],
];
const ORDER = BANDS.map((b) => b.id);

export default function VocationFunnel() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;
  const focused = active ? BANDS.find((b) => b.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-8">
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10">
        <div role="group" aria-label="A call growing clearer, from the general call every believer shares to one particular sending.">
          <p className="mb-3 text-center text-[13px] text-white/70">The general call, shared by every believer</p>
          <div className="call-bands">
            {BANDS.map((b, i) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={sel.pinned === b.id}
                onClick={() => sel.select(sel.pinned === b.id ? null : b.id)}
                className="call-band"
                data-dim={(active !== null && active !== b.id) || undefined}
                style={{ "--w": b.width, background: GLASS[i][0], color: GLASS[i][1] } as React.CSSProperties}
              >
                <span className="font-display text-lg leading-tight md:text-xl">{b.title}</span>
                <span className="text-[13px]">{b.ref}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-center text-[13px] text-white/70">A particular sending, confirmed by the church</p>
        </div>

        <aside className="min-h-[13rem] text-base leading-relaxed" aria-live="polite">
          <div className="text-[13px] text-flame-300">
            {focused ? "Ask yourself" : "How calling clarifies"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.title}</h3>
              <p className="mt-2 text-ink-200 italic">&ldquo;{focused.question}&rdquo;</p>
              <p className="mt-3 text-[13px] text-flame-300/90 italic border-l-2 border-flame-500/60 pl-3">
                &ldquo;{nested(focused.scripture)}&rdquo;
                <span className="block text-flame-300 mt-1 not-italic">— {focused.ref}</span>
              </p>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">From the general call to a particular sending</h3>
              <p className="mt-2 text-ink-200 italic">
                Every believer shares the top band, and few skip straight to the bottom. The Spirit
                tends to narrow our call through the Word, our gifts, mentors, joy, and the sending
                of the church.
              </p>
              <p className="mt-3 text-[13px] text-ink-400">
                Press any band to read the question for that step.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
