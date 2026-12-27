import Link from "next/link";
import type { WordCard } from "@/lib/server/bible/words";

/** One old word as a pane of coloured glass, its letters as large as the pane allows. */
export default function WordTile({ w, tone, count = false }: { w: WordCard; tone: number; count?: boolean }) {
  const letters = w.word.normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").length;
  return (
    <Link href={`/word/${w.strongs}`} className="word-tile" data-tone={tone % 9}>
      <span className="word-old" lang={w.lang} dir={w.dir} data-size={letters > 9 ? 3 : letters > 6 ? 2 : letters > 4 ? 1 : 0}>{w.word}</span>
      <span className="word-says">{w.says}</span>
      <span className="word-sound">{w.sound}{count ? `, ${w.count.toLocaleString("en")} times` : ""}</span>
    </Link>
  );
}
