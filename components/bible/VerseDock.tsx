"use client";

import Link from "next/link";
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type ReaderIconId } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";

/* ──────────────────────────────────────────────────────────────────
   VerseDock — what you can do with the verses you tapped.

   Docked to the bottom of the screen (above the tab bar on phones), so
   the actions sit under the thumb and the chapter stays readable behind
   it. Highlight colours first, then one row of big labelled buttons;
   everything less common lives behind "More".
────────────────────────────────────────────────────────────────── */

export type DockSwatch = { id: string; label: string; swatch: string };

export type DockLink = { label: string; href: string; external?: boolean; title?: string };

type Props = {
  /** "John 3:16" or "John 3:16–18". */
  reference: string;
  /** Number of verses selected. */
  count: number;
  translationAbbrev: string;

  swatches: DockSwatch[];
  activeSwatch: string;
  anyHighlighted: boolean;
  onHighlight: (id: string) => void;
  onClearHighlight: () => void;

  bookmarked: boolean;
  onBookmark: () => void;

  /** Present when exactly one verse is selected. */
  note?: { text: string; onSave: (text: string) => void };

  onCopy: () => void;
  onShare: () => void;
  onListen: () => void;
  /** Single verse only. */
  onShareImage?: () => void;

  /** Secondary destinations (verse page, memorise, pray…). */
  links: DockLink[];
  crossRefs: DockLink[];
  studyLinks: DockLink[];

  onClear: () => void;
};

const VerseDock = forwardRef<HTMLDivElement, Props>(function VerseDock(
  {
    reference,
    count,
    translationAbbrev,
    swatches,
    activeSwatch,
    anyHighlighted,
    onHighlight,
    onClearHighlight,
    bookmarked,
    onBookmark,
    note,
    onCopy,
    onShare,
    onListen,
    onShareImage,
    links,
    crossRefs,
    studyLinks,
    onClear,
  },
  ref,
) {
  const [panel, setPanel] = useState<"none" | "note" | "more">("none");
  const [draft, setDraft] = useState(note?.text ?? "");
  const noteRef = useRef<HTMLTextAreaElement>(null);

  // A different verse: start from its own note, panels closed.
  useEffect(() => {
    setPanel("none");
    setDraft(note?.text ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  useEffect(() => {
    if (panel === "note") noteRef.current?.focus({ preventScroll: true });
  }, [panel]);

  const hasMore = links.length + crossRefs.length + studyLinks.length > 0 || Boolean(onShareImage);

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-40">
      <div ref={ref} data-no-swipe className="pointer-events-auto mx-auto max-w-2xl px-2 pb-2 sm:px-4 sm:pb-4">
        <div
          role="region"
          aria-label={`Actions for ${reference}`}
          className="animate-sheet-up overflow-hidden rounded-[1.6rem] border border-ink-200 bg-card shadow-sheet ring-1 ring-flame-500/20"
        >
          {/* What is selected */}
          <div className="flex items-center gap-2 pl-4 pr-2 pt-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-flame-600 text-[rgb(var(--on-flame))]">
              <Icon id="check" size={14} strokeWidth={2.4} />
            </span>
            <div className="min-w-0 flex-1" aria-live="polite">
              <div className="truncate font-serif text-[1.05rem] leading-tight text-ink-900">{reference}</div>
              <div className="truncate text-[11px] text-ink-500">
                {count === 1 ? "1 verse" : `${count} verses`} · {translationAbbrev} · tap another verse to
                add it
              </div>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
            >
              Done
              <Icon id="close" size={15} />
            </button>
          </div>

          {/* Highlight */}
          <div className="flex items-center gap-1 px-3 pt-1.5">
            <span className="sr-only">Highlight colour</span>
            <div className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto scrollbar-none">
              {swatches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onHighlight(c.id)}
                  title={`Highlight ${c.label.toLowerCase()}`}
                  aria-label={`Highlight ${c.label.toLowerCase()}`}
                  className="group grid h-11 w-11 shrink-0 place-items-center rounded-full"
                >
                  <span
                    className={[
                      "block h-7 w-7 rounded-full transition-transform duration-150 group-hover:scale-110 group-active:scale-95",
                      c.swatch,
                      activeSwatch === c.id
                        ? "ring-2 ring-ink-900 ring-offset-2 ring-offset-card"
                        : "ring-1 ring-black/10",
                    ].join(" ")}
                  />
                </button>
              ))}
            </div>
            {anyHighlighted && (
              <button
                type="button"
                onClick={onClearHighlight}
                className="inline-flex h-11 shrink-0 items-center rounded-full px-3 text-xs font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-900"
              >
                Remove
              </button>
            )}
          </div>

          {/* Primary actions */}
          <div className={`grid gap-0.5 px-2 pb-2 pt-1 ${note ? "grid-cols-6" : "grid-cols-5"}`}>
            {note && (
              <DockButton
                icon="note"
                label={note.text ? "Edit note" : "Note"}
                active={panel === "note"}
                onClick={() => setPanel((p) => (p === "note" ? "none" : "note"))}
              />
            )}
            <DockButton
              label={bookmarked ? "Saved" : "Bookmark"}
              active={bookmarked}
              onClick={onBookmark}
              glyph={<Glyph id="bookmark" size={19} strokeWidth={1.8} fill={bookmarked ? "currentColor" : "none"} />}
            />
            <DockButton icon="copy" label="Copy" onClick={onCopy} />
            <DockButton icon="share" label="Share" onClick={onShare} />
            <DockButton icon="speaker" label="Listen" onClick={onListen} />
            <DockButton
              icon="more"
              label="More"
              active={panel === "more"}
              disabled={!hasMore}
              expanded={panel === "more"}
              onClick={() => setPanel((p) => (p === "more" ? "none" : "more"))}
            />
          </div>

          {/* Note editor */}
          {note && panel === "note" && (
            <div className="border-t border-ink-200 bg-card-subtle px-4 pb-4 pt-3">
              <label htmlFor="verse-note" className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-500">
                Your note on {reference}
              </label>
              <textarea
                id="verse-note"
                ref={noteRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    setPanel("none");
                  } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    note.onSave(draft);
                    setPanel("none");
                  }
                }}
                rows={3}
                placeholder="What is the Spirit saying to you here?"
                className="input mt-2 !rounded-xl !px-3 !py-2 text-[15px]"
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    note.onSave(draft);
                    setPanel("none");
                  }}
                  className="btn btn-primary btn-sm !h-10 !px-4 !text-sm"
                >
                  Save note
                </button>
                {note.text && (
                  <button
                    type="button"
                    onClick={() => {
                      note.onSave("");
                      setDraft("");
                      setPanel("none");
                    }}
                    className="btn btn-ghost btn-sm !h-10 !text-sm"
                  >
                    Delete
                  </button>
                )}
                <span className="ml-auto text-[11px] text-ink-500">Stays on this device</span>
              </div>
            </div>
          )}

          {/* Everything else */}
          {panel === "more" && (
            <div className="max-h-[42vh] space-y-3 overflow-y-auto overscroll-contain border-t border-ink-200 bg-card-subtle px-4 pb-4 pt-3">
              <div className="flex flex-wrap gap-1.5">
                {onShareImage && (
                  <button type="button" onClick={onShareImage} className="chip chip-flame h-9">
                    <Icon id="image" size={14} /> Share as image
                  </button>
                )}
                {links.map((l) => (
                  <Link key={l.label} href={l.href} title={l.title} className="chip h-9">
                    {l.label}
                  </Link>
                ))}
              </div>
              {crossRefs.length > 0 && (
                <DockGroup title="Cross-references · with OpenBible.info">
                  {crossRefs.map((r) =>
                    r.href ? (
                      <Link key={r.label} href={r.href} title={r.title} className="chip h-9">
                        {r.label}
                      </Link>
                    ) : (
                      <span key={r.label} className="chip h-9 text-ink-500">
                        {r.label}
                      </span>
                    ),
                  )}
                </DockGroup>
              )}
              {studyLinks.length > 0 && (
                <DockGroup title="Study tools · open in a new tab">
                  {studyLinks.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={l.title}
                      className="chip h-9"
                    >
                      {l.label} <span className="text-ink-400">↗</span>
                    </a>
                  ))}
                </DockGroup>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default VerseDock;

function DockButton({
  icon,
  glyph,
  label,
  onClick,
  active,
  disabled,
  expanded,
}: {
  icon?: ReaderIconId;
  glyph?: ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  expanded?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={expanded}
      aria-pressed={expanded === undefined ? active : undefined}
      className={[
        "flex min-h-[3.25rem] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl transition-colors",
        "active:scale-[0.96] disabled:opacity-40",
        active ? "bg-flame-50 text-flame-700" : "text-ink-700 hover:bg-ink-100 hover:text-ink-900",
      ].join(" ")}
    >
      {glyph ?? (icon ? <Icon id={icon} size={19} /> : null)}
      <span className="max-w-full truncate text-[10.5px] font-medium leading-none sm:text-[11px]">{label}</span>
    </button>
  );
}

function DockGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">{title}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
