import "server-only";

import { crossRefsFor } from "@/data/bible/cross-refs";
import { getBook } from "@/data/bible/canon";
import { formatReference, referenceHref } from "@/lib/reference";
import { isBundled, type TranslationId } from "@/data/bible/translations";
import { chapterRows } from "@/lib/bible-text";
import { atPlace, bookFile, readData } from "./store";
import { parsePassages } from "./passage";

/* ──────────────────────────────────────────────────────────────────
   Cross-references: the ones picked by hand first, then the whole open
   set of OpenBible.info, most agreed on first.
────────────────────────────────────────────────────────────────── */

export const XREFS_CREDIT = { text: "Cross-references from OpenBible.info, CC BY.", link: "https://www.openbible.info/labs/cross-references/" };

export type CrossRef = {
  reference: string;
  href: string;
  book: string;
  from: { chapter: number; verse: number };
  to: { chapter: number; verse: number };
  /** chosen by hand for this site */
  picked?: true;
  /** how many readers of OpenBible.info agreed, less those who did not */
  votes?: number;
  /** the words of the first verse, when asked for */
  text?: string;
};

function pickedFor(book: string, chapter: number, verse: number): CrossRef[] {
  return crossRefsFor(book, chapter, verse).flatMap((ref): CrossRef[] => {
    const [s] = parsePassages(ref).spans;
    return s ? [{ reference: ref, href: referenceHref(ref) ?? `/verse/${s.book}/${s.from.chapter}/${s.from.verse}`, book: s.book, from: s.from, to: s.to, picked: true }] : [];
  });
}

const same = (a: CrossRef, b: CrossRef) => a.book === b.book && a.from.chapter === b.from.chapter && a.from.verse === b.from.verse;

/** Every cross-reference of one verse. */
export async function crossReferences(book: string, chapter: number, verse: number): Promise<CrossRef[]> {
  const rows = (await readData<Record<string, number[]>[]>(`study/xrefs/${book}`))[chapter - 1]?.[verse] ?? [];
  const out = pickedFor(book, chapter, verse);
  const own = out.length;
  for (let i = 0; i < rows.length; i += 3) {
    const from = atPlace(rows[i]), to = atPlace(rows[i] + rows[i + 1]);
    const name = getBook(from.book)!.name;
    const ref: CrossRef = {
      // a handful run on into the next book; those are named by where they begin
      reference: formatReference(name, from, to.book === from.book ? to : from),
      href: `/verse/${from.book}/${from.chapter}/${from.verse}`,
      book: from.book,
      from: { chapter: from.chapter, verse: from.verse },
      to: to.book === from.book ? { chapter: to.chapter, verse: to.verse } : { chapter: from.chapter, verse: from.verse },
      votes: rows[i + 2],
    };
    const hand = out.slice(0, own).find((r) => same(r, ref));
    if (hand) hand.votes ??= ref.votes;
    else out.push(ref);
  }
  return out;
}

/** How many each verse of a chapter has, for a mark in the margin. */
export async function crossReferenceCounts(book: string, chapter: number): Promise<Record<number, number>> {
  const rows = (await readData<Record<string, number[]>[]>(`study/xrefs/${book}`))[chapter - 1] ?? {};
  const out: Record<number, number> = {};
  for (const [v, l] of Object.entries(rows)) out[Number(v)] = l.length / 3;
  return out;
}

/** The first verse of each, in the reader's Bible, so a list can be read without opening it. */
export async function withText(refs: CrossRef[], version: TranslationId): Promise<CrossRef[]> {
  if (!isBundled(version)) return refs;
  const out: CrossRef[] = [];
  for (const r of refs) {
    const file = await bookFile(version, r.book);
    const t = chapterRows(file, r.from.chapter).find((x) => x.v <= r.from.verse && (x.to ?? x.v) >= r.from.verse)?.t;
    out.push(t ? { ...r, text: t } : r);
  }
  return out;
}
