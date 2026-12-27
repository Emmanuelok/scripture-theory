"use client";

import { DISCIPLINES } from "@/data/resources/disciplines";
import { FigureFrame, PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import { ArrowIcon } from "@/components/library/icons";

// ─── Spiritual disciplines wheel ───────────────────────────────
// The eight historic disciplines arranged as spokes around a centre marked
// "Christ." None earns grace; together they prepare the soil. Choosing a spoke
// shows its one-line summary and a jump link to the section below.


const COLORS = [
  "#ea580c", "#dc2626", "#b45309", "#7c3aed",
  "#1d4ed8", "#0d9488", "#16a34a", "#facc15",
];


const ORDER = DISCIPLINES.map((d) => d.slug);

function shortName(name: string) {
  return name.split(" ")[0].replace("&", "·");
}

export default function DisciplinesWheel() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focus = active ? DISCIPLINES.find((d) => d.slug === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · the wheel"
      title="Eight practices with Christ at the centre"
      caption="Tap a spoke, or use the buttons and arrow keys, then jump to that discipline below."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_17.5rem]">
        <RoseWindow
            label="Eight practices as eight lights, with Christ at the centre."
            parts={DISCIPLINES.map((d, i) => ({ id: d.slug, label: shortName(d.name), mark: String(i + 1) }))}
            active={active}
            bind={sel.bind}
            centre={{ big: "Christ" }}
            
            field="teal"
          />

        <div className="min-h-[11rem] text-base leading-relaxed" aria-live="polite">
          <div className="text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
            {focus ? `Discipline ${ORDER.indexOf(focus.slug) + 1} of ${ORDER.length}` : "How saints have grown"}
          </div>
          {focus ? (
            <>
              <h3 className="mt-2 font-serif text-2xl text-white">{focus.name}</h3>
              <p className="mt-2 italic text-white/75">{focus.oneLine}</p>
              <a href={`#${focus.slug}`} className="btn btn-primary btn-sm mt-4">
                Read about this discipline
                <ArrowIcon size={14} className="rotate-90" />
              </a>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl text-white">Pick one and walk with it</h3>
              <p className="mt-2 italic text-white/75">
                Each one prepares the soil, though none of them earns anything. The centre of the
                wheel is a Person, Christ Himself, rather than another practice.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The eight disciplines"
        className="mt-5"
        items={DISCIPLINES.map((d, i) => ({ id: d.slug, label: shortName(d.name), n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
