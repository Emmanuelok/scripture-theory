"use client";

import {
  FigureFrame,
  PartRail,
  PartStepper,
  usePartSelection,
} from "@/components/library/PartRail";
import GlassPanes, { type Panes } from "@/components/figure-utils/GlassPanes";
import soldier from "@/components/figure-utils/soldier.json";

// ─── The Armor of God — Ephesians 6:13-18 ──────────────────────
// One window: a believer standing in the armour, each piece its own glass.
// Press a piece to see what it protects and how to put it on.

type Piece = {
  id: string;
  label: string;
  attaches: string;     // what it represents
  practice: string;     // how we "put it on"
};

const PIECES: Piece[] = [
  { id: "helmet",   label: "Helmet of salvation",     attaches: "Settled assurance of being saved in Christ.",
    practice: "When fear or self-doubt rises, return to the gospel: I am Christ's. He is mine." },
  { id: "breastplate", label: "Breastplate of righteousness", attaches: "Right standing with God in Christ; right living before others.",
    practice: "Quick repentance keeps it tight. A double life loosens the straps." },
  { id: "belt",     label: "Belt of truth",            attaches: "God's truth holding the rest together, along with our own truthfulness.",
    practice: "This week, refuse to tell a lie to others or to yourself, and stay in the Word." },
  { id: "sword",    label: "Sword of the Spirit",      attaches: "The word of God, the only piece used for attack as well as defence.",
    practice: "Memorise it. Quote it back when temptation comes, as Jesus did in the wilderness." },
  { id: "shield",   label: "Shield of faith",          attaches: "Faith that quenches the enemy's arrows of fear, lies and accusation.",
    practice: "When a fiery arrow lands, name it, then name a promise of Christ that answers it." },
  { id: "feet",     label: "Feet shod with the gospel of peace", attaches: "Readiness to bring the good news wherever you stand.",
    practice: "Ask before tomorrow: who will I meet who needs to hear of Jesus from me?" },
];

const PRAYER: Piece = {
  id: "prayer",
  label: "Prayer in the Spirit",
  attaches: "The atmosphere all the armour is worn in. Without prayer the rest is dress-up.",
  practice: "Pray at fixed hours and on the move, and pray for the saints (Ephesians 6:18)."
};

const ALL = [PRAYER, ...PIECES];
const ORDER = ALL.map((p) => p.id);
// Drawn from the back of the picture to the front.
const DRAWN = ["prayer", "feet", "breastplate", "belt", "helmet", "shield", "sword"];

const WINDOW = soldier as unknown as Record<string, Panes>;

export default function ArmorOfGod() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;

  const focused = active ? ALL.find((p) => p.id === active) : null;

  return (
    <FigureFrame
      eyebrow="Figure · Ephesians 6:13–18"
      title="Putting on the armour of God"
      action={<PartStepper index={sel.index} total={ALL.length} onStep={sel.step} noun="part" />}
      caption="Ephesians 6:13 — put on the whole armour of God. Press a piece in the window, or its name below, to read what it is and how to put it on."
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-10">
        <svg viewBox="0 0 600 800" className="armour mx-auto block h-auto w-full max-w-[23rem]" role="group" aria-label="A believer standing in the armour of God from Ephesians 6, in stained glass.">
          <clipPath id="armour-arch">
            <path d="M0 800V300a300 300 0 0 1 600 0V800Z" />
          </clipPath>
          <g clipPath="url(#armour-arch)" stroke="#0d0b0a" strokeWidth={5} strokeLinejoin="round">
            <rect width={600} height={800} fill="#0d0b0a" />
            <g className="armour-rest" data-dim={active !== null || undefined}>
              <GlassPanes panes={WINDOW.field} />
              <GlassPanes panes={WINDOW.body} />
            </g>
            {DRAWN.map((id) => {
              const p = ALL.find((x) => x.id === id)!;
              const b = sel.bind(p.id, `${p.label}: ${p.attaches}`);
              return (
                <g key={id} {...b} className="armour-piece" data-on={active === id || undefined} data-dim={(active !== null && active !== id) || undefined}>
                  <GlassPanes panes={WINDOW[id]} />
                </g>
              );
            })}
          </g>
        </svg>

        <div className="min-h-[13rem] text-sm leading-relaxed" aria-live="polite">
          <div className="text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
            {focused ? `Part ${sel.index + 1} of ${ALL.length}` : "Stand firm"}
          </div>
          {focused ? (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white md:text-3xl">
                {focused.label}
              </h3>
              <p className="mt-3 text-[15px] text-white/85">{focused.attaches}</p>
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
                <div className="mb-1.5 text-[13px] font-semibold text-[rgb(var(--gold-bright))]">
                  Put it on
                </div>
                <p className="text-[15px] italic leading-relaxed text-white/90">{focused.practice}</p>
              </div>
            </>
          ) : (
            <>
              <h3 className="mt-2 font-serif text-2xl leading-tight text-white">
                Not against flesh and blood.
              </h3>
              <p className="mt-2 text-[15px] italic text-white/75">
                There are six pieces, and prayer is the air they are all worn in. Paul wrote this from a
                Roman cell, watching the soldier chained to his arm. Choose any piece to read about it.
              </p>
            </>
          )}
        </div>
      </div>

      <PartRail
        label="The pieces of the armour"
        className="mt-5"
        items={ALL.map((p, i) => ({ id: p.id, label: p.label, n: i + 1 }))}
        active={active}
        onSelect={sel.select}
      />
    </FigureFrame>
  );
}
