/* The world as a ball of glass. Plain functions, no React. Shapes: scripts/globe/world.py. */

import { geoDistance, geoOrthographic, geoPath, type GeoProjection } from "d3-geo";

type Raw = { sea: [tone: number, ...pts: number[]][]; fine: RawPane[]; coarse: RawPane[] };
type RawPane = [iso: string, colour: number, x: number, y: number, ...rings: number[][]];
type Shape = { type: "MultiPolygon"; coordinates: [number, number][][][] };
export type Pane = { iso: string; colour: number; at: [number, number]; shape: Shape; small: boolean };
export type World = { sea: { tone: number; at: [number, number]; shape: Shape }[]; fine: Pane[]; coarse: Pane[]; at: Map<string, Pane> };

/** Bump this whenever public/globe/world.json is rebuilt. */
export const MAKE = "1";
export const LEAD = "#0d0b0a", GOLD = "#ffc53a";
const SEA = ["#1b4f9c", "#17458c", "#215cae", "#1a3f86"], LAND = ["#3f8f45", "#6fae35", "#c4602b", "#d98a3a", "#2b8c86", "#a9c95a"];
const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
/* three lights, each one solid colour: day, the hour of dawn or dusk, night */
const tones = (l: string[], night: string) => [l, l.map((c) => mix(c, night, 0.3)), l.map((c) => mix(c, night, 0.54))];
const SEAS = tones(SEA, "#0a0f1f"), LANDS = tones(LAND, "#10131f"), UNLIT = tones(LAND, "#17130f").map((l) => l.map((c) => mix(c, "#1c1714", 0.8)));

const ring = (r: number[], steps = true): [number, number][] => { const out: [number, number][] = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { if (steps) { x += r[i]; y += r[i + 1]; } else { x = r[i]; y = r[i + 1]; } out.push([x / 100, y / 100]); } out.push(out[0]); return out; };
export function build(raw: Raw): World {
  const panes = (l: RawPane[]): Pane[] => l.map(([iso, colour, x, y, ...rings]) => {
    const coordinates = rings.map((r) => [ring(r)]), xs = coordinates.flat(2).map((p) => p[0]), ys = coordinates.flat(2).map((p) => p[1]);
    return { iso, colour, at: [x / 100, y / 100], shape: { type: "MultiPolygon", coordinates }, small: !rings.length || (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)) < 5 };
  });
  const fine = panes(raw.fine);
  return {
    sea: raw.sea.map(([tone, ...pts]) => { const r = ring(pts, false); const m = r.slice(1).reduce((s, [x, y]) => { const a = (x * Math.PI) / 180, b = (y * Math.PI) / 180; return [s[0] + Math.cos(b) * Math.cos(a), s[1] + Math.cos(b) * Math.sin(a), s[2] + Math.sin(b)]; }, [0, 0, 0]); return { tone, at: [(Math.atan2(m[1], m[0]) * 180) / Math.PI, (Math.atan2(m[2], Math.hypot(m[0], m[1])) * 180) / Math.PI], shape: { type: "MultiPolygon", coordinates: [[r]] } }; }),
    fine, coarse: panes(raw.coarse), at: new Map(fine.map((p) => [p.iso, p])),
  };
}

/** Where the sun stands overhead at a moment. */
export function sun(t: number): [number, number] {
  const days = t / 86_400_000 + 2440587.5 - 2451545, g = ((357.529 + 0.98560028 * days) * Math.PI) / 180, q = 280.459 + 0.98564736 * days;
  const l = ((q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI) / 180, e = (23.439 * Math.PI) / 180;
  const dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = (Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) * 180) / Math.PI;
  return [((((ra - (280.46061837 + 360.98564736629 * days)) % 360) + 540) % 360) - 180, (dec * 180) / Math.PI];
}

export type Mark = { id: string; at: [number, number]; name: string; weight: number; colour: string };
export type Scene = {
  turn: [number, number]; zoom: number; w: number; h: number; dpr: number; now: number;
  marks: Mark[]; chosen: string | null; /** a country in gold */ gold: string | null; /** countries with light in them; null lights them all */ lit: Set<string> | null;
  moving: boolean; beat: number; /** no night: every pane by day */ day?: boolean; font: string; /** centre of the ball, as parts of the canvas */ cx: number; cy: number; r: number;
};
export function projection(s: Pick<Scene, "turn" | "zoom" | "w" | "h" | "cx" | "cy" | "r">): GeoProjection {
  return geoOrthographic().rotate([-s.turn[0], -s.turn[1]]).scale(s.r * s.zoom).translate([s.w * s.cx, s.h * s.cy]).clipAngle(90).precision(0);
}
const near = (a: [number, number], b: [number, number]) => geoDistance(a, b);

/** The ball itself, without its marks. The heavy part: a globe that stands still keeps it as a picture. */
export function ground(ctx: CanvasRenderingContext2D, world: World, s: Scene) {
  const { w, h, dpr } = s, p = projection(s), R = Math.max(1, s.r * s.zoom), X = w * s.cx, Y = h * s.cy, path = geoPath(p, ctx), overhead = sun(s.now);
  const light = (at: [number, number]) => { if (s.day) return 0; const d = near(at, overhead); return d < 1.45 ? 0 : d < 1.72 ? 1 : 2; };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(X, Y, R + 7, 0, 7); ctx.fillStyle = LEAD; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.clip();
  ctx.strokeStyle = LEAD; ctx.lineWidth = 2;
  for (const c of world.sea) { if (near(c.at, s.turn) > 1.85) continue; ctx.beginPath(); path(c.shape as never); ctx.fillStyle = SEAS[light(c.at)][c.tone]; ctx.fill(); ctx.stroke(); }
  ctx.lineWidth = Math.min(3, 1.5 + s.zoom * 0.35);
  const list = s.moving ? world.coarse : world.fine, tiny: Pane[] = [];
  for (const c of list) {
    if (c.small && s.lit) tiny.push(c);
    if (!c.shape.coordinates.length) continue;
    ctx.beginPath(); path(c.shape as never);
    const lamp = light(c.at);
    ctx.fillStyle = c.iso === s.gold ? GOLD : c.iso === "AQ" ? ["#f3e2b0", "#b5a987", "#5f5a4c"][lamp] : s.lit && !s.lit.has(c.iso) ? UNLIT[lamp][c.colour] : LANDS[lamp][c.colour];
    ctx.fill(); ctx.stroke();
  }
  // countries too small for a pane anyone could see get a bead of glass
  for (const c of tiny) { if (near(c.at, s.turn) > 1.5) continue; const q = p(c.at)!; ctx.beginPath(); ctx.arc(q[0], q[1], c.iso === s.gold ? 8 : 3.6, 0, 7); ctx.fillStyle = c.iso === s.gold ? GOLD : s.lit!.has(c.iso) ? LANDS[0][c.colour] : UNLIT[0][c.colour]; ctx.lineWidth = 2; ctx.fill(); ctx.stroke(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(X, Y, R + 3.5, 0, 7); ctx.lineWidth = 7; ctx.strokeStyle = LEAD; ctx.stroke();
}

/** The marks over it, and the name of the one chosen. */
export function marks(ctx: CanvasRenderingContext2D, s: Scene) {
  const { w, h, dpr } = s, p = projection(s); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const seen = s.marks.filter((m) => near(m.at, s.turn) < 1.5).sort((a, b) => Number(a.id === s.chosen) - Number(b.id === s.chosen) || a.weight - b.weight);
  for (const m of seen) {
    const q = p(m.at)!, on = m.id === s.chosen, size = (on ? 11 : 6 + Math.min(6, m.weight * 1.3)) * (w < 600 ? 0.9 : 1);
    if (on && s.beat >= 0) for (const k of [0, 0.5]) { const t = (s.beat + k) % 1; ctx.beginPath(); ctx.arc(q[0], q[1], size + t * 30, 0, 7); ctx.lineWidth = 3.5 * (1 - t) + 0.2; ctx.strokeStyle = GOLD; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(q[0], q[1], size, 0, 7); ctx.fillStyle = on ? "#fff" : m.colour; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LEAD; ctx.stroke();
    if (on) { ctx.beginPath(); ctx.arc(q[0], q[1], size * 0.45, 0, 7); ctx.fillStyle = m.colour; ctx.fill(); }
  }
  const say = (name: string, at: [number, number], up: number) => {
    if (near(at, s.turn) > 1.45) return;
    const q = p(at)!, size = w < 600 ? 24 : 30; ctx.font = `400 ${size}px ${s.font}`; const n = ctx.measureText(name).width, x = Math.max(n / 2 + 12, Math.min(w - n / 2 - 12, q[0])), y = Math.max(size + 8, Math.min(h - 10, q[1] - up));
    ctx.textAlign = "center"; ctx.lineWidth = 7; ctx.strokeStyle = LEAD; ctx.strokeText(name, x, y); ctx.fillStyle = "#fff"; ctx.fillText(name, x, y);
  };
  const on = s.marks.find((m) => m.id === s.chosen);
  if (on) say(on.name, on.at, 22);
}

/** What lies under a point of the screen: a mark, or else a country. */
export function under(ctx: CanvasRenderingContext2D, world: World, s: Scene, x: number, y: number): { mark?: string; iso?: string } {
  const p = projection(s);
  let best: string | undefined, far = 26;
  for (const m of s.marks) { if (near(m.at, s.turn) > 1.5) continue; const q = p(m.at)!, d = Math.hypot(q[0] - x, q[1] - y); if (d < far) { far = d; best = m.id; } }
  if (best) return { mark: best };
  if (Math.hypot(x - s.w * s.cx, y - s.h * s.cy) > s.r * s.zoom) return {};
  let small: string | undefined; far = 14;
  for (const c of world.fine) if (c.small && near(c.at, s.turn) < 1.5) { const q = p(c.at)!, d = Math.hypot(q[0] - x, q[1] - y); if (d < far) { far = d; small = c.iso; } }
  if (small) return { iso: small };
  const path = geoPath(p, ctx); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const c of [...world.fine].reverse()) { ctx.beginPath(); path(c.shape as never); if (ctx.isPointInPath(x, y)) return { iso: c.iso }; }
  return {};
}
