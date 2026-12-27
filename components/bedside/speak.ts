"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The phone's own voice, slow, one line at a time. Quiet when it has none for this language. */
export function useSpeaker(lang: string, rate = 0.75) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const find = () => {
      const want = lang.toLowerCase().split("-")[0];
      const all = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace("_", "-").split("-")[0] === want);
      setVoice(all.find((v) => /natural|premium|enhanced/i.test(v.name)) ?? all.find((v) => v.localService) ?? all[0] ?? null);
    };
    find();
    speechSynthesis.addEventListener?.("voiceschanged", find);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", find);
  }, [lang]);
  const now = useRef(0);
  const hush = useCallback(() => { now.current++; if ("speechSynthesis" in window) speechSynthesis.cancel(); }, []);
  const say = useCallback((words: string, after: () => void) => {
    if (!voice) return;
    hush();
    const mine = now.current;
    const u = new SpeechSynthesisUtterance(words);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = rate;
    u.onend = () => { if (mine === now.current) after(); };
    speechSynthesis.speak(u);
  }, [voice, hush, rate]);
  useEffect(() => hush, [hush]);
  return { can: voice !== null, say, hush };
}
