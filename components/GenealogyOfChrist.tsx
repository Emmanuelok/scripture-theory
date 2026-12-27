"use client";

import { usePartSelection } from "@/components/library/PartRail";
import RefLink from "@/components/library/RefLink";

// ─── Genealogy of Christ — Matthew 1 ───────────────────────────
// Matthew opens his gospel with three sets of fourteen generations:
// Abraham → David → exile → Christ. The figure is three horizontal
// rails, each carrying its fourteen names, with the four women Matthew
// names highlighted (Tamar, Rahab, Ruth, "the wife of Uriah"). The
// last name on the third rail is Mary; the line ends at Jesus.

type Generation = {
  i: number;
  name: string;
  woman?: boolean;  // Matthew specifically lists this woman
  king?: boolean;
};

// Matthew 1:1-17 with light annotation. Counting follows Matthew's own
// "fourteen generations" framing (he is selective; this is not a complete
// biological list and Matthew knows it — see Matthew 1:17).
const SET_1: Generation[] = [
  { i: 1,  name: "Abraham" },
  { i: 2,  name: "Isaac" },
  { i: 3,  name: "Jacob" },
  { i: 4,  name: "Judah (& Tamar)", woman: true },
  { i: 5,  name: "Perez" },
  { i: 6,  name: "Hezron" },
  { i: 7,  name: "Ram" },
  { i: 8,  name: "Amminadab" },
  { i: 9,  name: "Nahshon" },
  { i: 10, name: "Salmon (& Rahab)", woman: true },
  { i: 11, name: "Boaz (& Ruth)", woman: true },
  { i: 12, name: "Obed" },
  { i: 13, name: "Jesse" },
  { i: 14, name: "David", king: true },
];
const SET_2: Generation[] = [
  { i: 1,  name: "David (& Bathsheba)", woman: true, king: true },
  { i: 2,  name: "Solomon", king: true },
  { i: 3,  name: "Rehoboam", king: true },
  { i: 4,  name: "Abijah", king: true },
  { i: 5,  name: "Asa", king: true },
  { i: 6,  name: "Jehoshaphat", king: true },
  { i: 7,  name: "Joram", king: true },
  { i: 8,  name: "Uzziah", king: true },
  { i: 9,  name: "Jotham", king: true },
  { i: 10, name: "Ahaz", king: true },
  { i: 11, name: "Hezekiah", king: true },
  { i: 12, name: "Manasseh", king: true },
  { i: 13, name: "Amon", king: true },
  { i: 14, name: "Josiah", king: true },
];
const SET_3: Generation[] = [
  { i: 1,  name: "Jechoniah · the exile" },
  { i: 2,  name: "Shealtiel" },
  { i: 3,  name: "Zerubbabel" },
  { i: 4,  name: "Abiud" },
  { i: 5,  name: "Eliakim" },
  { i: 6,  name: "Azor" },
  { i: 7,  name: "Zadok" },
  { i: 8,  name: "Akim" },
  { i: 9,  name: "Eliud" },
  { i: 10, name: "Eleazar" },
  { i: 11, name: "Matthan" },
  { i: 12, name: "Jacob" },
  { i: 13, name: "Joseph (husband of Mary)" },
  { i: 14, name: "Jesus, called Christ" },
];

const SETS: { title: string; bookend: string; rows: Generation[] }[] = [
  { title: "From Abraham to David",     bookend: "Promise",        rows: SET_1 },
  { title: "From David to the exile",   bookend: "Kingdom & loss", rows: SET_2 },
  { title: "From the exile to Christ",  bookend: "Fulfilment",     rows: SET_3 },
];

const ALL = SETS.flatMap((s, si) => s.rows.map((g) => ({ ...g, id: `${si}-${g.i}`, set: si })));
const ORDER = ALL.map((g) => g.id);

// Each set has its own glass; the women Matthew names shine gold, and the
// line ends in the brightest pane of all.
const GLASS = [
  ["#1f5fc0", "#143f86", "#4384dc"],
  ["#7a2a9a", "#4f1a68", "#9c4cba"],
  ["#0e8f98", "#08616b", "#1f8a45"],
];

export default function GenealogyOfChrist() {
  const sel = usePartSelection<string>(ORDER);
  const active = sel.active;
  const focused = active ? ALL.find((g) => g.id === active) : null;

  return (
    <figure className="surface-night border p-4 md:p-8">
      <div className="text-[13px] font-medium text-[rgb(var(--gold))]">
        <RefLink reference="Matthew 1:1-17" />
      </div>
      <div className="mt-6 space-y-8">
        {SETS.map((set, si) => (
          <div key={set.title}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="font-display text-2xl leading-tight text-white md:text-3xl">{set.title}</h3>
              <p className="text-sm text-white/70">{set.bookend}, fourteen generations</p>
            </div>
            <div className="line-panes">
              {set.rows.map((g, gi) => {
                const id = `${si}-${g.i}`;
                const last = si === 2 && g.i === 14;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={sel.pinned === id}
                    onClick={() => sel.select(sel.pinned === id ? null : id)}
                    className="line-pane"
                    data-last={last || undefined}
                    data-on={active === id || undefined}
                    style={last ? { background: "#fff8e6", color: "#1c1714" } : g.woman ? { background: "#ffc53a", color: "#1c1714" } : { background: GLASS[si][gi % 3], color: "#fff" }}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 min-h-[5.5rem] text-base leading-relaxed text-white/85" aria-live="polite">
        {focused ? (
          <>
            <div className="font-display text-2xl text-white">{focused.name}</div>
            <p className="mt-1">
              Generation {focused.i} of 14.
              {focused.woman && " One of the four women Matthew names, each bringing an outsider's story or a scandal into the King's line."}
              {focused.king && " A king in David's line."}
            </p>
          </>
        ) : (
          <p className="max-w-3xl">
            Matthew chooses on purpose: three sets of fourteen, the number of David&rsquo;s name in Hebrew. The line runs
            through the unlikely (the gold panes are Tamar, Rahab, Ruth and Bathsheba) and it ends in Jesus.
          </p>
        )}
      </div>
      <p className="mt-4 border-t border-white/10 pt-4 text-[13px] leading-relaxed text-white/65">
        <RefLink reference="Luke 3:23-38" className="underline" /> gives a different, longer line that goes back to Adam.
        Many Christians have read it as Mary&rsquo;s.
      </p>
    </figure>
  );
}
