"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/bible/icons";
import { Mic } from "@/components/tongues/TongueTable";
import Stage from "@/components/ui/Stage";
import type { Door } from "@/data/bedside";
import { translations, type BundledId } from "@/data/bible/translations";
import { richChapter } from "@/lib/bible-study";
import { begin, spokenLines, withoutLeadIn, type SpokenLine } from "@/lib/spoken-lines";
import { passageCode, passageName, type TablePassage } from "@/lib/table-passages";
import { glass } from "@/lib/windows";
import { canRecord, clock, dropVoice, keepVoice, usePlayer, useRecorder, useVoices } from "@/lib/voice-box";
import { useSpeaker } from "./speak";

/** What is said: a passage in a Bible, or a hymn. */
export type Saying = { id: string; title: string; name: string; glass: string; lang: string; dir: string; passage?: TablePassage; bible?: BundledId; lines?: SpokenLine[] };
export const passageSaying = (p: TablePassage, bible: BundledId): Saying => ({
  id: `${bible}:${passageCode(p)}`, title: p.title, name: passageName(p), glass: p.glass, lang: translations[bible].iso, dir: translations[bible].dir, passage: p, bible,
});

/**
 * One line, very large, and the whole screen is the button. It keeps the
 * screen awake, breathes its light slowly, and can only be left by holding
 * the corner, so a wandering hand never closes it.
 */
export default function BedsideStage({ saying, door, who, onClose, onNext }: { saying: Saying; door: Door; who: string; onClose: () => void; onNext: () => void }) {
  const [lines, setLines] = useState<SpokenLine[] | null>(saying.lines ?? null);
  const [failed, setFailed] = useState(0);
  const [at, setAt] = useState(0);
  const [half, setHalf] = useState(false); // the second half is still theirs to say
  const [together, setTogether] = useState(door === "memory");
  const [tools, setTools] = useState(true);
  const [reading, setReading] = useState(false);
  const speaker = useSpeaker(saying.lang);
  const player = usePlayer();

  useEffect(() => {
    if (saying.lines || !saying.passage || !saying.bible) return;
    const { passage: p, bible } = saying;
    const ctl = new AbortController();
    void richChapter(bible, p.book, p.chapter, ctl.signal).then((r) => {
      if (ctl.signal.aborted) return;
      const all = r && spokenLines(r.blocks, p.from, p.to);
      const l = all && p.prayer ? withoutLeadIn(all) : all;
      if (l?.length) setLines(l);
      else window.setTimeout(() => !ctl.signal.aborted && setFailed((n) => n + 1), 2500);
    });
    return () => ctl.abort();
  }, [saying, failed]);

  const over = lines !== null && at >= lines.length;
  const line = lines && !over ? lines[at] : null;
  const parts = useMemo(() => (line ? begin(line.t) : ["", ""]), [line]);
  const waiting = together && !reading && !half && parts[1] !== "";

  /* their voice: one take for the whole passage, with the moment each line began */
  const id = `bedside:${saying.id}`;
  const kept = useVoices(id)[id];
  const cues = useRef<number[]>([]);
  const began = useRef(0);
  const recorder = useRecorder((take) => void keepVoice({ id, who, label: `${saying.title}, ${saying.name}`, type: take.type, secs: take.secs, at: new Date().toISOString(), cues: cues.current, blob: take.blob }));
  const recording = recorder.state === "on";
  const { stop: stopRecording } = recorder;
  useEffect(() => { if (recording) { began.current = Date.now(); cues.current = [0]; } }, [recording]);

  const next = useCallback(() => {
    if (!lines) return;
    if (waiting) { setHalf(true); return; }
    setHalf(false);
    setAt((i) => {
      const to = Math.min(i + 1, lines.length);
      if (recording && to < lines.length) cues.current[to] = (Date.now() - began.current) / 1000;
      return to;
    });
    if (recording && at + 1 >= lines.length) stopRecording();
  }, [lines, waiting, recording, at, stopRecording]);
  const back = () => { setHalf(false); setAt((i) => Math.max(0, i - 1)); };

  /* the phone's voice carries on by itself, a breath between lines */
  const { say, hush } = speaker;
  useEffect(() => {
    if (!reading || !line) return;
    let t = 0;
    say(line.t, () => { t = window.setTimeout(() => setAt((i) => i + 1), 900); });
    return () => { window.clearTimeout(t); hush(); };
  }, [reading, line, say, hush]);
  useEffect(() => { if (over) setReading(false); }, [over]);

  const hear = () => {
    if (!kept || !lines) return;
    if (player.playing) { player.stop(); return; }
    setReading(false);
    setAt(0);
    setHalf(true);
    const c = kept.cues ?? [];
    player.play(id, kept.blob, () => setAt(lines.length), (s) => {
      if (c.length < 2) return;
      let i = 0;
      while (i + 1 < lines.length && c[i + 1] !== undefined && c[i + 1] <= s) i++;
      setAt(i);
    });
  };
  const hearing = player.playing === id;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.(".bed-tools, .bed-leave")) return;
      if ([" ", "Enter", "ArrowRight", "ArrowDown"].includes(e.key)) { e.preventDefault(); next(); }
      if (["ArrowLeft", "ArrowUp"].includes(e.key)) { e.preventDefault(); back(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next]);

  const long = line ? line.t.length : 0;
  const size = long > 80 ? "bed-line bed-s" : long > 44 ? "bed-line bed-m" : "bed-line";
  return (
    <Stage label={`${saying.title}, ${saying.name}`} onClose={onClose} className="bed">
      <div className="bed-glass" aria-hidden style={{ backgroundImage: `url(${glass(saying.glass)})` }} />
      <button type="button" className="bed-button" onClick={over ? () => { setAt(0); setHalf(false); } : next}>
        {over ? (
          <span className="bed-line bed-m">{saying.name}<span className="mt-6 block font-sans text-xl font-medium text-white/85">Touch to say it again</span></span>
        ) : line ? (
          <span key={at} lang={saying.lang} dir={saying.dir} className={size} aria-live="polite">
            {waiting ? <>{parts[0]}<span aria-hidden className="bed-rest"> …</span></> : line.t}
          </span>
        ) : (
          <span className="text-xl text-white/80">{failed > 1 ? "Waiting for a connection" : "Opening"}</span>
        )}
      </button>

      <div className="bed-foot">
        <HoldToLeave onLeave={onClose} />
        {recording ? (
          <button type="button" className="stage-btn bg-white px-4 text-[#1c1714]" onClick={() => recorder.stop()}><Icon id="stop" size={18} className="text-[#c22a12]" /> Finish, {clock(recorder.secs)}</button>
        ) : tools ? (
          <div className="bed-tools">
            <button type="button" className="stage-btn" onClick={back} disabled={at === 0}><Icon id="arrow-left" size={20} /><span className="sr-only">Line before</span></button>
            {kept && <button type="button" className="stage-btn px-4" aria-pressed={hearing} onClick={hear}><Icon id={hearing ? "stop" : "play"} size={18} /> {kept.who || "Your recording"}</button>}
            {speaker.can && !hearing && <button type="button" className="stage-btn px-4" aria-pressed={reading} onClick={() => { if (over) setAt(0); setReading((x) => !x); }}>Read it to us</button>}
            {door === "memory" && <button type="button" className="stage-btn px-4" aria-pressed={together} onClick={() => { setTogether((x) => !x); setHalf(false); }}>They finish the line</button>}
            {kept && !hearing && <button type="button" className="stage-btn px-4" onClick={() => { if (window.confirm("Delete this recording? It is only on this device.")) void dropVoice(id); }}>Delete it</button>}
            <button type="button" className="stage-btn px-4" onClick={onNext}>Another</button>
            <button type="button" className="stage-btn px-4" onClick={() => setTools(false)}>Hide</button>
            {canRecord() && !hearing && !reading && (
              <button type="button" className="stage-btn px-4" disabled={!lines || recorder.state === "asking"} onClick={() => { setAt(0); setTogether(false); setHalf(false); void recorder.start(); }}><Mic /> {kept ? "Record it again" : "Leave your voice"}</button>
            )}
          </div>
        ) : (
          <button type="button" className="ml-auto h-11 w-24 text-[15px] text-white/60 hover:text-white" onClick={() => setTools(true)}>Show more</button>
        )}
        {recording && <p className="text-white">Read each line aloud, then touch the screen for the next.</p>}
        {recorder.trouble && <p role="alert" className="basis-full text-white">{recorder.trouble}</p>}
      </div>
    </Stage>
  );
}

/** Held for a second and a half. A keyboard or a screen reader presses it once. */
function HoldToLeave({ onLeave }: { onLeave: () => void }) {
  const [held, setHeld] = useState(false);
  const t = useRef(0);
  const start = () => { setHeld(true); t.current = window.setTimeout(onLeave, 1300); };
  const stop = () => { setHeld(false); window.clearTimeout(t.current); };
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button type="button" className="bed-leave stage-btn px-4" data-held={held || undefined}
      onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (e.detail === 0) onLeave(); }}>
      <span>Hold to leave</span>
    </button>
  );
}
