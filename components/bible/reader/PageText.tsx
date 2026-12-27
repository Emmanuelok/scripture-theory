"use client";

import Link from "next/link";
import { Fragment, memo, useState } from "react";
import { highlightBg, type HighlightColor } from "@/components/bible/highlights";
import { Icon } from "@/components/bible/icons";
import { Glyph } from "@/components/ui/Glyph";
import { places, type Line, type Part, type Piece } from "@/lib/page-text";
import { referenceHref } from "@/lib/reference";
import type { Tap, WordEntry } from "@/lib/server/bible/words";

/* ──────────────────────────────────────────────────────────────────
   The chapter itself: paragraphs, lines of poetry, headings, notes.
   Everything a hand can do to a verse works on every part of it,
   wherever its words fall.
────────────────────────────────────────────────────────────────── */

export type WordData = {
  lang: "he" | "grc";
  verses: Record<number, Tap[]>;
  words: Record<string, Pick<WordEntry, "word" | "sound" | "meaning" | "count">>;
};

export type PageTextProps = {
  lines: Line[];
  /** number to print for a verse ("5", "5–7") */
  labels: Record<number, string>;
  colors: Record<number, HighlightColor>;
  bookmarked: ReadonlySet<number>;
  noted: ReadonlySet<number>;
  selection: number[];
  flash: number | null;
  /** the verse being read aloud */
  speaking?: number | null;
  roving: number;
  showHeadings: boolean;
  showNumbers: boolean;
  showNotes: boolean;
  red: boolean;
  /** verse → who speaks, when that is to be shown */
  voices?: Record<number, string[]>;
  words?: WordData | null;
  activeWord?: string | null;
  onWord?: (strongs: string, verse: number, text: string) => void;
  onVerse: (v: number) => void;
  onVerseKey: (e: React.KeyboardEvent<HTMLButtonElement>, v: number) => void;
  onVerseFocus: (v: number) => void;
};

function PageTextView(props: PageTextProps) {
  const { lines, showHeadings, showNotes, voices, words } = props;
  const [openNote, setOpenNote] = useState<string | null>(null);
  let spoke = "";

  const note = (p: Extract<Piece, { kind: "note" }>) =>
    showNotes ? (
      <span key={`n${p.letter}`} className="page-note-wrap">
        <button
          type="button"
          className="page-note"
          aria-expanded={openNote === p.letter}
          aria-label={`Note ${p.letter}`}
          onClick={(e) => {
            e.stopPropagation();
            setOpenNote((n) => (n === p.letter ? null : p.letter));
          }}
        >
          {p.letter}
        </button>
        {openNote === p.letter && <span className="page-note-open">{p.text}</span>}
      </span>
    ) : null;

  const piece = (p: Piece, i: number, verse: number, taps: Tap[] | undefined) => {
    if (p.kind === "note") return note(p);
    const body =
      words && taps && p.at >= 0 ? (
        <Words key={i} piece={p} taps={taps} data={words} verse={verse} active={props.activeWord ?? null} onWord={props.onWord} />
      ) : (
        p.text
      );
    return p.kind === "jesus" && props.red ? (
      <span key={i} className="page-jesus">
        {body}
      </span>
    ) : (
      <Fragment key={i}>{body}</Fragment>
    );
  };

  const drawPart = (part: Part, i: number, row: boolean) => {
    const v = part.verse;
    const color = props.colors[v];
    const chosen = props.selection.includes(v);
    const said = voices && part.first ? (voices[v] ?? []).join(" and ") : "";
    const voice = said && said !== spoke ? said : "";
    if (voices && part.first) spoke = said;
    return (
      <Fragment key={`${v}-${i}`}>
        {voice && <span className="page-voice">{voice}</span>}
        <span
          id={part.first ? `v${v}` : undefined}
          data-verse={v}
          data-selected={chosen || undefined}
          data-speaking={props.speaking === v || undefined}
          className={[
            "page-verse group/verse",
            color ? highlightBg(color) : "",
            chosen ? "is-chosen" : "",
            color ? "is-marked" : "",
            props.flash === v ? "is-flash" : "",
            row ? "block" : "",
          ].join(" ")}
          onClick={() => props.onVerse(v)}
        >
          {part.first && (
            <sup className={props.showNumbers ? "page-num" : "sr-only focus-within:not-sr-only"}>
              <button
                type="button"
                tabIndex={props.roving === v ? 0 : -1}
                aria-pressed={chosen}
                aria-label={`Verse ${v}${chosen ? ", selected" : ""}`}
                onFocus={() => props.onVerseFocus(v)}
                onKeyDown={(e) => props.onVerseKey(e, v)}
              >
                {props.labels[v] ?? v}
              </button>
            </sup>
          )}
          {part.pieces.map((p, k) => piece(p, k, v, words?.verses[v]))}
          {part.last && props.bookmarked.has(v) && (
            <span className="page-mark" title="Bookmarked">
              <Glyph id="bookmark" size={13} strokeWidth={2} fill="currentColor" className="inline" />
              <span className="sr-only">bookmarked</span>
            </span>
          )}
          {part.last && props.noted.has(v) && (
            <span className="page-mark" title="Has a note">
              <Icon id="note" size={13} className="inline" />
              <span className="sr-only">has a note</span>
            </span>
          )}
        </span>
      </Fragment>
    );
  };

  return (
    <>
      {lines.map((line, i) => {
        switch (line.kind) {
          case "heading":
            if (!showHeadings) return null;
            return line.level === 2 ? (
              <h2 key={i} className="page-head">
                {line.text}
              </h2>
            ) : (
              <h3 key={i} className="page-head page-head-2">
                {line.text}
              </h3>
            );
          case "passages":
            if (!showHeadings) return null;
            return (
              <p key={i} className="page-refs">
                {line.refs.map((r, k) => {
                  const href = referenceHref(r);
                  return (
                    <Fragment key={k}>
                      {k > 0 && "; "}
                      {href ? <Link href={href}>{r}</Link> : r}
                    </Fragment>
                  );
                })}
              </p>
            );
          case "title":
            return (
              <p key={i} className="page-title">
                {line.pieces.map((p, k) => piece(p, k, 0, words?.verses[0]))}
              </p>
            );
          case "speaker":
            return (
              <p key={i} className="page-speaker">
                {line.text}
              </p>
            );
          case "gap":
            return <div key={i} aria-hidden className="page-gap" />;
          case "verse":
            return (
              <p key={i} className={`page-${line.style}`}>
                {line.parts.map((p, k) => drawPart(p, k, line.style === "row"))}
              </p>
            );
        }
      })}
    </>
  );
}

const PageText = memo(PageTextView);
export default PageText;

/** The words of a piece, each with the Greek or Hebrew it stands for written over it. */
function Words({
  piece,
  taps,
  data,
  verse,
  active,
  onWord,
}: {
  piece: { text: string; at: number; open: boolean };
  taps: Tap[];
  data: WordData;
  verse: number;
  active: string | null;
  onWord?: (strongs: string, verse: number, text: string) => void;
}) {
  const at = places(piece);
  const out: React.ReactNode[] = [];
  let i = 0;
  let plain = "";
  const flush = () => {
    if (plain) out.push(plain);
    plain = "";
  };
  while (i < piece.text.length) {
    const tap = at[i] < 0 ? undefined : taps.find((t) => t.at <= at[i] && at[i] < t.at + t.length);
    if (!tap) {
      plain += piece.text[i++];
      continue;
    }
    let j = i;
    while (j < piece.text.length && (at[j] < 0 || at[j] < tap.at + tap.length)) j++;
    const text = piece.text.slice(i, j).trimEnd();
    flush();
    const entry = data.words[tap.strongs];
    out.push(
      <button
        key={`${i}`}
        type="button"
        className="page-word"
        data-on={active === tap.strongs || undefined}
        aria-label={`${text}: ${entry ? `${entry.sound}, ${entry.meaning}` : tap.strongs}`}
        onClick={(e) => {
          e.stopPropagation();
          onWord?.(tap.strongs, verse, text);
        }}
      >
        <span>{text}</span>
        <span className="page-word-o" lang={data.lang}>
          {entry?.word ?? " "}
        </span>
      </button>,
    );
    i += text.length;
  }
  flush();
  return <>{out}</>;
}
