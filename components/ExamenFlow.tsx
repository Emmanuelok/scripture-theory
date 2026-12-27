"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";

// ─── Examen — the four-step evening rhythm ─────────────────────
// The classical examen has more steps in some traditions; we use the four
// that match our /examen tool: gratitude, encounter, conviction, longing.
// Arranged as a circle with arrows so the eye walks the rhythm.

type Step = {
  id: "gratitude" | "encounter" | "conviction" | "longing";
  label: string;
  verb: string;
  prompt: string;
  ref: string;
  color: string;
};

const STEPS: Step[] = [
  { id: "gratitude",  label: "Thank",     verb: "Gratitude",    prompt: "Where was God good today? Name it specifically.",                            ref: "1 Thessalonians 5:18", color: "#facc15" },
  { id: "encounter",  label: "Notice",    verb: "Encounter",    prompt: "Where did you sense Him? In whom, when, in what?",                            ref: "Psalm 16:11",          color: "#ea580c" },
  { id: "conviction", label: "Repent",    verb: "Conviction",   prompt: "Where did you grieve Him? Be specific, and ask forgiveness.",                     ref: "1 John 1:9",           color: "#dc2626" },
  { id: "longing",    label: "Ask",       verb: "Longing",      prompt: "What do you ask of God for tomorrow? Pray it before sleep.",                  ref: "Psalm 5:3",            color: "#7c3aed" },
];



const ORDER = STEPS.map((s) => s.id);

export default function ExamenFlow() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused = active ? STEPS.find((s) => s.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="relative grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-center">
        <div>
          <RoseWindow
            label="The four steps of the Examen as four lights: thank, notice, repent and ask."
            parts={STEPS.map((s, i) => ({ id: s.id, label: s.label, mark: String(i + 1), glass: (["gold", "orange", "red", "purple"] as const)[i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "five minutes", big: "Examen" }}
            
            field="blue"
          />
          <PartRail
            label="The four steps"
            className="mt-5 md:hidden"
            items={STEPS.map((p, i) => ({ id: p.id, label: p.label, n: i + 1 }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[10rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">
            {focused ? `Step ${STEPS.indexOf(focused) + 1}` : "End the day with Him"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.verb}</h3>
              <p className="mt-2 text-ink-200 italic">&ldquo;{focused.prompt}&rdquo;</p>
              <p className="mt-2 text-[13px] text-flame-300">{focused.ref}</p>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">Pray the four steps in order</h3>
              <p className="mt-2 text-ink-200 italic">
                Give thanks, notice, repent and ask, then go to sleep. Tap a step to
                read its question.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
