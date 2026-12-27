"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/bible/icons";
import Stage from "@/components/ui/Stage";
import { DEFAULT_TRANSLATION, isBundled, translations, type TranslationId } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";
import { versePictures } from "@/lib/pictures";
import { useSaved } from "@/lib/saved";
import { glass } from "@/lib/windows";

type Verse = { book: string; bookName: string; chapter: number; verse: number; text: string; translation: TranslationId };
const all = Object.keys(translations) as TranslationId[];

/** One well-loved verse, the whole screen given to it, in the reader's own Bible where the site holds it. */
export default function EncourageStage({ onClose }: { onClose: () => void }) {
  const [verse, setVerse] = useState<Verse | null>(null);
  const [failed, setFailed] = useState(false);
  const { isSaved, save, remove } = useSaved();

  const pull = useCallback(async () => {
    const mine = chosenTranslation(all);
    try {
      const res = await fetch(`/api/random-verse?version=${isBundled(mine) ? mine : DEFAULT_TRANSLATION}`, { cache: "no-store" });
      const data = (await res.json()) as Verse & { ok: boolean };
      if (!data.ok) throw new Error();
      setVerse(data);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => { void pull(); }, [pull]);

  const ref = verse ? `${verse.bookName} ${verse.chapter}:${verse.verse}` : "";
  const href = verse ? `/verse/${verse.book}/${verse.chapter}/${verse.verse}` : "";
  const t = translations[verse?.translation ?? DEFAULT_TRANSLATION];
  const kept = isSaved(href);
  return (
    <Stage label="Encourage me" onClose={onClose} className="walk">
      <header className="walk-top">
        <button type="button" className="stage-btn" onClick={onClose}><Icon id="close" size={20} /><span className="sr-only">Leave</span></button>
        <p className="flex-1 font-display text-lg text-white">For you, now</p>
      </header>
      <div className="walk-body">
        {verse && (
          <div className="walk-glass" key={href} aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={glass(versePictures(`${verse.bookName} ${verse.chapter}`, verse.text)[0])} alt="" width={600} height={800} />
          </div>
        )}
        <div className="walk-words" key={`w${href}`} tabIndex={0} aria-live="polite">
          {verse && <><p className="walk-big" lang={t.iso} dir={t.dir}>{verse.text}</p><p className="walk-small mt-5">{ref}, {t.nameEn}</p></>}
          {failed && <p className="walk-small">{verse ? "Another verse needs a connection. This one stays with you." : "This needs a connection just now."}</p>}
          {verse && (
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn btn-night" aria-pressed={kept} onClick={() => (kept ? remove(href) : save({ id: href, href, title: ref, section: "Bible" }))}>{kept ? "Kept" : "Keep it"}</button>
              <Link href={href} className="btn btn-night">Open the verse</Link>
            </div>
          )}
        </div>
      </div>
      <footer className="walk-foot">
        <span className="w-12" aria-hidden />
        <span />
        <button type="button" className="walk-next" onClick={() => void pull()}>Another <Icon id="arrow-right" size={20} /></button>
      </footer>
    </Stage>
  );
}
