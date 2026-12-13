import type { ReactNode } from "react";

/* ──────────────────────────────────────────────────────────────────
   MiniFigure — thumbnail sketches of the platform's diagrams.

   Not the diagrams themselves: a few strokes that suggest each one's
   geometry, so a gallery of figures looks like a gallery rather than a
   list of titles. Lines take the current text colour; the accent is the
   flame.
────────────────────────────────────────────────────────────────── */

export type MiniFigureId =
  | "line"
  | "petals"
  | "arc"
  | "road"
  | "bars"
  | "tiles"
  | "tree"
  | "orbit"
  | "bridge"
  | "ladder"
  | "mount"
  | "cross"
  | "twelve"
  | "trinity"
  | "flow"
  | "wheel"
  | "armor"
  | "clock"
  | "week"
  | "rings"
  | "compass"
  | "funnel";

const ACCENT = "rgb(var(--flame-500))";
const CX = 60;
const CY = 40;

function ring(n: number, r: number, start = -Math.PI / 2): { x: number; y: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const t = start + (i / n) * Math.PI * 2;
    // Rounded so server and client markup agree to the last digit.
    return { x: Math.round((CX + r * Math.cos(t)) * 100) / 100, y: Math.round((CY + r * Math.sin(t)) * 100) / 100 };
  });
}

function sketch(id: MiniFigureId): ReactNode {
  switch (id) {
    case "twelve":
      return (
        <>
          {ring(12, 28).map((p, i) => (
            <g key={i}>
              <line x1={CX} y1={CY} x2={p.x} y2={p.y} strokeWidth={0.6} opacity={0.35} />
              <circle cx={p.x} cy={p.y} r={2.6} fill="currentColor" stroke="none" opacity={i === 11 ? 0.3 : 0.9} />
            </g>
          ))}
          <circle cx={CX} cy={CY} r={7} fill={ACCENT} stroke="none" />
        </>
      );
    case "ladder":
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={14 + i * 11.5}
              y={62 - (i + 1) * 6.5}
              width={11.5}
              height={(i + 1) * 6.5}
              rx={1}
              fill={i === 7 ? ACCENT : "currentColor"}
              stroke="none"
              opacity={i === 7 ? 1 : 0.18 + i * 0.09}
            />
          ))}
          <line x1={10} y1={62} x2={110} y2={62} strokeWidth={1} opacity={0.5} />
        </>
      );
    case "armor":
      return (
        <>
          <path d="M60 10 84 18v20c0 16-10 26-24 32-14-6-24-16-24-32V18z" strokeWidth={1.6} />
          <path d="M60 24v32M48 36h24" stroke={ACCENT} strokeWidth={2.4} />
        </>
      );
    case "cross":
      return (
        <>
          <line x1={12} y1={40} x2={108} y2={40} strokeWidth={2.4} opacity={0.55} />
          <line x1={60} y1={10} x2={60} y2={72} strokeWidth={2.4} opacity={0.55} />
          {Array.from({ length: 7 }, (_, i) => (
            <circle
              key={i}
              cx={18 + i * 14}
              cy={40}
              r={i === 5 ? 4.4 : 3}
              fill={i === 5 ? ACCENT : "currentColor"}
              stroke="none"
            />
          ))}
        </>
      );
    case "trinity":
      return (
        <>
          <path d="M26 20h68L60 68z" strokeWidth={1.2} opacity={0.6} />
          <path d="M26 20 60 38M94 20 60 38M60 68V38" strokeWidth={1} opacity={0.45} />
          <circle cx={26} cy={20} r={7} fill="currentColor" stroke="none" opacity={0.85} />
          <circle cx={94} cy={20} r={7} fill="currentColor" stroke="none" opacity={0.85} />
          <circle cx={60} cy={68} r={7} fill="currentColor" stroke="none" opacity={0.85} />
          <circle cx={60} cy={38} r={8} fill={ACCENT} stroke="none" />
        </>
      );
    case "orbit":
      return (
        <>
          <circle cx={CX} cy={CY} r={26} strokeWidth={0.8} opacity={0.35} />
          {ring(8, 26).map((p, i) => (
            <g key={i}>
              <line x1={CX} y1={CY} x2={p.x} y2={p.y} strokeWidth={0.7} opacity={0.4} />
              <circle cx={p.x} cy={p.y} r={3.2} fill="currentColor" stroke="none" />
            </g>
          ))}
          <circle cx={CX} cy={CY} r={7} fill={ACCENT} stroke="none" />
        </>
      );
    case "wheel":
      return (
        <>
          <circle cx={CX} cy={CY} r={28} strokeWidth={5} opacity={0.22} />
          <path d="M60 12a28 28 0 0 1 26.6 19.3" stroke={ACCENT} strokeWidth={5} />
          <path d="M86.6 48.7A28 28 0 0 1 60 68" strokeWidth={5} opacity={0.6} />
          <path d="M33.4 48.7A28 28 0 0 1 43.5 17.4" strokeWidth={5} opacity={0.4} />
          <circle cx={CX} cy={CY} r={5} fill="currentColor" stroke="none" />
        </>
      );
    case "rings":
      return (
        <>
          <circle cx={CX} cy={CY} r={32} strokeWidth={1} opacity={0.3} />
          <circle cx={CX} cy={CY} r={23} strokeWidth={1} opacity={0.5} />
          <circle cx={CX} cy={CY} r={14} strokeWidth={1.2} opacity={0.75} />
          <circle cx={CX} cy={CY} r={5.5} fill={ACCENT} stroke="none" />
        </>
      );
    case "compass":
      return (
        <>
          <circle cx={CX} cy={CY} r={30} strokeWidth={0.8} opacity={0.3} />
          {ring(5, 30).map((p, i) => (
            <line key={i} x1={CX} y1={CY} x2={p.x} y2={p.y} strokeWidth={1.6} opacity={0.75} />
          ))}
          {ring(5, 30).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={2.6} fill="currentColor" stroke="none" />
          ))}
          <circle cx={CX} cy={CY} r={6.5} fill={ACCENT} stroke="none" />
        </>
      );
    case "petals":
      return (
        <>
          {ring(7, 17).map((p, i) => (
            <ellipse
              key={i}
              cx={p.x}
              cy={p.y}
              rx={8}
              ry={14}
              transform={`rotate(${(i / 7) * 360} ${p.x} ${p.y})`}
              fill="currentColor"
              stroke="none"
              opacity={0.16 + (i % 3) * 0.12}
            />
          ))}
          <circle cx={CX} cy={CY} r={6} fill={ACCENT} stroke="none" />
        </>
      );
    case "arc":
      return (
        <>
          <path d="M12 22C34 22 40 62 60 62s26-40 48-40" strokeWidth={2} opacity={0.7} />
          <circle cx={12} cy={22} r={3.4} fill="currentColor" stroke="none" />
          <circle cx={38} cy={48} r={3.4} fill="currentColor" stroke="none" opacity={0.6} />
          <circle cx={60} cy={62} r={5} fill={ACCENT} stroke="none" />
          <circle cx={108} cy={22} r={3.4} fill="currentColor" stroke="none" />
        </>
      );
    case "road":
      return (
        <>
          <path d="M14 64c20 0 20-18 40-18s14-16 30-16 12-14 24-14" strokeWidth={2} strokeDasharray="1 5" />
          {[
            [14, 64],
            [44, 48],
            [70, 34],
            [92, 26],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.2} fill="currentColor" stroke="none" opacity={0.8} />
          ))}
          <circle cx={108} cy={16} r={5} fill={ACCENT} stroke="none" />
        </>
      );
    case "bars":
      return (
        <>
          {[18, 30, 12, 44, 22, 36, 14, 50, 26, 16, 32, 20, 40, 10].map((h, i) => (
            <rect
              key={i}
              x={11 + i * 7.2}
              y={66 - h}
              width={5}
              height={h}
              rx={1.2}
              fill={i === 7 ? ACCENT : "currentColor"}
              stroke="none"
              opacity={i === 7 ? 1 : 0.25 + (i % 4) * 0.15}
            />
          ))}
        </>
      );
    case "tiles":
      return (
        <>
          {Array.from({ length: 28 }, (_, i) => {
            const col = i % 7;
            const row = Math.floor(i / 7);
            const hot = i === 10 || i === 19;
            return (
              <rect
                key={i}
                x={14 + col * 13.4}
                y={12 + row * 14.4}
                width={11}
                height={11.6}
                rx={2}
                fill={hot ? ACCENT : "currentColor"}
                stroke="none"
                opacity={hot ? 1 : 0.12 + ((i * 7) % 5) * 0.12}
              />
            );
          })}
        </>
      );
    case "tree":
      return (
        <>
          <path d="M60 12v16M60 28 34 44M60 28l26 16M34 44 22 64M34 44l12 20M86 44 74 64M86 44l12 20" strokeWidth={1.2} opacity={0.55} />
          {[
            [34, 44],
            [86, 44],
            [22, 64],
            [46, 64],
            [74, 64],
            [98, 64],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={3.6} fill="currentColor" stroke="none" opacity={0.8} />
          ))}
          <circle cx={60} cy={12} r={5} fill={ACCENT} stroke="none" />
        </>
      );
    case "bridge":
      return (
        <>
          <path d="M8 34h34v36H8zM78 34h34v36H78z" fill="currentColor" stroke="none" opacity={0.22} />
          <path d="M42 34h36" stroke={ACCENT} strokeWidth={3.4} />
          <path d="M60 18v40M50 28h20" stroke={ACCENT} strokeWidth={2.4} />
        </>
      );
    case "mount":
      return (
        <>
          <path d="M8 66 44 22l16 18 14-12 38 38z" fill="currentColor" stroke="none" opacity={0.18} />
          <path d="M8 66 44 22l16 18 14-12 38 38" strokeWidth={1.4} opacity={0.7} />
          <circle cx={44} cy={22} r={4.6} fill={ACCENT} stroke="none" />
        </>
      );
    case "flow":
      return (
        <>
          {[14, 40, 66, 92].map((x, i) => (
            <g key={i}>
              <rect
                x={x}
                y={30}
                width={16}
                height={20}
                rx={4}
                fill={i === 3 ? ACCENT : "currentColor"}
                stroke="none"
                opacity={i === 3 ? 1 : 0.3 + i * 0.18}
              />
              {i < 3 && <path d={`M${x + 18} 40h6`} strokeWidth={1.4} opacity={0.6} />}
            </g>
          ))}
        </>
      );
    case "clock":
      return (
        <>
          <circle cx={CX} cy={CY} r={29} strokeWidth={1.4} opacity={0.6} />
          {ring(4, 29).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3.4} fill="currentColor" stroke="none" />
          ))}
          <path d="M60 40V20" strokeWidth={1.8} />
          <path d="M60 40 76 50" stroke={ACCENT} strokeWidth={2.4} />
          <circle cx={CX} cy={CY} r={3} fill={ACCENT} stroke="none" />
        </>
      );
    case "week":
      return (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <rect
              key={i}
              x={11 + i * 14.4}
              y={26}
              width={11.6}
              height={28}
              rx={3}
              fill={i === 6 ? ACCENT : "currentColor"}
              stroke="none"
              opacity={i === 6 ? 1 : 0.28}
            />
          ))}
        </>
      );
    case "funnel":
      return (
        <>
          <path d="M16 14h88L72 44v22H48V44z" fill="currentColor" stroke="none" opacity={0.16} />
          <path d="M16 14h88M28 26h64M40 38h40M48 50h24" strokeWidth={1.4} opacity={0.65} />
          <circle cx={60} cy={64} r={5} fill={ACCENT} stroke="none" />
        </>
      );
    case "line":
    default:
      return (
        <>
          <path d="M10 58c16 0 22-6 34-18s14-22 20-22 8 10 20 22 14 18 26 18" strokeWidth={1.8} opacity={0.7} />
          {[10, 32, 88, 110].map((x, i) => (
            <circle key={i} cx={x} cy={i === 0 || i === 3 ? 58 : 46} r={2.8} fill="currentColor" stroke="none" opacity={0.7} />
          ))}
          <circle cx={64} cy={18} r={5} fill={ACCENT} stroke="none" />
        </>
      );
  }
}

export default function MiniFigure({ id, className = "" }: { id: MiniFigureId; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 80"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {sketch(id)}
    </svg>
  );
}
