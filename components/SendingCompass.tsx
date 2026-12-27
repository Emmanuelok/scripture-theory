"use client";

import { PartRail, usePartSelection } from "@/components/library/PartRail";
import RoseWindow from "@/components/figure-utils/RoseWindow";
import quotations from "@/data/quotes/components-SendingCompass.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── The Sending Compass ───────────────────────────────────────
// The mirror of the Heart Compass. Where the heart's disciplines point
// INWARD to Christ, the Great Commission sends FIVE rays OUTWARD from
// Christ to the world. The believer's life has two compasses — one
// gathering, one going.

type Ray = {
  id: string;
  label: string;
  phrase: string;
  ref: string;
  short: string;
  angle: number;     // radians, 0 = right, increases clockwise on screen
  color: string;
};


// Five rays at pentagram angles, starting at the top and going clockwise.
const RAYS: Ray[] = [
  {
    id: "authority",
    label: "All authority",
    phrase: bible("Matthew 28:18 | All authority … given to Me"),
    ref: "Matthew 28:18",
    short: "Every sending rests on His authority, not on our courage.",
    angle: -Math.PI / 2,
    color: "#facc15",
  },
  {
    id: "go",
    label: "Go",
    phrase: "Go therefore…",
    ref: "Matthew 28:19",
    short: "This is the movement outward. Most disciples wait to be called somewhere, but He has already sent us everywhere.",
    angle: -Math.PI / 2 + (2 * Math.PI) / 5,
    color: "#ea580c",
  },
  {
    id: "disciple",
    label: "Make disciples",
    phrase: bible("Matthew 28:19 | ^make disciples … all nations"),
    ref: "Matthew 28:19",
    short: "The aim is disciples and not only converts: people who are taught, baptised, gathered into a body and sent out again.",
    angle: -Math.PI / 2 + (4 * Math.PI) / 5,
    color: "#dc2626",
  },
  {
    id: "baptize",
    label: "Baptize",
    phrase: bible("Matthew 28:19 | ^baptizing them … Holy Spirit"),
    ref: "Matthew 28:19",
    short: "Baptism is the public marker. We are buried with Christ, raised with Him and named with the Triune Name.",
    angle: -Math.PI / 2 + (6 * Math.PI) / 5,
    color: "#7c3aed",
  },
  {
    id: "teach",
    label: "Teach",
    phrase: bible("Matthew 28:20 | ^teaching them … commanded you"),
    ref: "Matthew 28:20",
    short: "The goal is obedience, not just information. A disciple is measured by whether the Master is followed.",
    angle: -Math.PI / 2 + (8 * Math.PI) / 5,
    color: "#1d4ed8",
  },
];


const ORDER = RAYS.map((r) => r.id);

export default function SendingCompass() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;


  const focused = active ? RAYS.find((r) => r.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-7">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_300px] gap-6 items-center">
        <div>
          <RoseWindow
            label="The Great Commission as five lights: all authority, go, make disciples, baptize and teach."
            parts={RAYS.map((r, i) => ({ id: r.id, label: r.label, mark: String(i + 1), glass: (["gold", "orange", "red", "purple", "blue"] as const)[i] }))}
            active={active}
            bind={sel.bind}
            centre={{ small: bible("Matthew 28:20 | I am with you"), big: bible("Matthew 28:20 | always") }}
            
            field="teal"
          />
          <PartRail
            label="The five parts"
            className="mt-5 md:hidden"
            items={RAYS.map((p, i) => ({ id: p.id, label: p.label, n: i + 1 }))}
            active={active}
            onSelect={sel.select}
          />
        </div>

        <aside className="min-h-[12rem] text-base leading-relaxed">
          <div className="text-[13px] text-flame-300">
            {focused ? focused.ref : "Five rays from one Sender"}
          </div>
          {focused ? (
            <>
              <h3 className="font-serif text-2xl text-ink-50 mt-1">{focused.label}</h3>
              <p className="mt-2 text-ink-100 italic">&ldquo;{focused.phrase}&rdquo;</p>
              <p className="mt-3 text-ink-200">{focused.short}</p>
            </>
          ) : (
            <>
              <h3 className="font-serif text-xl text-ink-50 mt-1">Sent out in His name</h3>
              <p className="mt-2 text-ink-200 italic">
                Under His authority we go, make disciples, baptize and teach. At the centre,
                holding it all together, is His promise: <span className="text-flame-200">&ldquo;{bible("Matthew 28:20 | I am with you always")}.&rdquo;</span>
              </p>
              <p className="mt-3 text-[13px] text-ink-300">
                Choose any ray to read its command and scripture.
              </p>
            </>
          )}
        </aside>
      </div>
    </figure>
  );
}
