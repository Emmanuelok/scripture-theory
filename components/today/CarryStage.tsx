"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CareNote from "@/components/CareNote";
import { useSpeaker } from "@/components/bedside/speak";
import { Icon } from "@/components/bible/icons";
import Stage from "@/components/ui/Stage";
import type { CarryPath } from "@/data/carry";
import { getBook } from "@/data/bible/canon";
import { DEFAULT_TRANSLATION, translations, type TranslationId } from "@/data/bible/translations";
import { chosenTranslation } from "@/lib/bible-reading";
import { richChapter } from "@/lib/bible-study";
import { formatReference } from "@/lib/reference";
import { piecesOf, type Piece } from "@/lib/walk";
import { glass } from "@/lib/windows";
import { Big, Read } from "./WalkStage";

const all = Object.keys(translations) as TranslationId[];
type Screen = { kind: "open" } | { kind: "read"; n: number } | { kind: "verse"; n: number } | { kind: "pray" } | { kind: "go" };

/** One path: a word about it, a passage in the reader's own Bible, a few verses, a prayer to say, and one thing to do. */
export default function CarryStage({ path, onClose }: { path: CarryPath; onClose: () => void }) {
  const [id, setId] = useState<TranslationId>(DEFAULT_TRANSLATION);
  const [pieces, setPieces] = useState<Piece[] | null>(null);
  const [i, setI] = useState(0);
  const [aloud, setAloud] = useState(false);
  const [line, setLine] = useState(-1);
  const { book, chapter, from, to } = path.passage;
  const name = formatReference(getBook(book)?.name ?? book, { chapter, verse: from }, { chapter, verse: to });

  useEffect(() => {
    const ctl = new AbortController();
    const bible = chosenTranslation(all);
    setId(bible);
    void richChapter(bible, book, chapter, ctl.signal).then((r) => { if (!ctl.signal.aborted) setPieces(r ? piecesOf(book, chapter, r.blocks, from, to) : []); });
    return () => ctl.abort();
  }, [book, chapter, from, to]);

  const t = translations[id];
  const screens = useMemo<Screen[]>(() => [
    { kind: "open" },
    ...(pieces ?? [null]).map((_, n) => ({ kind: "read" as const, n })),
    ...path.verses.map((_, n) => ({ kind: "verse" as const, n })),
    { kind: "pray" }, { kind: "go" },
  ], [pieces, path.verses]);
  const at = screens[Math.min(i, screens.length - 1)];
  const last = i >= screens.length - 1;
  const go = useCallback((n: number) => { setLine(-1); setI(Math.max(0, Math.min(n, screens.length - 1))); }, [screens.length]);

  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { body.current?.scrollTo({ top: 0 }); }, [i]);
  const scripture = useSpeaker(t.iso, 0.9), voice = useSpeaker("en", 0.9);
  const can = scripture.can && voice.can;
  const { say: sayScripture, hush } = scripture, { say } = voice;
  useEffect(() => {
    if (!aloud || !can || (at.kind === "read" && !pieces)) return;
    const queue = at.kind === "open" ? [path.opening] : at.kind === "verse" ? [path.verses[at.n].text] : at.kind === "pray" ? [path.prayer.text] : at.kind === "go" ? [path.act] : pieces?.[at.n]?.lines.map((l) => l.t) ?? [];
    let live = true, wait = 0;
    const next = (n: number) => {
      if (!live) return;
      if (n >= queue.length) { setLine(-1); if (at.kind !== "go") wait = window.setTimeout(() => live && go(i + 1), at.kind === "pray" ? 12000 : 1500); return; }
      setLine(n);
      (at.kind === "read" ? sayScripture : say)(queue[n], () => { wait = window.setTimeout(() => next(n + 1), 250); });
    };
    wait = window.setTimeout(() => next(0), 400);
    return () => { live = false; window.clearTimeout(wait); hush(); };
    // a new screen, or its words arriving, is what starts the voice again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aloud, can, i, pieces]);
  useEffect(() => { if (line >= 0) body.current?.querySelector("[data-now]")?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [line]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("a, button, select, summary, input")) return;
      if (["ArrowRight", " ", "Enter"].includes(e.key)) { e.preventDefault(); go(i + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, i]);

  const lit = (i + 1) / screens.length;
  return (
    <Stage label={path.label} onClose={onClose} className="walk">
      <header className="walk-top">
        <button type="button" className="stage-btn" onClick={onClose}><Icon id="close" size={20} /><span className="sr-only">Leave</span></button>
        <p className="min-w-0 flex-1 truncate font-display text-lg text-white">{at.kind === "read" ? name : path.label}</p>
        {can && <button type="button" className="stage-btn px-4" aria-pressed={aloud} onClick={() => setAloud((x) => !x)}><Icon id={aloud ? "stop" : "play"} size={18} /> {aloud ? "Stop the voice" : "Read it to me"}</button>}
      </header>
      <div className="walk-body" data-reading={at.kind === "read" || undefined}>
        <div className="walk-glass" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={glass(path.glass)} alt="" width={600} height={800} data-dark />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={glass(path.glass)} alt="" width={600} height={800} data-lit style={{ clipPath: `inset(${(1 - lit) * 100}% 0 0 0)` }} />
        </div>
        <div className="walk-words" ref={body} key={i} tabIndex={0} aria-live="polite">
          {at.kind === "open" && <div><p className="walk-name">{path.label}</p><p className="walk-small mt-5 text-xl">{path.opening}</p></div>}
          {at.kind === "read" && (pieces === null
            ? <p className="walk-small">Opening {name}</p>
            : <Read piece={pieces[at.n]} first={at.n === 0} name={name} w={{ lang: t.iso, dir: t.dir, bible: `${name}, ${t.nameEn}` }} now={line} />)}
          {at.kind === "verse" && <Big text={path.verses[at.n].text} under={path.verses[at.n].ref} />}
          {at.kind === "pray" && <div><p className="walk-small">Say it to God</p><p className="walk-big mt-3">{path.prayer.text}</p><p className="walk-small mt-5">{path.prayer.ref}. Then go on in your own words.</p></div>}
          {at.kind === "go" && (
            <div>
              <p className="walk-big font-display">{path.act}</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href={path.next.href} className="btn btn-primary btn-lg">{path.next.label}</Link>
                <Link href={`/resources/topical-index#${path.topic}`} className="btn btn-night btn-lg">More Scripture for this</Link>
              </div>
              {path.heavy && <CareNote className="mx-auto mt-8 max-w-xl text-start" />}
            </div>
          )}
        </div>
      </div>
      <footer className="walk-foot">
        <button type="button" className="walk-back" disabled={i === 0} onClick={() => go(i - 1)}><Icon id="arrow-left" size={22} /><span className="sr-only">Back</span></button>
        <p className="self-center text-center text-[15px] text-white/75">{i === 0 ? "What you choose here isn’t saved." : `${i + 1} of ${screens.length}`}</p>
        <button type="button" className="walk-next" onClick={() => (last ? onClose() : go(i + 1))}>{last ? "Go in peace" : at.kind === "pray" ? "Amen" : at.kind === "open" ? "Begin" : "Go on"} <Icon id="arrow-right" size={20} /></button>
      </footer>
    </Stage>
  );
}
