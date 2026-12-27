"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getActiveDevice,
  isNeuralTtsSupported,
  loadEngine,
  synthesize,
  type LoadProgress,
} from "@/lib/tts/kokoro";
import { Icon } from "@/components/bible/icons";
import { DEFAULT_VOICE_ID, findVoice, VOICE_PRESETS } from "@/lib/tts/voices";

/**
 * NeuralAudioPlayer — one player for every "read this aloud" surface on the
 * platform (Bible reader, lessons, and anything else). It speaks with a
 * computer voice (Kokoro, in-browser) that sounds close to a person's, and falls back to the
 * device `speechSynthesis` voice if the neural engine can't run or the reader
 * opts out. If a pre-generated recording exists for the passage it plays that
 * instead — instant, zero download.
 */

export type NarrationSegment = {
  /** Optional spoken label, announced before the text (e.g. "Memory verse"). */
  label?: string;
  text: string;
};

type Mode = "neural" | "device";
type Status = "idle" | "preparing" | "playing" | "paused";

type Props = {
  title: string;
  eyebrow?: string;
  segments: NarrationSegment[];
  /**
   * Optional resolver for a pre-generated audio file for the whole passage,
   * given the chosen neural voice id. Return a URL to play it directly, or null
   * to synthesise on-device. Enables cached, studio-consistent Bible audio.
   */
  resolveAudioUrl?: (voiceId: string) => string | null | Promise<string | null>;
  /** Who reads in that file: "Read by Bob Souer" or "Computer voice". */
  recordingLabel?: string;
  /**
   * External "start from part N" trigger. Bump `nonce` (and set `index`) to make
   * the player start reading from a given segment — e.g. the Bible reader's
   * "Read from here" on a selected verse.
   */
  playRequest?: { index: number; nonce: number };
  /**
   * Called when a reading plays through to its natural end (not on Stop, and
   * not when the sleep timer is set to end with this reading). The Bible
   * reader uses it to carry on into the next chapter.
   */
  onComplete?: () => void;
  /** Told which part is being read, or null when nothing is, so a page can follow along. */
  onPart?: (index: number | null) => void;
  /** Language tag of the words ("es", "ar"). The computer voice speaks English; the rest go to a voice of the device. */
  lang?: string;
  className?: string;
};

/* Sleep timer — kept for this tab, so it carries on across chapters when
   listening continues into the next one. */
const SLEEP_KEY = "st-listen-sleep";
type Sleep = { until: number } | { endOfReading: true } | null;
const SLEEP_CHOICES: { value: string; label: string; minutes?: number }[] = [
  { value: "off", label: "Sleep timer: off" },
  { value: "15", label: "Stop in 15 min", minutes: 15 },
  { value: "30", label: "Stop in 30 min", minutes: 30 },
  { value: "45", label: "Stop in 45 min", minutes: 45 },
  { value: "60", label: "Stop in 1 hour", minutes: 60 },
  { value: "end", label: "Stop at the end of this reading" },
];

function readSleep(): Sleep {
  try {
    const raw = window.sessionStorage.getItem(SLEEP_KEY);
    const v = raw ? (JSON.parse(raw) as Sleep) : null;
    if (v && "until" in v && v.until <= Date.now()) return null;
    return v;
  } catch {
    return null;
  }
}

function writeSleep(v: Sleep) {
  try {
    if (v) window.sessionStorage.setItem(SLEEP_KEY, JSON.stringify(v));
    else window.sessionStorage.removeItem(SLEEP_KEY);
  } catch {}
}

const NEURAL_VOICE_KEY = "scripture-theory-tts-voice-neural";
const DEVICE_VOICE_KEY = "scripture-theory-tts-voice";
const RATE_KEY = "scripture-theory-tts-rate";
const MODE_KEY = "scripture-theory-tts-mode";

const APPROX_DOWNLOAD = "one-time download";

// A tiny silent WAV used to "unlock" the <audio> element inside the click
// handler. Browsers (especially iOS Safari) only allow programmatic playback
// after a user gesture; playing this during the click grants the element
// permission so the real audio — which starts seconds later, after the model
// loads — isn't blocked.
let silentUrlCache: string | null = null;
function silentWavUrl(): string {
  if (silentUrlCache) return silentUrlCache;
  const sampleRate = 8000;
  const samples = 1;
  const buf = new ArrayBuffer(44 + samples);
  const dv = new DataView(buf);
  const ascii = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i));
  };
  ascii(0, "RIFF");
  dv.setUint32(4, 36 + samples, true);
  ascii(8, "WAVE");
  ascii(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, 1, true);
  dv.setUint32(24, sampleRate, true);
  dv.setUint32(28, sampleRate, true);
  dv.setUint16(32, 1, true);
  dv.setUint16(34, 8, true);
  ascii(36, "data");
  dv.setUint32(40, samples, true);
  dv.setUint8(44, 128); // 8-bit silence
  let bin = "";
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  silentUrlCache = "data:audio/wav;base64," + btoa(bin);
  return silentUrlCache;
}

function fmtTime(s: number): string {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export default function NeuralAudioPlayer({
  title,
  eyebrow = "Listen",
  segments,
  resolveAudioUrl,
  recordingLabel,
  playRequest,
  onComplete,
  onPart,
  lang = "en",
  className = "",
}: Props) {
  const tongue = lang.toLowerCase().split("-")[0];
  const english = tongue === "en";
  // Capability flags start optimistic so the server render and the first client
  // render match (WebAssembly/speechSynthesis are near-universal). We resolve
  // the real values after mount to avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  const [neuralSupported, setNeuralSupported] = useState(true);
  const [deviceSupported, setDeviceSupported] = useState(true);

  const [mode, setMode] = useState<Mode>("neural");
  const [status, setStatus] = useState<Status>("idle");
  const [position, setPosition] = useState<{ index: number; total: number } | null>(null);
  const [loadPct, setLoadPct] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [engineBadge, setEngineBadge] = useState<string>("");
  const [clock, setClock] = useState<{ current: number; duration: number }>({ current: 0, duration: 0 });

  const [neuralVoiceId, setNeuralVoiceId] = useState<string>(DEFAULT_VOICE_ID);
  const [deviceVoices, setDeviceVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [deviceVoiceURI, setDeviceVoiceURI] = useState<string>("");
  const [rate, setRate] = useState<number>(1);

  const [sleep, setSleepState] = useState<Sleep>(null);
  const [sleepNote, setSleepNote] = useState<string | null>(null);
  const sleepRef = useRef<Sleep>(null);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);
  const onPartRef = useRef(onPart);
  useEffect(() => {
    onPartRef.current = onPart;
  }, [onPart]);
  const whole = segments.length;
  useEffect(() => {
    onPartRef.current?.(position && position.total === whole ? position.index - 1 : null);
  }, [position, whole]);
  useEffect(() => () => onPartRef.current?.(null), []);
  function setSleep(v: Sleep) {
    sleepRef.current = v;
    setSleepState(v);
    writeSleep(v);
  }

  // ── control refs (don't trigger re-renders) ───────────────────────────────
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runIdRef = useRef(0);
  const stoppedRef = useRef(false);
  const pausedRef = useRef(false);
  const pauseWaitersRef = useRef<Array<() => void>>([]);
  const cancelBlobRef = useRef<(() => void) | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const startIndexRef = useRef(0);
  // Live voice/speed so a change mid-reading applies to upcoming parts.
  const voiceRef = useRef(neuralVoiceId);
  const rateRef = useRef(rate);

  // A stable signature so we only reset when the *content* changes, not on
  // every parent re-render that hands us a fresh array identity.
  const contentSig = useMemo(
    () => `${segments.length}:${segments.map((s) => s.text).join("|").slice(0, 160)}`,
    [segments]
  );

  // ── init: audio element, device voices, saved prefs ────────────────────────
  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio();
    audioRef.current = audio;
    const onTime = () =>
      setClock({
        current: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      });
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onTime);
    audio.addEventListener("durationchange", onTime);

    // Resolve real capabilities now that we're on the client.
    setMounted(true);
    const ns = isNeuralTtsSupported();
    const ds = "speechSynthesis" in window;
    setNeuralSupported(ns);
    setDeviceSupported(ds);
    if (!ns) setMode("device");

    let detach: (() => void) | undefined;
    if ("speechSynthesis" in window) {
      const refresh = () => setDeviceVoices(window.speechSynthesis.getVoices());
      refresh();
      window.speechSynthesis.addEventListener?.("voiceschanged", refresh);
      detach = () =>
        window.speechSynthesis.removeEventListener?.("voiceschanged", refresh);
    }

    try {
      const nv = window.localStorage.getItem(NEURAL_VOICE_KEY);
      if (nv) setNeuralVoiceId(nv);
      const dv = window.localStorage.getItem(DEVICE_VOICE_KEY);
      if (dv) setDeviceVoiceURI(dv);
      const r = window.localStorage.getItem(RATE_KEY);
      if (r) setRate(parseFloat(r));
      const m = window.localStorage.getItem(MODE_KEY);
      if (m === "device" || m === "neural") setMode(ns ? (m as Mode) : "device");
    } catch {
      /* prefs are best-effort */
    }

    return () => {
      detach?.();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onTime);
      audio.removeEventListener("durationchange", onTime);
      hardStop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Stop and reset when the passage content changes.
  useEffect(() => {
    hardStop();
    setStatus("idle");
    setPosition(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentSig]);

  // Persist prefs
  useEffect(() => {
    try { window.localStorage.setItem(NEURAL_VOICE_KEY, neuralVoiceId); } catch {}
  }, [neuralVoiceId]);
  useEffect(() => {
    if (!deviceVoiceURI) return;
    try { window.localStorage.setItem(DEVICE_VOICE_KEY, deviceVoiceURI); } catch {}
  }, [deviceVoiceURI]);
  useEffect(() => {
    try { window.localStorage.setItem(RATE_KEY, String(rate)); } catch {}
  }, [rate]);
  useEffect(() => { voiceRef.current = neuralVoiceId; }, [neuralVoiceId]);
  useEffect(() => { rateRef.current = rate; }, [rate]);
  useEffect(() => {
    try { window.localStorage.setItem(MODE_KEY, mode); } catch {}
  }, [mode]);

  // ── low-level playback helpers ─────────────────────────────────────────────
  function waitIfPaused(): Promise<void> {
    if (!pausedRef.current) return Promise.resolve();
    return new Promise((resolve) => pauseWaitersRef.current.push(resolve));
  }

  function revokeAll() {
    for (const u of objectUrlsRef.current) URL.revokeObjectURL(u);
    objectUrlsRef.current = [];
  }

  /** Play a single audio source (blob URL or file URL); resolves when done. */
  function playSource(url: string, revokeAfter: boolean): Promise<void> {
    return new Promise((resolve, reject) => {
      const audio = audioRef.current;
      if (!audio) return resolve();
      const cleanup = () => {
        audio.onended = null;
        audio.onerror = null;
        cancelBlobRef.current = null;
        if (revokeAfter) {
          URL.revokeObjectURL(url);
          objectUrlsRef.current = objectUrlsRef.current.filter((u) => u !== url);
        }
      };
      // Allow stop()/pause-abort to end this wait cleanly.
      cancelBlobRef.current = () => {
        cleanup();
        resolve();
      };
      audio.onended = () => { cleanup(); resolve(); };
      audio.onerror = () => { cleanup(); reject(new Error("audio playback error")); };
      audio.src = url;
      audio.playbackRate = 1;
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch((err: unknown) => {
          // play() was rejected (e.g. autoplay policy). Never hang: if the run
          // is still current, surface it so the loop stops with a clear error.
          if (stoppedRef.current) { cleanup(); resolve(); return; }
          // eslint-disable-next-line no-console
          console.warn("[tts] audio.play() rejected:", err);
          cleanup();
          reject(err instanceof Error ? err : new Error("audio playback blocked"));
        });
      }
    });
  }

  /** Immediate, synchronous teardown of any playback. */
  function hardStop() {
    stoppedRef.current = true;
    pausedRef.current = false;
    runIdRef.current += 1;
    const audio = audioRef.current;
    if (audio) {
      try { audio.pause(); } catch {}
      audio.removeAttribute("src");
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    cancelBlobRef.current?.();
    cancelBlobRef.current = null;
    const waiters = pauseWaitersRef.current;
    pauseWaitersRef.current = [];
    waiters.forEach((w) => w());
    revokeAll();
  }

  function deviceLabel(): string {
    const dev = getActiveDevice();
    if (dev === "webgpu") return "Computer voice · GPU";
    if (dev === "wasm") return "Computer voice";
    return "Computer voice";
  }

  /** The reading reached its natural end. */
  function finished() {
    if (sleepRef.current && "endOfReading" in sleepRef.current) {
      setSleep(null);
      setSleepNote("Sleep timer: stopped at the end of the reading.");
      return;
    }
    onCompleteRef.current?.();
  }

  // ── neural playback ────────────────────────────────────────────────────────
  async function runNeural(runId: number): Promise<void> {
    setError(null);

    // Prefer a pre-generated recording if one exists.
    if (resolveAudioUrl) {
      try {
        const url = await resolveAudioUrl(neuralVoiceId);
        if (url && runId === runIdRef.current && !stoppedRef.current) {
          setEngineBadge(recordingLabel ?? "Computer voice");
          setStatus("playing");
          setPosition({ index: 1, total: 1 });
          await playSource(url, false);
          if (!stoppedRef.current && runId === runIdRef.current) {
            setStatus("idle");
            setPosition(null);
            finished();
          }
          return;
        }
      } catch {
        /* fall through to on-device synthesis */
      }
    }

    if (!english) return runDevice(runId);

    setStatus("preparing");
    setLoadPct(0);
    // Watchdog: if the model download makes no progress for 45s (blocked host,
    // dead connection), stop waiting and fall back rather than spin forever.
    let lastTick = Date.now();
    let stallTimer: ReturnType<typeof setInterval> | undefined;
    const clearStall = () => { if (stallTimer) clearInterval(stallTimer); stallTimer = undefined; };
    try {
      const watchdog = new Promise<never>((_, reject) => {
        stallTimer = setInterval(() => {
          if (Date.now() - lastTick > 45000) {
            reject(new Error("voice download stalled because the network is too slow or blocked"));
          }
        }, 5000);
      });
      await Promise.race([
        loadEngine((p: LoadProgress) => {
          lastTick = Date.now();
          if (p && typeof p.progress === "number") setLoadPct(Math.round(p.progress));
        }),
        watchdog,
      ]);
      clearStall();
    } catch (err) {
      clearStall();
      setLoadPct(null);
      if (runId !== runIdRef.current) return;
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      // eslint-disable-next-line no-console
      console.error("[tts] engine load failed — falling back to device voice:", err);
      // Neural couldn't load (offline, blocked network, unsupported device).
      // Show the real reason and fall back to the device voice for this run.
      setMode("device");
      setEngineBadge("Device voice");
      setError(`The better computer voice couldn't load (${msg}), so your device's voice is being used instead.`);
      return runDevice(runId, false);
    }
    setLoadPct(null);
    if (stoppedRef.current || runId !== runIdRef.current) return;

    setEngineBadge(deviceLabel());
    setStatus("playing");
    try {
      const textAt = (i: number) =>
        segments[i].label ? `${segments[i].label}. ${segments[i].text}` : segments[i].text;
      // Synthesise one segment, isolating failures so a single bad verse can't
      // end the whole reading. Returns null on error.
      const synth = async (i: number): Promise<Blob | null> => {
        try {
          return await synthesize(textAt(i), { voice: voiceRef.current, speed: rateRef.current });
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error(`[tts] synth failed at part ${i + 1}:`, e);
          return null;
        }
      };
      const start = Math.min(Math.max(0, startIndexRef.current), Math.max(0, segments.length - 1));
      // Pipeline: generate the next segment while the current one plays so
      // WASM's slower synthesis doesn't stall playback between verses.
      let nextBlob: Promise<Blob | null> = segments.length ? synth(start) : Promise.resolve(null);
      for (let i = start; i < segments.length; i++) {
        if (stoppedRef.current || runId !== runIdRef.current) return;
        await waitIfPaused();
        if (stoppedRef.current || runId !== runIdRef.current) return;
        setPosition({ index: i + 1, total: segments.length });
        // eslint-disable-next-line no-console
        console.info(`[tts] part ${i + 1}/${segments.length}`);
        const blob = await nextBlob;
        // Kick off the next generation before playing this clip.
        nextBlob = i + 1 < segments.length ? synth(i + 1) : Promise.resolve(null);
        if (stoppedRef.current || runId !== runIdRef.current) return;
        await waitIfPaused();
        if (stoppedRef.current || runId !== runIdRef.current) return;
        if (!blob) continue; // failed segment — skip, keep reading
        const url = URL.createObjectURL(blob);
        objectUrlsRef.current.push(url);
        await playSource(url, true);
      }
      if (!stoppedRef.current && runId === runIdRef.current) {
        setStatus("idle");
        setPosition(null);
        startIndexRef.current = 0;
        finished();
      }
    } catch (err) {
      if (runId !== runIdRef.current) return;
      // eslint-disable-next-line no-console
      console.error("[tts] playback error:", err);
      setStatus("idle");
      setPosition(null);
      const blocked = err instanceof Error && /allow|gesture|NotAllowed/i.test(err.name + err.message);
      setError(
        blocked
          ? "Your browser blocked audio autoplay. Tap Play once more to start."
          : "Couldn't play this voice here. Switch to the device voice to keep going."
      );
    }
  }

  // ── device (speechSynthesis) playback ──────────────────────────────────────
  function runDevice(runId: number, becauseNeuralFailed = false): void {
    if (!("speechSynthesis" in window)) {
      setError("This browser can't read text aloud.");
      setStatus("idle");
      return;
    }
    if (becauseNeuralFailed) {
      setError("The better computer voice isn't available on this device, so the device voice is being used.");
    }
    setEngineBadge("Device voice");
    setStatus("playing");
    // Voices can load lazily; re-read if our cached list is empty.
    const voices = deviceVoices.length ? deviceVoices : window.speechSynthesis.getVoices();
    const speaks = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().split(/[-_]/)[0] === tongue;
    const voice =
      voices.find((v) => v.voiceURI === deviceVoiceURI && (english || speaks(v))) ??
      voices.find(speaks) ??
      (english ? voices[0] : undefined);
    // eslint-disable-next-line no-console
    console.info(`[tts] device voice: ${voices.length} voice(s), using "${voice?.name ?? "default"}"`);

    let i = Math.min(Math.max(0, startIndexRef.current), Math.max(0, segments.length - 1));
    const step = () => {
      if (stoppedRef.current || runId !== runIdRef.current) return;
      if (i >= segments.length) {
        setStatus("idle");
        setPosition(null);
        startIndexRef.current = 0;
        finished();
        return;
      }
      setPosition({ index: i + 1, total: segments.length });
      const seg = segments[i];
      const utter = new SpeechSynthesisUtterance(seg.label ? `${seg.label}. ${seg.text}` : seg.text);
      if (voice) utter.voice = voice;
      utter.rate = rate;
      utter.lang = voice?.lang ?? (english ? "en-US" : lang);
      utter.onend = () => { i += 1; step(); };
      utter.onerror = (e) => {
        // eslint-disable-next-line no-console
        console.error("[tts] speechSynthesis error:", e.error);
        if (e.error !== "interrupted" && e.error !== "canceled") {
          setStatus("idle");
          setPosition(null);
          setError(`Your device's voice failed (${e.error}). No offline voices may be installed.`);
        }
      };
      window.speechSynthesis.speak(utter);
      // Chrome sometimes leaves the queue paused after a prior cancel(); nudge it.
      try { window.speechSynthesis.resume(); } catch {}
    };
    step();
  }

  // ── public controls ────────────────────────────────────────────────────────
  function play(startIndex = 0) {
    startIndexRef.current = Math.max(0, startIndex);
    hardStop();
    stoppedRef.current = false;
    pausedRef.current = false;

    // Unlock the audio element within this user gesture so a later
    // programmatic play() (after the model loads) isn't blocked by autoplay.
    const a = audioRef.current;
    if (a) {
      try {
        a.src = silentWavUrl();
        const up = a.play();
        if (up && typeof up.then === "function") {
          up.then(() => {
            if (a.src.startsWith("data:")) { a.pause(); a.currentTime = 0; }
          }).catch(() => {});
        }
      } catch {
        /* best effort */
      }
    }

    // Prime speechSynthesis in the same gesture so the device-voice fallback
    // still speaks if it kicks in seconds later (after a failed neural load).
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
        const warm = new SpeechSynthesisUtterance(" ");
        warm.volume = 0;
        window.speechSynthesis.speak(warm);
      } catch {
        /* best effort */
      }
    }

    const runId = runIdRef.current; // hardStop bumped it; this is the current run
    if (mode === "neural" && neuralSupported && (english || recordingLabel)) {
      void runNeural(runId);
    } else {
      runDevice(runId);
    }
  }

  function pause() {
    pausedRef.current = true;
    setStatus("paused");
    audioRef.current?.pause();
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.pause(); } catch {}
    }
  }

  function resume() {
    pausedRef.current = false;
    setStatus("playing");
    if (audioRef.current?.src) audioRef.current.play().catch(() => {});
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.resume(); } catch {}
    }
    const waiters = pauseWaitersRef.current;
    pauseWaitersRef.current = [];
    waiters.forEach((w) => w());
  }

  function stop() {
    hardStop();
    stoppedRef.current = false; // ready for a fresh play
    setStatus("idle");
    setPosition(null);
    setClock({ current: 0, duration: 0 });
    startIndexRef.current = 0;
  }

  /** Restart playback from a given part index (0-based). */
  function jumpTo(index: number) {
    const clamped = Math.min(Math.max(0, index), Math.max(0, segments.length - 1));
    play(clamped);
  }
  const currentZeroBased = (position?.index ?? 1) - 1;
  function prevPart() { jumpTo(currentZeroBased - 1); }
  function nextPart() { jumpTo(currentZeroBased + 1); }

  /** Seek within the currently playing clip (device voice can't seek). */
  function seekTo(seconds: number) {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Math.min(Math.max(0, seconds), audio.duration);
      setClock({ current: audio.currentTime, duration: audio.duration });
    }
  }

  // Fulfil an external "play from part N" request (e.g. "Read from here").
  useEffect(() => {
    if (playRequest && playRequest.nonce > 0) play(playRequest.index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playRequest?.nonce]);

  // Pick up a sleep timer set in an earlier chapter of this listening session.
  useEffect(() => {
    const v = readSleep();
    sleepRef.current = v;
    setSleepState(v);
  }, []);

  // A timed sleep: stop when the time comes.
  useEffect(() => {
    if (!sleep || !("until" in sleep)) return;
    const t = window.setTimeout(() => {
      stop();
      setSleep(null);
      setSleepNote("Sleep timer: reading stopped.");
    }, Math.max(0, sleep.until - Date.now()));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sleep]);

  function chooseSleep(value: string) {
    setSleepNote(null);
    const choice = SLEEP_CHOICES.find((c) => c.value === value);
    if (!choice || value === "off") setSleep(null);
    else if (value === "end") setSleep({ endOfReading: true });
    else if (choice.minutes) setSleep({ until: Date.now() + choice.minutes * 60_000 });
  }

  const sleepValue = !sleep ? "off" : "endOfReading" in sleep ? "end" : "timed";
  const sleepLeft = sleep && "until" in sleep ? Math.max(1, Math.round((sleep.until - Date.now()) / 60_000)) : 0;

  if (mounted && !neuralSupported && !deviceSupported) {
    return (
      <div className={`border border-ink-200 bg-card p-5 text-[15px] text-ink-600 ${className}`}>
        This browser can&apos;t read text aloud. Try a recent version of Chrome, Edge, or Safari.
      </div>
    );
  }

  const activeVoice = findVoice(neuralVoiceId);
  // A recording can be in any language; the voice made on the device speaks English only.
  const canNeural = neuralSupported && (english || Boolean(recordingLabel));
  const using: Mode = mode === "neural" && canNeural ? "neural" : "device";
  const myVoices = english ? deviceVoices : deviceVoices.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === tongue);
  if (mounted && using === "device" && !english && myVoices.length === 0) {
    return (
      <div className={`border border-ink-200 bg-card p-5 text-[15px] leading-relaxed text-ink-700 ${className}`}>
        Nobody&apos;s voice for this language is on your device, and we don&apos;t hold a recording of this chapter yet.
        Adding the language in your device&apos;s own voice settings lets it be read aloud here.
      </div>
    );
  }

  return (
    <section className={`border border-ink-200 bg-card p-5 md:p-6 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <div className="text-[13px] text-flame-700">
            {eyebrow}
            {engineBadge && status !== "idle" ? ` · ${engineBadge}` : using === "neural" ? ` · ${(recordingLabel ?? "computer voice").replace(/^C/, "c")}` : " · device voice"}
          </div>
          <h3 className="font-serif text-xl text-ink-900 mt-0.5">{title}</h3>
        </div>
        {position && (
          <span className="text-[13px] text-ink-500">
            {position.total > 1 ? `${position.index} of ${position.total}` : "Playing"}
          </span>
        )}
      </div>

      {/* Model download progress (first neural play only) */}
      {status === "preparing" && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-[13px] text-ink-500 mb-1">
            <span>Preparing the computer voice ({APPROX_DOWNLOAD})…</span>
            {loadPct !== null && <span className="tabular-nums">{loadPct}%</span>}
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-ink-100">
            <div
              className="h-full rounded-full bg-flame-500 transition-all"
              style={{ width: `${loadPct ?? 8}%` }}
            />
          </div>
        </div>
      )}

      {/* Seek bar for the current clip (neural / studio audio; the device
          voice can't be scrubbed, so its duration stays 0 and this hides). */}
      {(status === "playing" || status === "paused") && clock.duration > 0 && (
        <div className="mb-3 flex items-center gap-2">
          <span className="text-[13px] tabular-nums text-ink-500 w-9 text-right">
            {fmtTime(clock.current)}
          </span>
          <input
            type="range"
            min={0}
            max={clock.duration}
            step={0.1}
            value={Math.min(clock.current, clock.duration)}
            onChange={(e) => seekTo(parseFloat(e.target.value))}
            className="flex-1 accent-flame-600"
            aria-label="Seek within the current part"
          />
          <span className="text-[13px] tabular-nums text-ink-500 w-9">
            {fmtTime(clock.duration)}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {status === "idle" && (
          <button
            onClick={() => play()}
            className="btn btn-primary btn-sm min-h-[2.75rem] !px-5"
          >
            <Play /> Play
          </button>
        )}
        {status === "preparing" && (
          <button
            disabled
            className="btn btn-outline btn-sm min-h-[2.75rem] cursor-wait"
          >
            Preparing…
          </button>
        )}
        {status === "playing" && (
          <button
            onClick={pause}
            className="btn btn-primary btn-sm min-h-[2.75rem] !px-5"
          >
            <Pause /> Pause
          </button>
        )}
        {status === "paused" && (
          <button
            onClick={resume}
            className="btn btn-primary btn-sm min-h-[2.75rem] !px-5"
          >
            <Play /> Go on
          </button>
        )}
        {(status === "playing" || status === "paused") && segments.length > 1 && (
          <>
            <button
              onClick={prevPart}
              disabled={currentZeroBased <= 0}
              title="Previous part"
              aria-label="Previous part"
              className="grid h-11 w-11 place-items-center border border-ink-300 text-ink-700 hover:border-ink-900 disabled:opacity-40"
            >
              <Icon id="chevron-left" />
            </button>
            <button
              onClick={nextPart}
              disabled={currentZeroBased >= segments.length - 1}
              title="Next part"
              aria-label="Next part"
              className="grid h-11 w-11 place-items-center border border-ink-300 text-ink-700 hover:border-ink-900 disabled:opacity-40"
            >
              <Icon id="chevron-right" />
            </button>
          </>
        )}
        {(status === "playing" || status === "paused") && (
          <button
            onClick={stop}
            className="btn btn-outline btn-sm min-h-[2.75rem]"
          >
            Stop
          </button>
        )}

        {/* Voice picker */}
        {using === "neural" ? (
          <select
            value={neuralVoiceId}
            onChange={(e) => setNeuralVoiceId(e.target.value)}
            className="h-11 border border-ink-300 bg-card px-3 text-[14px] text-ink-700 max-w-[220px] truncate"
            aria-label="Reading voice"
            title={activeVoice.blurb}
          >
            {VOICE_PRESETS.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {v.accent} {v.gender}
              </option>
            ))}
          </select>
        ) : (
          myVoices.length > 0 && (
            <select
              value={myVoices.some((v) => v.voiceURI === deviceVoiceURI) ? deviceVoiceURI : myVoices[0]?.voiceURI ?? ""}
              onChange={(e) => setDeviceVoiceURI(e.target.value)}
              disabled={status !== "idle"}
              className="h-11 border border-ink-300 bg-card px-3 text-[14px] text-ink-700 max-w-[220px] truncate disabled:opacity-60"
              aria-label="Device voice"
            >
              {myVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} · {v.lang}
                </option>
              ))}
            </select>
          )
        )}

        <label className="flex items-center gap-2 text-[14px] text-ink-600 ml-auto">
          <span>Speed</span>
          <input
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value))}
            className="accent-flame-600 w-24"
          />
          <span className="tabular-nums w-9 text-ink-500">{rate.toFixed(2)}×</span>
        </label>

        <select
          value={sleepValue}
          onChange={(e) => chooseSleep(e.target.value)}
          className="h-11 border border-ink-300 bg-card px-3 text-[14px] text-ink-700"
          aria-label="Sleep timer"
        >
          {sleepValue === "timed" && <option value="timed">Stops in {sleepLeft} min</option>}
          {SLEEP_CHOICES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {sleepNote && <p className="mt-3 text-[13px] text-ink-600">{sleepNote}</p>}

      {error && (
        <p className="mt-3 text-[14px] text-flame-700 leading-relaxed">{error}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-500 leading-relaxed">
        {canNeural && (
          <button
            onClick={() => {
              if (status !== "idle") stop();
              setMode((m) => (m === "neural" ? "device" : "neural"));
              setError(null);
            }}
            className="underline decoration-dotted underline-offset-2 hover:text-ink-800"
          >
            {using === "neural" ? "Use the device voice instead" : "Use the better computer voice"}
          </button>
        )}
        <span>
          {using === "neural"
            ? recordingLabel
              ? recordingLabel.startsWith("Read by")
                ? `${recordingLabel}. The recording comes from our own storage as you listen.`
                : "This chapter was recorded with a computer voice, not by a person. It comes from our own storage as you listen."
              : "This computer voice runs privately on your device. It downloads once and then works offline."
            : "This is your device's built-in voice. There's nothing to download, but quality varies from device to device."}
        </span>
      </div>
    </section>
  );
}

const Play = () => (
  <svg aria-hidden viewBox="0 0 12 14" width="11" height="13" fill="currentColor">
    <path d="M0 0l12 7L0 14z" />
  </svg>
);
const Pause = () => (
  <svg aria-hidden viewBox="0 0 12 14" width="11" height="13" fill="currentColor">
    <path d="M0 0h4v14H0zM8 0h4v14H8z" />
  </svg>
);
