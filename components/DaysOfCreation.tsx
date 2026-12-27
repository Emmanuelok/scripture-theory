"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";

// ─── The Seven Days of Creation ────────────────────────────────
// Genesis 1 narrates a week of forming and filling. The figure presents the
// days as a circle of seven petals; days 1-3 form the realms (light/dark,
// sky/sea, land), days 4-6 fill them (sun/moon, birds/fish, beasts and
// humans), day 7 is rest at the centre.

type Day = {
  n: number;
  title: string;
  what: string;
  ref: string;
  pair?: number;     // day-3 fills day-6, etc.
};

const DAYS: Day[] = [
  { n: 1, title: "Light",       what: "Light is separated from darkness, giving day and night.",       ref: "Genesis 1:3-5",   pair: 4 },
  { n: 2, title: "Sky & Sea",   what: "The expanse of sky above, with the waters below.",                     ref: "Genesis 1:6-8",   pair: 5 },
  { n: 3, title: "Land & Plants", what: "Dry land appears, and the earth brings forth life.",     ref: "Genesis 1:9-13",  pair: 6 },
  { n: 4, title: "Sun · Moon · Stars", what: "Lights set in the sky to rule day and night and mark the times.",  ref: "Genesis 1:14-19" },
  { n: 5, title: "Birds & Fish", what: "The waters teem, and birds fly across the sky.",          ref: "Genesis 1:20-23" },
  { n: 6, title: "Beasts · Humans", what: "Land creatures, and then humanity made in God's image.",    ref: "Genesis 1:24-31" },
  { n: 7, title: "Rest",        what: "God finished His work and rested. He blessed the day.", ref: "Genesis 2:1-3" },
];



const ORDER = DAYS.map((d) => d.n);

export default function DaysOfCreation() {
  const sel = usePartSelection<number>(ORDER);
  const active = sel.active;


  const focused = active ? DAYS.find((d) => d.n === active) : null;

  // First six days arranged around the circle; Day 7 sits at centre.
  const outer = DAYS.slice(0, 6);

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_280px] gap-6 items-center">
        <div>
          <RoseWindow
            label="The seven days of creation: six lights around the seventh, the day of rest."
            parts={DAYS.slice(0, 6).map((d, i) => ({ id: d.n, label: d.title.split(" · ")[0], mark: String(d.n), sub: i < 3 ? "formed" : "filled", glass: (["gold", "sky", "green", "orange", "blue", "red"] as const)[i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: "day 7", big: "Rest" }}
            onCentre={{ id: 7, label: "Day 7: Rest" }}
            field="violet"
          />
          <PartRail
            label="The seven days"
            className="mt-5 md:hidden"
            items={DAYS.map((d) => ({ id: d.n, label: d.title.split(" · ")[0], n: d.n }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[10rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">
            {focused ? `Day ${focused.n} · ${focused.ref}` : "Genesis 1–2"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.title}</h3>
              <p className="mt-2 text-ink-200">{focused.what}</p>
              {focused.pair && (
                <p className="mt-2 text-[13px] text-ink-400 italic">
                  Day {focused.n} (form) is filled on Day {focused.pair}.
                </p>
              )}
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">God forms the world, fills it and then rests</h3>
              <p className="mt-2 text-ink-200 italic">
                Days 1-3 separate the realms, days 4-6 fill them, and day 7 blesses the
                whole. The pattern is built into the world itself.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
