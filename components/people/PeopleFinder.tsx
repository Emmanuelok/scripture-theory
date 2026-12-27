"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Name from "@/components/people/Name";
import { Arch } from "@/components/ui/Glass";
import { canon } from "@/data/bible/canon";
import type { Kin } from "@/lib/kinship";
import { useFamily } from "./useFamily";

export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");
const KINDS: [string, string, (k: Kin) => boolean][] = [
  ["all", "Everyone", () => true], ["women", "Women", (k) => k[3] === 1], ["k", "Kings and queens", (k) => k[9] === "k"], ["p", "Prophets", (k) => k[9] === "p"],
  ["a", "Apostles and helpers", (k) => k[9] === "a"], ["l", "House of Levi", (k) => k[9] === "l"], ["once", "Named only once", (k) => k[4] === 1],
];
const STEP = 60;

/** Everyone in the Bible, by name, by kind or by the book they first appear in. */
export default function PeopleFinder() {
  const { all, failed } = useFamily();
  const [q, setQ] = useState(""), [kind, setKind] = useState("all"), [book, setBook] = useState(-1), [most, setMost] = useState(STEP);
  useEffect(() => { const b = Number(new URLSearchParams(window.location.search).get("book") ?? -1); if (Number.isInteger(b) && b >= 0 && b < 66) setBook(b); }, []);
  const found = useMemo(() => {
    if (!all) return [];
    const f = fold(q.trim()), is = KINDS.find((k) => k[0] === kind)![2];
    const hit = all.filter((k) => is(k) && (book < 0 || k[5] === book) && (!f || fold(`${k[1]} ${k[2]}`).includes(f)));
    return f ? hit.sort((a, b) => Number(fold(b[1]).startsWith(f)) - Number(fold(a[1]).startsWith(f)) || b[4] - a[4]) : hit;
  }, [all, q, kind, book]);
  return (
    <div className="nave people-hall" data-theme="dark">
      <input className="search-box" value={q} onChange={(e) => { setQ(e.target.value); setMost(STEP); }} placeholder="Find someone: Tamar, son of David" aria-label="Find someone" autoComplete="off" spellCheck={false} />
      <div className="mt-5 flex flex-wrap gap-2">
        {KINDS.map(([id, label]) => <button key={id} type="button" aria-pressed={kind === id} className={`chip h-11 ${kind === id ? "chip-active" : ""}`} onClick={() => { setKind(id); setMost(STEP); }}>{label}</button>)}
        <select className="input !h-11 !w-auto !py-0" aria-label="First named in" value={book} onChange={(e) => { setBook(Number(e.target.value)); setMost(STEP); }}>
          <option value={-1}>In any book</option>
          {canon.map((b) => <option key={b.id} value={b.order - 1}>First in {b.name}</option>)}
        </select>
      </div>
      <p role="status" className="mt-6 text-lg text-white/80">{all ? `${found.length.toLocaleString("en")} ${found.length === 1 ? "person" : "people"}` : failed ? "This needs a connection. Try again in a moment." : "Lighting the windows"}</p>
      <ul className="people-wall mt-5">
        {found.slice(0, most).map((k) => (
          <li key={k[0]}>
            <Link href={`/people/${k[0]}`} className="person">
              <Arch name={k[0] === "jesus" ? "jesus" : `who/${k[0]}`} />
              <Name n={k[1]} />
              <span>{k[2] || `${k[4]} ${k[4] === 1 ? "verse" : "verses"}`}</span>
            </Link>
          </li>
        ))}
      </ul>
      {found.length > most && <button type="button" className="btn btn-primary mt-8" onClick={() => setMost(most + STEP * 2)}>Show more</button>}
    </div>
  );
}
