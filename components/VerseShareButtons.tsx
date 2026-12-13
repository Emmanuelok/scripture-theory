"use client";

import { useState, useSyncExternalStore } from "react";
import VerseCardModal from "@/components/VerseCardModal";
import SaveButton from "@/components/ui/SaveButton";
import { Icon } from "@/components/bible/icons";
import { toast } from "@/lib/shell";

const noopSubscribe = () => () => {};

/**
 * The action row on the verse permalink page: copy, share, make an
 * image card, keep it for later. VerseCardModal does the heavy lifting
 * for the image (download / copy image / native share-with-files).
 */
export default function VerseShareButtons({
  bookId,
  bookName,
  chapter,
  verse,
  verseText,
  translation,
  translationAbbrev,
}: {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  translation: string;
  translationAbbrev: string;
}) {
  const [open, setOpen] = useState(false);
  // Only offer the system share sheet where there is one. Read as an external
  // store so the server and the first client render agree.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  const ref = `${bookName} ${chapter}:${verse}`;
  const path = `/verse/${bookId}/${chapter}/${verse}`;
  const text = `"${verseText}" — ${ref} (${translationAbbrev})`;
  const url = () => `${window.location.origin}${path}`;

  async function write(value: string, done: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast(done);
    } catch {
      toast("Couldn't copy — select the verse and copy it by hand.");
    }
  }

  async function share() {
    try {
      await navigator.share({ title: ref, text, url: url() });
    } catch (e) {
      // Closing the share sheet is not an error worth reporting.
      if ((e as Error)?.name !== "AbortError") write(`${text}\n${url()}`, "Verse and link copied");
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Share ${ref}`}>
        <button type="button" onClick={() => write(text, "Verse copied")} className="btn btn-primary min-h-[2.75rem]">
          <Icon id="copy" size={16} />
          Copy verse
        </button>
        {canShare && (
          <button type="button" onClick={share} className="btn btn-outline min-h-[2.75rem]">
            <Icon id="share" size={16} />
            Share
          </button>
        )}
        <button type="button" onClick={() => setOpen(true)} className="btn btn-outline min-h-[2.75rem]">
          <Icon id="image" size={16} />
          Make a card
        </button>
        <button
          type="button"
          onClick={() => write(`${text}\n${url()}`, "Verse and link copied")}
          className="btn btn-ghost min-h-[2.75rem]"
        >
          <Icon id="link" size={16} />
          Copy with link
        </button>
        <SaveButton href={path} title={ref} section="Bible" variant="pill" className="min-h-[2.75rem] !px-5 !text-sm" />
      </div>

      {open && (
        <VerseCardModal
          bookId={bookId}
          bookName={bookName}
          chapter={chapter}
          verse={verse}
          verseText={verseText}
          translation={translation}
          translationAbbrev={translationAbbrev}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
