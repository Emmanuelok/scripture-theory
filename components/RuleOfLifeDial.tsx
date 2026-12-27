"use client";

import { usePartSelection } from "@/components/library/PartRail";
import RingWindow from "@/components/figure-utils/RingWindow";

// ─── Rule of Life dial ─────────────────────────────────────────
// Concentric bands representing the cadence of a Christian rule:
// daily, weekly, monthly, yearly. Each band lists the practices that
// belong to that rhythm. The whole dial centres on Christ — the rule
// supports the life; it does not become the life.

type Band = {
  id: string;
  label: string;
  items: string[];
};


const BANDS: Band[] = [
  { id: "daily",   label: "Daily",
    items: ["Open the Word", "Pray (morning + evening)", "Examen at day's end"] },
  { id: "weekly",  label: "Weekly",
    items: ["Sabbath (24h)", "Gather with the church", "One person discipled", "Generous giving"] },
  { id: "monthly", label: "Monthly",
    items: ["A day of solitude", "Fast (24h)", "Confession with a friend"] },
  { id: "yearly",  label: "Yearly",
    items: ["A longer retreat", "Re-read the gospels", "Rule review and refresh"] },
];

export default function RuleOfLifeDial() {
  const sel = usePartSelection<string>(BANDS.map((b) => b.id), "daily");
  const active = sel.active;

  const focused = BANDS.find((b) => b.id === active) ?? BANDS[0];

  return (
    <figure className="surface-night relative overflow-hidden border p-4 md:p-6">
      <div className="relative grid items-center gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-10">
        <div>
          <RingWindow
            label="A rule of life in four rings: daily, weekly, monthly and yearly, around Christ the Vine."
            rings={BANDS.map((b, i) => ({ id: b.id, label: b.label, glass: (["gold", "green", "teal", "blue"] as const)[i], panes: [7, 12, 18, 24][i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "a trellis for", big: "the Vine" }}
          />
        </div>

        <figcaption className="px-2 pb-2 text-sm leading-relaxed md:px-0 md:pb-0" aria-live="polite">
          <div className="text-[13px] text-flame-300">{focused.label} cadence</div>
          <div className="mt-1 font-serif text-2xl text-ink-50">A rule is a trellis to grow on, not a cage.</div>
          <ul className="mt-3 space-y-1.5">
            {focused.items.map((it, i) => (
              <li key={i} className="flex gap-2 text-ink-200">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 bg-[rgb(var(--gold))]" />
                <span>{it}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-ink-400 italic">
            These are only samples, and yours will fit your own season of life. Pick fewer than
            you think you need, because the aim is to keep them consistently rather than to do as much as possible.
          </p>
        </figcaption>
      </div>
    </figure>
  );
}
