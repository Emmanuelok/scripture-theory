"use client";

import { usePartSelection } from "@/components/library/PartRail";
import quotations from "@/data/quotes/components-LordsPrayerDiagram.json";
import { quotesFrom } from "@/lib/quote";

// Scripture, cut from our own Bible files (see lib/quote.ts).
const bible = quotesFrom(quotations);

// ─── The Lord's Prayer, a window of eight lights ───────────────
// The prayer Jesus taught has a shape: an address ("Our Father"), three
// petitions oriented to God ("Your name… Your kingdom… Your will"), three
// oriented to us ("daily bread… forgive us… deliver us"), and a doxology
// that returns to Him. The figure makes the architecture visible.

type Petition = {
  id: string;
  phrase: string;
  /** Shorter words for the drawing, where the whole petition does not fit. */
  label?: string;
  meditation: string;
};

const ADDRESS: Petition = {
  id: "address",
  phrase: `${bible("Matthew 6:9 | Our Father in heaven")},`,
  meditation: "We begin as children who belong, not as orphans.",
};
const DOXOLOGY: Petition = {
  id: "doxology",
  phrase: bible("Matthew 6:13 WEB | For yours … Amen"),
  meditation: "We end where we began, with Him. (These closing words are from the World English Bible; the oldest copies of Matthew end with the petition before.)",
};
const GODWARD: Petition[] = [
  { id: "name",   phrase: bible("Matthew 6:9 | hallowed be Your name"),                            meditation: "His glory comes before our needs." },
  { id: "kingdom", phrase: `${bible("Matthew 6:10 | Your kingdom come")},`,                                meditation: "We ask the King's rule to come here." },
  { id: "will",    phrase: bible("Matthew 6:10 | Your will … in heaven"),   meditation: "May earth look more like heaven today." },
];
const USWARD: Petition[] = [
  { id: "bread",   phrase: bible("Matthew 6:11"),                 meditation: "We ask for today's bread, not next year's, because trust is daily." },
  { id: "forgive", phrase: bible("Matthew 6:12"), label: `${bible("Matthew 6:12 | ^forgive us our debts")}…`, meditation: "Forgiven people forgive." },
  { id: "deliver", phrase: bible("Matthew 6:13"), label: `${bible("Matthew 6:13 | ^lead us not into temptation")}…`, meditation: "We are weak; Father, steer and rescue." },
];

const ALL = [ADDRESS, ...GODWARD, ...USWARD, DOXOLOGY];
const ORDER = ALL.map((p) => p.id);

// Heavenward petitions in blues, earthward ones in reds, gold at both ends.
const GLASS: Record<string, string> = {
  address: "#ffc53a",
  name: "#1f5fc0",
  kingdom: "#3b3fb2",
  will: "#0e8f98",
  bread: "#ee7a1c",
  forgive: "#c8202a",
  deliver: "#7a2a9a",
  doxology: "#fff3cf",
};
const DARK_WORDS = new Set(["address", "bread", "doxology"]);

export default function LordsPrayerDiagram() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;
  const focused = active ? ALL.find((p) => p.id === active) ?? null : null;

  const light = (p: Petition, className = "") => (
    <button
      key={p.id}
      type="button"
      aria-pressed={sel.pinned === p.id}
      onClick={() => sel.select(sel.pinned === p.id ? null : p.id)}
      className={`prayer-light ${className}`}
      data-on={active === p.id || undefined}
      data-dim={(active !== null && active !== p.id) || undefined}
      style={{ background: GLASS[p.id], color: DARK_WORDS.has(p.id) ? "#1c1714" : "#fff" }}
    >
      {p.label ?? p.phrase}
    </button>
  );

  return (
    <figure className="surface-night border p-4 md:p-8">
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-10">
        <div role="group" aria-label="The Lord's Prayer as a window of eight lights: the address, three Godward petitions, three usward petitions and the doxology." className="prayer-window">
          {light(ADDRESS, "prayer-top")}
          <div className="prayer-side">
            <span className="prayer-word">Godward</span>
            {GODWARD.map((p) => light(p))}
          </div>
          <div className="prayer-side">
            <span className="prayer-word">Usward</span>
            {USWARD.map((p) => light(p))}
          </div>
          {light(DOXOLOGY, "prayer-foot")}
        </div>

        <figcaption className="min-h-[11rem] md:min-h-[15rem]" aria-live="polite">
          {focused ? (
            <>
              <div className="text-[13px] font-medium text-[rgb(var(--gold))]">Pray slowly</div>
              <p className="mt-2 font-serif text-2xl leading-snug text-white md:text-3xl">{focused.phrase}</p>
              <p className="mt-3 text-base leading-relaxed text-white/80">{focused.meditation}</p>
            </>
          ) : (
            <>
              <div className="font-display text-2xl leading-tight text-white md:text-3xl">Jesus gave the prayer a shape</div>
              <p className="mt-3 text-base leading-relaxed text-white/80">
                We begin by belonging to the Father, then glorify Him in the three Godward petitions, ask in the three
                usward petitions and return to Him in the doxology. Press any light to pray it slowly.
              </p>
            </>
          )}
        </figcaption>
      </div>
    </figure>
  );
}
