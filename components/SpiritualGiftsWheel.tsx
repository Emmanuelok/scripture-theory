"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import { gifts, type Gift } from "@/data/gifts";

// ─── Spiritual gifts wheel ─────────────────────────────────────
// Twenty gifts named in Romans 12, 1 Corinthians 12, Ephesians 4, and
// 1 Peter 4, arranged as spokes around a centre marked "love" — Paul's
// great corrective in 1 Corinthians 13. Without love, every gift is noise.



/** Wheel labels: the first half of a "X / Y" name, and long names split over two lines. */
function labelLines(name: string): string[] {
  const main = name.split(" / ")[0];
  if (main.length <= 14) return [main];
  const words = main.split(" ");
  let best: string[] = [main];
  let bestLen = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const len = Math.max(a.length, b.length);
    if (len < bestLen) {
      best = [a, b];
      bestLen = len;
    }
  }
  return best;
}


const ORDER = gifts.map((g) => g.id);

export default function SpiritualGiftsWheel() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused: Gift | null = active ? gifts.find((g) => g.id === active) ?? null : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_320px] gap-6 items-center">
        <div>
          <RoseWindow
            label="The gifts of the Spirit, twenty lights around love."
            parts={gifts.map((g) => ({ id: g.id, label: g.name.split(" / ")[0] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "1 Corinthians 13", big: "Love" }}
            
            field="violet"
          />
          <PartRail
            label="The gifts of the Spirit"
            className="mt-5 md:hidden"
            items={gifts.map((g) => ({ id: g.id, label: g.name.split(" / ")[0] }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[12rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">
            {focused ? "Gift" : "The gifts of the Spirit"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.name}</h3>
              <p className="mt-2 text-ink-200">{focused.short}</p>
              <p className="mt-3 text-[13px] text-ink-400 italic">{focused.served}</p>
              {focused.scripture.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {focused.scripture.map((s) => (
                    <span key={s} className="text-[13px] text-flame-300/80 border border-ink-700/60 px-2 py-0.5">
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">For the common good.</h3>
              <p className="mt-2 text-ink-200 italic">
                The New Testament names twenty gifts, all given by one Spirit for the
                building up of the church. Choose any spoke to read about it.
              </p>
              <p className="mt-3 text-[13px] text-ink-400">
                Paul puts love at the centre on purpose. Without love every gift is noise
                (1 Corinthians 13:1).
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
