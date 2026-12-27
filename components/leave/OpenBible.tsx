"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import Stage from "@/components/ui/Stage";
import { coverIn, type Cover } from "@/lib/left-bible";

type Viewer = { mount: (root: HTMLElement, cover: Cover) => void };

/** For a phone that won't open the file by itself. It is read here, in the browser, and sent nowhere. */
export default function OpenBible() {
  const [cover, setCover] = useState<Cover | null>(null);
  const [note, setNote] = useState("");
  const [ready, setReady] = useState(false);
  const room = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const v = (window as unknown as { LeftBible?: Viewer }).LeftBible;
    if (cover && room.current && v) v.mount(room.current, cover);
  }, [cover, ready]);
  const take = async (f: File | undefined) => {
    setNote("");
    if (!f) return;
    const c = f.size < 200e6 ? coverIn(await f.text()) : null;
    if (c) setCover(c);
    else setNote("That isn’t a Bible made here. Choose the file you were given, which ends in .html");
  };
  return (
    <>
      <link rel="stylesheet" href="/leave/viewer.css" />
      <Script src="/leave/viewer.js" onReady={() => setReady(true)} />
      <label className="code-door cursor-pointer" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]); }}>
        <span className="font-display text-2xl text-white md:text-4xl">Choose the file you were given</span>
        <input type="file" accept=".html,text/html" className="leave-file" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ""; }} />
        <span role="status" className="min-h-[1.5rem] text-white">{note || "It stays on this device."}</span>
      </label>
      {cover && (
        <Stage label="The Bible you were given" onClose={() => setCover(null)} className="leave-room">
          <div className="flex justify-end bg-[#0d0b0a] p-2"><button type="button" className="stage-btn px-4" onClick={() => setCover(null)}>Close</button></div>
          <div className="min-h-0 flex-1 overflow-y-auto"><div ref={room} /></div>
        </Stage>
      )}
    </>
  );
}
