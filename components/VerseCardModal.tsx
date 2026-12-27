"use client";

import { useEffect, useRef } from "react";
import VerseCardStudio from "@/components/VerseCardStudio";
import { versePictures } from "@/lib/pictures";

/** The card maker, opened over the reader. A native dialog, so focus stays in it and Escape closes it. */
export default function VerseCardModal({
  bookId,
  bookName,
  chapter,
  verse,
  verseText,
  translation,
  onClose,
}: {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  verseText: string;
  translation: string;
  translationAbbrev: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const label = `${bookName === "Psalms" ? "Psalm" : bookName} ${chapter}:${verse}`;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-label={`Make a picture of ${label}`}
      className="card-dialog"
    >
      <div className="flex items-center justify-between gap-4 bg-[rgb(28_23_20)] px-5 py-4 text-white md:px-7">
        <h2 className="font-display text-2xl leading-tight md:text-3xl">{label}, as a picture</h2>
        <button type="button" onClick={() => ref.current?.close()} className="btn btn-night btn-sm">
          Close
        </button>
      </div>
      <div className="p-4 md:p-7">
        <VerseCardStudio
          quick
          book={bookId}
          chapter={chapter}
          verse={verse}
          translation={translation}
          words={verseText}
          refLabel={label}
          windows={versePictures(`${bookName} ${chapter}`, verseText)}
        />
      </div>
    </dialog>
  );
}
