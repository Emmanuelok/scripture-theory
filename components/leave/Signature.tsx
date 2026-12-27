"use client";

import { useRef, useState } from "react";

/** Signed with a finger, a pen or a mouse. Kept as lines on a 600 by 220 sheet, never as a picture of anything else. */
export default function Signature({ value, set, who }: { value: string; set: (d: string) => void; who: string }) {
  const [line, setLine] = useState("");
  const drawn = useRef("");
  const last = useRef<[number, number] | null>(null);
  const at = (e: React.PointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * 600), Math.round(((e.clientY - r.top) / r.height) * 220)];
  };
  const draw = (s: string) => { drawn.current = s; setLine(s); };
  const done = () => {
    if (!last.current) return;
    last.current = null;
    if (value.length + drawn.current.length < 40_000) set(`${value}${drawn.current}`);
    draw("");
  };
  return (
    <div className="mt-6 max-w-md">
      <svg viewBox="0 0 600 220" className="leave-sign" role="img" aria-label={value ? "Your signature" : "Sign here with a finger"}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const [x, y] = at(e);
          last.current = [x, y];
          draw(`M${x} ${y}L${x + 1} ${y}`);
        }}
        onPointerMove={(e) => {
          if (!last.current) return;
          const [x, y] = at(e), [a, b] = last.current;
          if (Math.hypot(x - a, y - b) < 3) return;
          last.current = [x, y];
          draw(`${drawn.current}L${x} ${y}`);
        }}
        onPointerUp={done} onPointerCancel={done}>
        <line x1="24" x2="576" y1="176" y2="176" />
        <path d={`${value}${line}`} />
      </svg>
      <p className="mt-2 flex justify-between gap-4 text-ink-700">
        <span>{value ? who : "Sign it with a finger"}</span>
        {value && <button type="button" className="link-underline" onClick={() => set("")}>Sign again</button>}
      </p>
    </div>
  );
}
