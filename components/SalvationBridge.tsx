"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import GlassPanes, { type Panes } from "@/components/figure-utils/GlassPanes";
import RefLink from "@/components/library/RefLink";
import bridge from "@/components/figure-utils/bridge.json";

// ─── The Salvation Bridge ──────────────────────────────────────
// A classic gospel illustration: a chasm of sin separates humanity from
// God; the cross bridges it. One wide window: humanity on the left, the light
// of God on the right, and the cross as the only crossing.

type Side = {
  id: string;
  title: string;
  body: string;
  refs: string[];
};

const HUMAN: Side = {
  id: "humanity",
  title: "Humanity",
  body: "We are made in God's image, loved, and of real worth. Yet sin separates us from God, and we are restless, guilty, and dying.",
  refs: ["Romans 3:23", "Isaiah 59:2", "Romans 6:23"],
};
const GOD: Side = {
  id: "god",
  title: "God",
  body: "God is holy, loving, and just. He is the Father of every good gift, and He always takes the first step toward us.",
  refs: ["1 John 4:8", "Habakkuk 1:13", "Romans 5:8"],
};
const CHASM = {
  id: "chasm",
  title: "Sin, the chasm",
  body: "This is no small gap. Good works, religion, ritual, and sincerity cannot bridge it, and we cannot reach across.",
  refs: ["Isaiah 64:6", "Galatians 2:16", "Ephesians 2:8-9"],
};
const CROSS = {
  id: "cross",
  title: "The Cross, the only bridge",
  body: "God Himself crossed first: Christ bore our sin so we could come back. Trust Him and walk across.",
  refs: ["John 14:6", "1 Timothy 2:5", "1 Peter 3:18"],
};

const PARTS = [HUMAN, CHASM, CROSS, GOD];
const ORDER = PARTS.map((p) => p.id);
const WINDOW = bridge as unknown as Record<string, Panes>;

export default function SalvationBridge() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;
  const focused = active ? PARTS.find((p) => p.id === active) : null;

  return (
    <figure className="surface-night border">
      <div className="overflow-hidden">
        <svg viewBox="0 0 1200 600" className="bridge-window block" role="group" aria-label="The salvation bridge in stained glass: people on a cliff, the light of God beyond a dark chasm, and the cross laid across it.">
          <g stroke="#0d0b0a" strokeWidth={5} strokeLinejoin="round">
            <g className="armour-rest" data-dim={active !== null || undefined}>
              <GlassPanes panes={WINDOW.field} />
            </g>
            {["chasm", "humanity", "god", "cross"].map((id) => {
              const p = PARTS.find((x) => x.id === id)!;
              return (
                <g key={id} {...sel.bind(id, p.title)} className="armour-piece" data-dim={(active !== null && active !== id) || undefined}>
                  <GlassPanes panes={WINDOW[id]} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <div className="p-4 md:p-8">
        <PartRail label="The parts of the picture" active={sel.pinned} onSelect={sel.select} items={PARTS.map((p, i) => ({ id: p.id, label: p.title.split(",")[0], n: i + 1 }))} />
        <div className="mt-5 min-h-[8.5rem]" aria-live="polite">
          {focused ? (
            <>
              <div className="font-display text-2xl leading-tight text-white md:text-3xl">{focused.title}</div>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-white/85">{focused.body}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[rgb(var(--gold))]">
                {focused.refs.map((r) => (
                  <RefLink key={r} reference={r} className="underline" />
                ))}
              </p>
            </>
          ) : (
            <>
              <div className="font-display text-2xl leading-tight text-white md:text-3xl">The only way across</div>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-white/85">
                Sin opened a chasm between us and God that no work of ours can cross. Christ on the cross is the bridge.
                Press any part of the window to read about it.
              </p>
            </>
          )}
        </div>
      </div>
    </figure>
  );
}
