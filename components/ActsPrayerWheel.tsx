"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import quotations from "@/data/quotes/components-ActsPrayerWheel.json";
import { nested, quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── A · C · T · S ─────────────────────────────────────────────
// The ancient four-fold pattern for praying with shape: Adoration,
// Confession, Thanksgiving, Supplication. A clean circular figure with
// each step coloured distinctly and arrows pointing through the rotation.

type Step = {
  letter: string;
  word: string;
  short: string;
  scripture: string;
  ref: string;
  color: string;
};

const STEPS: Step[] = [
  { letter: "A", word: "Adoration",    short: "Tell God who He is. Begin with His glory rather than your needs.",     scripture: bible("Isaiah 6:3 | Holy, holy … His glory"), ref: "Isaiah 6:3",            color: "#facc15" },
  { letter: "C", word: "Confession",   short: "Name your sins. He is faithful to forgive, and that rests on His character, not your effort.", scripture: bible("1 John 1:9 | If we confess … us our sins"),         ref: "1 John 1:9",            color: "#dc2626" },
  { letter: "T", word: "Thanksgiving", short: "Count today's gifts. Gratitude reorders the soul.",              scripture: bible("1 Thessalonians 5:18"), ref: "1 Thessalonians 5:18",  color: "#ea580c" },
  { letter: "S", word: "Supplication", short: "Now ask for yourself, for your people, and for the nations.",              scripture: bible("Philippians 4:6 | ^in everything … to God"), ref: "Philippians 4:6",  color: "#7c3aed" },
];



const ORDER = STEPS.map((s) => s.letter);

export default function ActsPrayerWheel() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused = active ? STEPS.find((s) => s.letter === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="relative grid items-center gap-6 md:grid-cols-[1fr_280px]">
        <div>
          <RoseWindow
            label="The ACTS pattern of prayer as four lights: adoration, confession, thanksgiving and supplication."
            parts={STEPS.map((s, i) => ({ id: s.letter, label: s.word, mark: s.letter, glass: (["gold", "red", "orange", "purple"] as const)[i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "a way to pray", big: "ACTS" }}
            
            field="blue"
          />
          <PartRail
            label="The four parts"
            className="mt-5 md:hidden"
            items={STEPS.map((s) => ({ id: s.letter, label: s.word, n: s.letter }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <figcaption className="min-h-[10rem] text-base leading-relaxed md:px-0 md:pb-0" aria-live="polite">
          <div className="text-[13px] text-flame-300">
            {focused ? "This step" : "An ancient shape"}
          </div>
          {focused ? (
            <>
              <div className="mt-1 font-serif text-2xl text-ink-50">{focused.word}</div>
              <p className="mt-2 text-ink-200">{focused.short}</p>
              <p className="mt-3 text-[13px] text-flame-300/90 italic border-l-2 border-flame-500/60 pl-3">
                &ldquo;{nested(focused.scripture)}&rdquo;
                <span className="block text-flame-300 mt-1 not-italic">— {focused.ref}</span>
              </p>
            </>
          ) : (
            <>
              <div className="mt-1 font-serif text-xl text-ink-50">A pattern for prayer</div>
              <p className="mt-2 text-ink-200 italic">
                Move from adoration to confession, then to thanksgiving, then to supplication. Christians
                have prayed in this order for centuries. Choose any letter to read about it.
              </p>
            </>
          )}
        </figcaption>
      </div>
    </figure>
  );
}
