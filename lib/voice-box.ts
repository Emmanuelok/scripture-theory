"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { activeSlotId } from "@/lib/slots";

/* ──────────────────────────────────────────────────────────────────
   The voice box: people reading aloud, kept on this device.

   A grandparent's Psalm 23, a note spoken in the margin. The sound is held
   in the browser's own store (IndexedDB) under the person using the device.
   It is never sent anywhere; it leaves only inside a file someone saves.
────────────────────────────────────────────────────────────────── */

export const VOICE_DB = "scripture-theory-voices";
const STORE = "voices";
const CHANGED = "scripture-theory:voices-change";
/** The longest one recording can run, in seconds. */
export const LONGEST = 300;

export type Voice = {
  /** What it belongs to: "tongues:TWIAS:psalms:23:1" */
  id: string;
  slot: string;
  /** Who is reading, if they said. */
  who: string;
  /** "Psalm 23:1, Asante Twi" */
  label: string;
  type: string;
  secs: number;
  at: string;
  /** When each line began, in seconds, so the words can follow the voice. */
  cues?: number[];
  blob: Blob;
};

let opening: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  opening ??= new Promise((yes, no) => {
    const r = indexedDB.open(VOICE_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "key" });
    r.onsuccess = () => {
      r.result.onversionchange = () => { r.result.close(); opening = null; };
      yes(r.result);
    };
    r.onerror = () => { opening = null; no(r.error); };
  });
  return opening;
}
async function run<T>(mode: IDBTransactionMode, ask: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((yes, no) => {
    const t = db.transaction(STORE, mode);
    const r = ask(t.objectStore(STORE));
    t.oncomplete = () => yes(r.result);
    t.onerror = t.onabort = () => no(t.error ?? r.error);
  });
}
const keyOf = (id: string, slot = activeSlotId()) => `${slot}|${id}`;
const told = () => window.dispatchEvent(new Event(CHANGED));

export async function keepVoice(v: Omit<Voice, "slot">): Promise<void> {
  // Safari has lost Blobs kept in IndexedDB; the bytes themselves are safe.
  const bytes = await v.blob.arrayBuffer();
  await run("readwrite", (s) => s.put({ key: keyOf(v.id), slot: activeSlotId(), id: v.id, who: v.who, label: v.label, type: v.type, secs: v.secs, at: v.at, ...(v.cues ? { cues: v.cues } : {}), bytes }));
  told();
}
export async function dropVoice(id: string): Promise<void> {
  await run("readwrite", (s) => s.delete(keyOf(id)));
  told();
}
/** Every recording of the person using the device whose id begins with these letters. */
export async function voicesUnder(prefix: string): Promise<Voice[]> {
  if (typeof indexedDB === "undefined") return [];
  const from = keyOf(prefix);
  const rows = (await run("readonly", (s) => s.getAll(IDBKeyRange.bound(from, `${from}\uffff`)))) as (Omit<Voice, "blob"> & { bytes: ArrayBuffer })[];
  return rows.map(({ bytes, ...v }) => ({ ...v, blob: new Blob([bytes], { type: v.type }) }));
}
/** Throw away everything one person on this device has recorded. */
export async function emptyVoiceBox(slot: string): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  await run("readwrite", (s) => s.delete(IDBKeyRange.bound(`${slot}|`, `${slot}|\uffff`)));
}

export function useVoices(prefix: string): Record<string, Voice> {
  const [all, setAll] = useState<Record<string, Voice>>({});
  useEffect(() => {
    let live = true;
    const load = () => voicesUnder(prefix).then((l) => { if (live) setAll(Object.fromEntries(l.map((v) => [v.id, v]))); }).catch(() => {});
    load();
    window.addEventListener(CHANGED, load);
    return () => { live = false; window.removeEventListener(CHANGED, load); };
  }, [prefix]);
  return all;
}

const KINDS = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
export const canRecord = () => typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

export type Take = { blob: Blob; type: string; secs: number };

/** One microphone, one recording at a time. */
export function useRecorder(onDone: (t: Take) => void) {
  const [state, setState] = useState<"idle" | "asking" | "on">("idle");
  const [secs, setSecs] = useState(0);
  const [trouble, setTrouble] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const wanted = useRef(true);

  const stop = useCallback((keep = true) => {
    wanted.current = keep;
    if (rec.current && rec.current.state !== "inactive") rec.current.stop();
  }, []);

  const start = useCallback(async () => {
    setTrouble(null);
    if (!canRecord()) { setTrouble("This browser can't record sound."); return; }
    setState("asking");
    let mic: MediaStream;
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      setState("idle");
      setTrouble((e as Error).name === "NotFoundError" ? "No microphone was found." : "The microphone is switched off for this site. You can allow it in your browser's settings.");
      return;
    }
    const type = KINDS.find((k) => MediaRecorder.isTypeSupported(k));
    const r = new MediaRecorder(mic, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 48_000 });
    const parts: Blob[] = [];
    const began = Date.now();
    wanted.current = true;
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const clock = window.setInterval(() => {
      const s = (Date.now() - began) / 1000;
      setSecs(Math.floor(s));
      if (s >= LONGEST) r.stop();
    }, 250);
    r.onstop = () => {
      window.clearInterval(clock);
      mic.getTracks().forEach((t) => t.stop());
      rec.current = null;
      setState("idle");
      setSecs(0);
      const kind = (r.mimeType || type || "audio/webm").split(";")[0];
      const took = (Date.now() - began) / 1000;
      if (wanted.current && parts.length && took > 0.4) done.current({ blob: new Blob(parts, { type: kind }), type: kind, secs: Math.round(took) });
    };
    rec.current = r;
    r.start(1000);
    setSecs(0);
    setState("on");
  }, []);

  useEffect(() => () => stop(false), [stop]);
  return { state, secs, trouble, start, stop };
}

/** Plays one recording at a time; starting another stops the first. */
export function usePlayer() {
  const [playing, setPlaying] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = useRef<string | null>(null);
  const stop = useCallback(() => {
    audio.current?.pause();
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
    setPlaying(null);
  }, []);
  const play = useCallback((id: string, blob: Blob, after?: () => void, onTime?: (s: number) => void) => {
    stop();
    const a = (audio.current ??= new Audio());
    url.current = URL.createObjectURL(blob);
    a.src = url.current;
    a.onended = () => { stop(); after?.(); };
    a.onerror = () => stop();
    a.ontimeupdate = onTime ? () => onTime(a.currentTime) : null;
    setPlaying(id);
    void a.play().catch(stop);
  }, [stop]);
  useEffect(() => stop, [stop]);
  return { playing, play, stop };
}

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
