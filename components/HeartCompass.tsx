"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";

// ─── Heart compass ─────────────────────────────────────────────
// Eight Christian practices arranged on a compass rose. Each arrow points
// inward to a centre marked "Christ." Disciplines do not deliver us to
// Christ on their own; they orient us toward Him.

type Direction = {
  id: string;
  label: string;
  note: string;
  ref: string;
  angle: number;     // radians, 0 = right, increases clockwise on screen
  color: string;
};


const POINTS: Direction[] = [
  { id: "word",       label: "Word",        note: "Reading Scripture, praying it and obeying it.",                   ref: "Joshua 1:8",        angle: -Math.PI / 2,                       color: "#facc15" },
  { id: "prayer",     label: "Prayer",      note: "Speaking to God and listening to Him, in Jesus' name.",              ref: "1 Thess 5:17",      angle: -Math.PI / 2 + Math.PI / 4,         color: "#ea580c" },
  { id: "fellowship", label: "Fellowship",  note: "The Body meeting in person, even when only two or three gather.",        ref: "Hebrews 10:24-25",  angle: 0,                                  color: "#dc2626" },
  { id: "service",    label: "Service",     note: "Our hands and feet doing the work He sees and rewards.",    ref: "Matthew 25:40",     angle: Math.PI / 4,                        color: "#b91c1c" },
  { id: "sabbath",    label: "Sabbath",     note: "Trust that takes the form of stopping.",                    ref: "Mark 2:27",         angle: Math.PI / 2,                        color: "#7c3aed" },
  { id: "confession", label: "Confession",  note: "Naming sin honestly and specifically before God and one friend.",      ref: "James 5:16",        angle: Math.PI / 2 + Math.PI / 4,          color: "#1d4ed8" },
  { id: "fasting",    label: "Fasting",     note: "Emptying ourselves so the heart can hear.",              ref: "Matthew 6:16-18",   angle: Math.PI,                            color: "#0d9488" },
  { id: "witness",    label: "Witness",     note: "Telling what we have seen of Him.",                 ref: "Acts 1:8",          angle: -Math.PI / 2 - Math.PI / 4,         color: "#16a34a" },
];


const ORDER = POINTS.map((p) => p.id);

export default function HeartCompass() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused = active ? POINTS.find((p) => p.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-center">
        <div>
          <RoseWindow
            label="Eight Christian practices as eight lights, all turned inward to Christ at the centre."
            parts={POINTS.map((p, i) => ({ id: p.id, label: p.label, mark: String(i + 1) }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "true north", big: "Christ" }}
            
            field="blue"
          />
          <PartRail
            label="The eight practices"
            className="mt-5 md:hidden"
            items={POINTS.map((p, i) => ({ id: p.id, label: p.label, n: i + 1 }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[10rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">
            {focused ? "This direction" : "Eight practices around one centre"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.label}</h3>
              <p className="mt-2 text-ink-200 italic">&ldquo;{focused.note}&rdquo;</p>
              <p className="mt-2 text-[13px] text-flame-300">{focused.ref}</p>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">All arrows point inward.</h3>
              <p className="mt-2 text-ink-200 italic">
                The disciplines do not save anyone, but they do orient us. Each practice,
                whether Word, prayer, fellowship, service, Sabbath, confession, fasting
                or witness, turns the heart toward true North.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
