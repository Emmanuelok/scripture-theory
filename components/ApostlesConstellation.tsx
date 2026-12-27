"use client";

import { TWELVE } from "@/components/library/figure-data";
import RefLink from "@/components/library/RefLink";
import {
  FigureFrame,
  PartRail,
  PartStepper,
  usePartSelection,
} from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";

// ─── The Twelve — a constellation around Christ ─────────────────
// The twelve apostles arranged as twelve points orbiting a central marker
// for Christ. Each node carries the name, the trade or background where
// Scripture gives one, and tradition about how the apostle ended.



const ORDER = TWELVE.map((a) => a.id);

/** "James (the Greater)" → ["James", "(the Greater)"] so long names fit on two lines. */
function nameLines(name: string): [string, string | null] {
  const i = name.indexOf(" (");
  if (i > 0) return [name.slice(0, i), name.slice(i + 1)];
  const j = name.indexOf(" ");
  return j > 0 ? [name.slice(0, j), name.slice(j + 1)] : [name, null];
}

export default function ApostlesConstellation() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused = active ? TWELVE.find((a) => a.id === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · the Twelve"
      title="The Twelve around Christ"
      action={<PartStepper index={sel.index} total={TWELVE.length} onStep={sel.step} noun="apostle" />}
      caption="Mark 3:14 — He appointed twelve, that they might be with Him. Tap a name, or use the buttons and the arrow keys, to read about each apostle."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_19rem]">
        <RoseWindow
            label="The twelve apostles as twelve lights around Christ."
            parts={TWELVE.map((a, i) => ({ id: a.id, label: a.name, mark: String(i + 1), glass: a.id === "judas" ? ("stone" as const) : undefined }))}
            active={active}
            bind={sel.bind}
            centre={{ big: "Christ" }}
            
            field="blue"
          />

        <div className="min-h-[13rem] text-base leading-relaxed" aria-live="polite">
          <div className="text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
            {focused ? `Apostle ${sel.index + 1} of ${TWELVE.length}` : "The Twelve"}
          </div>
          {focused ? (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
                {focused.name}
              </h3>
              {focused.also && (
                <p className="mt-1 text-sm italic text-[rgb(var(--gold-bright))]">
                  also: {focused.also}
                </p>
              )}
              <p className="mt-3 text-[15px] text-white/85">{focused.background}</p>
              <p className="mt-3 italic text-white/65">{focused.endTradition}</p>
              <p className="mt-3 text-sm">
                <RefLink
                  reference={focused.ref}
                  className="font-medium text-[rgb(var(--gold-bright))]"
                />
              </p>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white">
                Jesus called ordinary men
              </h3>
              <p className="mt-2 text-[15px] italic text-white/75">
                He chose fishermen, a tax collector, a zealot, and a traitor, so the world would know
                the power is His, not theirs. Choose any name to read about him.
              </p>
              <p className="mt-3 text-xs text-white/50">
                The dotted line is Judas, who walked from the circle into the dark.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The twelve apostles"
        className="mt-5"
        items={TWELVE.map((a, i) => ({ id: a.id, label: a.name, n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
