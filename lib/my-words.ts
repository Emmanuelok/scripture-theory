import { loadMarks } from "@/components/bible/reader/store";
import { getBook } from "@/data/bible/canon";
import { normalizeText } from "@/lib/bible-search";
import type { Profile } from "@/lib/profile";

/* What the reader has written here, searched on the device and nowhere else. */

export type MyWord = { kind: string; title: string; text: string; href: string; at?: string };
const join = (...l: (string | undefined)[]) => l.filter((x) => x?.trim()).join(" ");

export function myWords(p: Profile): MyWord[] {
  const out: MyWord[] = [], add = (kind: string, href: string, title: string | undefined, text: string, at?: string) => { if (text.trim()) out.push({ kind, href, title: title?.trim() || kind, text, at }); };
  for (const [key, text] of Object.entries(loadMarks().notes)) {
    // "BSB:john:3:16"
    const [, book, c, v] = key.split(":"), name = getBook(book)?.name;
    if (name) add("Bible note", `/bible/${book}/${c}#v${v}`, `${name} ${c}:${v}`, text);
  }
  for (const e of p.secretPlace?.entries ?? []) add("Journal", "/secret-place", e.title, join(e.body, e.scriptureRef), e.date);
  for (const e of p.secretPlace?.prayers ?? []) add("Prayer", "/secret-place", e.title, join(e.title, e.body, e.answerNote), e.date);
  for (const e of p.secretPlace?.gratitudes ?? []) add("Thanks", "/secret-place", undefined, e.text, e.date);
  for (const e of p.sermons ?? []) add("Sermon note", "/sermons", e.title ?? e.passage, join(e.title, e.passage, e.bigIdea, e.outline, e.questions, e.application, e.prayer, e.preacher), e.date);
  for (const e of p.listening ?? []) add("Listening", "/listen", e.question, join(e.question, e.heard, e.tested, e.scriptureRef), e.date);
  for (const e of p.examens ?? []) add("Evening prayer", "/examen", undefined, join(e.gratitude, e.encounter, e.conviction, e.longing), e.date);
  for (const e of p.fasts ?? []) add("Fast", "/fast", e.label, join(e.focus, e.notes), e.startedAt);
  for (const e of p.prayingFor ?? []) add("Praying for", "/me", e.name, join(e.name, e.note));
  return out;
}
/** Every word typed must stand in what was written; the newest come first. */
export function findMine(all: MyWord[], q: string): MyWord[] {
  const words = normalizeText(q).split(" ").filter(Boolean); if (!words.length) return [];
  return all.filter((w) => { const hay = ` ${normalizeText(`${w.title} ${w.text}`)} `; return words.every((x) => hay.includes(` ${x}`)); }).sort((a, b) => (b.at ?? "").localeCompare(a.at ?? ""));
}
