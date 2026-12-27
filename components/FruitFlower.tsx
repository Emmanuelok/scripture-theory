"use client";

import { nested } from "@/lib/quote";
import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import { fruits } from "@/data/fruit";

// ─── Nine-petal fruit-of-the-Spirit flower ─────────────────────
// Galatians 5:22-23 names ONE fruit with nine facets. The figure draws nine
// petals in a circle around a centre marked "Spirit" — geometry that mirrors
// the verse's grammar. Hover or tap any petal to read its short blurb.



const ORDER = fruits.map((f) => f.id);

export default function FruitFlower() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const activeFruit = active ? fruits.find((f) => f.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-center">
        <div>
          <RoseWindow
            label="Fruit of the Spirit: one window with nine lights, love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control."
            parts={fruits.map((f, i) => ({ id: f.id, label: f.name, mark: String(i + 1), glass: (["red", "gold", "sky", "green", "rose", "orange", "blue", "lime", "purple"] as const)[i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "fruit of the", big: "Spirit" }}
            
            field="green"
          />
          <PartRail
            label="The nine parts of the fruit"
            className="mt-5 md:hidden"
            items={fruits.map((f, i) => ({ id: f.id, label: f.name, n: i + 1 }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[10rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">Galatians 5:22-23</div>
          {activeFruit ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{activeFruit.name}.</h3>
              <p className="mt-3 text-ink-200">{activeFruit.short}</p>
              {activeFruit.scripture && (
                <p className="mt-3 italic text-ink-300 border-l-2 border-flame-500/60 pl-3">
                  &ldquo;{nested(activeFruit.scripture.text)}&rdquo;
                  <span className="block text-[13px] not-italic text-flame-300 mt-1">— {activeFruit.scripture.ref}</span>
                </p>
              )}
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">One fruit with nine facets</h3>
              <p className="mt-3 text-ink-200 italic">
                Paul does not write &ldquo;the fruits of the Spirit&rdquo;. The fruit is singular,
                one growing thing with nine petals. Choose a petal to read about it.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
