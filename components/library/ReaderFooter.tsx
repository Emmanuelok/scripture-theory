import type { ReactNode } from "react";
import { ArrowIcon } from "@/components/library/icons";

/**
 * The bar pinned to the bottom of a reading dialog (a hymn, a children's story):
 * previous / next on the left, actions on the right. On a phone the actions
 * collapse to icons so the bar stays one row and the words keep the screen.
 */
export default function ReaderFooter({
  noun,
  position,
  onPrev,
  onNext,
  actions,
  compactActions,
}: {
  /** "hymn", "story" — used in the previous / next labels. */
  noun: string;
  position: string;
  onPrev?: () => void;
  onNext?: () => void;
  actions: ReactNode;
  /** Icon-sized versions of the same actions, shown below `sm`. */
  compactActions: ReactNode;
}) {
  const turn =
    "grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink-200 text-ink-700 transition-colors hover:border-ink-900 disabled:opacity-35";
  return (
    <footer className="sticky bottom-0 flex items-center gap-2 border-t border-ink-200 bg-card/95 px-4 py-3 backdrop-blur md:px-7">
      <button
        type="button"
        onClick={onPrev}
        disabled={!onPrev}
        aria-label={`Previous ${noun}`}
        className={turn}
      >
        <ArrowIcon size={16} className="rotate-180" />
      </button>
      <span className="tabular min-w-[3.5rem] text-center text-xs text-ink-500">{position}</span>
      <button
        type="button"
        onClick={onNext}
        disabled={!onNext}
        aria-label={`Next ${noun}`}
        className={turn}
      >
        <ArrowIcon size={16} />
      </button>
      <div className="ml-auto flex items-center gap-1 sm:hidden">{compactActions}</div>
      <div className="ml-auto hidden flex-wrap items-center gap-2 sm:flex">{actions}</div>
    </footer>
  );
}
