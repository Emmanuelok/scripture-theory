/* The atlas's drawing: the lands as panes of glass, each pane the ground around one place. Plain functions, no React. */

import type { MapPlace } from "@/lib/server/bible/places";

/** The panes count places by their order in the list. Change this whenever either is rebuilt, so no browser joins an old one to a new one. */
export const MAKE = "2";

export type Glass = { box: number[]; land: string[]; tiers: Pane[][]; sea: [number, ...number[][]][]; lakes: number[][]; rivers: number[][]; coast: number[][] };
export type Pane = [place: number, colour: number, ...rings: number[][]];
export type View = { x: number; y: number; k: number };
type Box = [number, number, number, number];
type Cut = { place: number; colour: string; dim: string; path: Path2D; box: Box };
type Piece = { path: Path2D; box: Box };
export type Drawn = { tiers: Cut[][]; sea: (Piece & { colour: string; dim: string })[]; lakes: Piece[]; rivers: Piece[]; coast: Piece[]; land: string[] };

export const LEAD = "#0d0b0a", GOLD = "#ffc53a", SEA = ["#1b4f9c", "#17458c", "#215cae", "#1a3f86"], LAKE = "#2b7fd0";
const mix = (a: string, b: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

function trace(path: Path2D, ring: number[], close = true): Box {
  let x = ring[0], y = ring[1], x0 = x, x1 = x, y0 = y, y1 = y;
  path.moveTo(x, y);
  for (let i = 2; i < ring.length; i += 2) { x += ring[i]; y += ring[i + 1]; path.lineTo(x, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (close) path.closePath();
  return [x0, y0, x1, y1];
}
/** Long lines go in short lengths, so that only what is in view is drawn. */
function lengths(rings: number[][], close: boolean, most = 90): Piece[] {
  return rings.flatMap((r) => {
    if (close && r.length < most * 2) { const path = new Path2D(); return [{ path, box: trace(path, r) }]; }
    const out: Piece[] = [];
    let x = 0, y = 0;
    const pts: number[] = [];
    for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; pts.push(x, y); }
    if (close) pts.push(pts[0], pts[1]);
    for (let i = 0; i + 2 < pts.length; i += (most - 1) * 2) {
      const part = pts.slice(i, i + most * 2), path = new Path2D(), box: Box = [Infinity, Infinity, -Infinity, -Infinity];
      for (let j = 0; j < part.length; j += 2) { if (j) path.lineTo(part[j], part[j + 1]); else path.moveTo(part[0], part[1]); box[0] = Math.min(box[0], part[j]); box[1] = Math.min(box[1], part[j + 1]); box[2] = Math.max(box[2], part[j]); box[3] = Math.max(box[3], part[j + 1]); }
      out.push({ path, box });
    }
    return out;
  });
}
function whole(rings: number[][]): Piece {
  const path = new Path2D(), box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings) { const b = trace(path, r); box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]); }
  return { path, box };
}
// land that belongs to no place is the same glass, further from the light
export const cut = (panes: Pane[], land: string[]): Cut[] => panes.map(([place, c, ...rings]) => ({ place, colour: place < 0 ? mix(land[c], "#3a2a1c", 0.42) : land[c], dim: mix(land[c], "#14100e", place < 0 ? 0.86 : 0.76), ...whole(rings) }));
export const draw = (g: Glass): Drawn => ({
  tiers: [cut(g.tiers[0], g.land)], land: g.land,
  sea: g.sea.map(([c, ...r]) => ({ colour: SEA[c], dim: mix(SEA[c], "#14100e", 0.6), ...whole(r) })),
  lakes: g.lakes.map((r) => whole([r])), rivers: lengths(g.rivers, false), coast: lengths(g.coast, true),
});

/** Which cut of the glass to show: the closer, the more panes. */
export const tierFor = (k: number) => (k < 0.075 ? 0 : k < 0.36 ? 1 : 2);

export type Scene = {
  view: View; w: number; h: number; dpr: number; places: MapPlace[]; lit: Set<number> | null; chosen: number;
  route: { x: number; y: number; name: string }[]; step: number; fonts: { display: string; sans: string };
};
const REGION = /region|natural|people|range/;

/** The glass alone, with no names on it. */
function glass(ctx: CanvasRenderingContext2D, d: Drawn, s: Pick<Scene, "view" | "w" | "h" | "dpr" | "lit" | "chosen">) {
  const { view: { x, y, k }, w, h, dpr } = s;
  const [l, t, r, b] = [x - w / 2 / k, y - h / 2 / k, x + w / 2 / k, y + h / 2 / k];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = LEAD; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(k * dpr, 0, 0, k * dpr, (w / 2 - x * k) * dpr, (h / 2 - y * k) * dpr);
  ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = LEAD;
  const lead = (n: number) => { ctx.lineWidth = n / k; };
  lead(2.4);
  const near = (c: { box: Box }) => c.box[0] <= r && c.box[2] >= l && c.box[1] <= b && c.box[3] >= t;
  for (const c of d.sea) if (near(c)) { ctx.fillStyle = s.lit ? c.dim : c.colour; ctx.fill(c.path); ctx.stroke(c.path); }
  let tier = Math.min(tierFor(k), d.tiers.length - 1);
  while (tier > 0 && !d.tiers[tier]) tier--;
  lead(k > 0.05 ? 3 : 2);
  for (const c of d.tiers[tier]) {
    if (!near(c)) continue;
    ctx.fillStyle = c.place >= 0 && c.place === s.chosen ? GOLD : s.lit ? (s.lit.has(c.place) ? c.colour : c.dim) : c.colour;
    ctx.fill(c.path, "evenodd"); ctx.stroke(c.path);
  }
  const rivers = d.rivers.filter(near);
  lead(4); for (const c of d.coast) if (near(c)) ctx.stroke(c.path);
  lead(Math.min(11, 4 + k * 34)); for (const c of rivers) ctx.stroke(c.path);
  ctx.strokeStyle = LAKE; lead(Math.min(6.5, 1.6 + k * 24)); for (const c of rivers) ctx.stroke(c.path);
  ctx.strokeStyle = LEAD; ctx.fillStyle = LAKE; lead(3); for (const c of d.lakes) if (near(c)) { ctx.fill(c.path); ctx.stroke(c.path); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/* While the map moves, one picture of the glass is moved and stretched; it is cut afresh when it no longer covers the window, and once the map is still. */
export type Plate = { canvas: HTMLCanvasElement; made: string; view: View; lit: Scene["lit"] };
const OVER = 1.35;
export function paint(ctx: CanvasRenderingContext2D, d: Drawn, s: Scene, plate?: Plate, moving = false) {
  const { view: { x, y, k }, w, h, dpr } = s, px = (u: number) => (u - x) * k + w / 2, py = (u: number) => (u - y) * k + h / 2;
  const [l, t, r, b] = [x - w / 2 / k, y - h / 2 / k, x + w / 2 / k, y + h / 2 / k];
  if (!plate) glass(ctx, d, s);
  else {
    const made = [w, h, dpr, s.chosen, d.tiers.filter(Boolean).length].join(), v = plate.view, [W, H] = [Math.ceil(w * OVER), Math.ceil(h * OVER)];
    const covers = Math.abs(x - v.x) * v.k + (w / 2) * (v.k / k) <= W / 2 + 1 && Math.abs(y - v.y) * v.k + (h / 2) * (v.k / k) <= H / 2 + 1 && k / v.k < 1.9;
    if (plate.made !== made || plate.lit !== s.lit || !covers || (!moving && (v.k !== k || Math.abs(x - v.x) * k % 1 > 0.02 || Math.abs(y - v.y) * k % 1 > 0.02))) {
      if (plate.canvas.width !== Math.round(W * dpr) || plate.canvas.height !== Math.round(H * dpr)) { plate.canvas.width = Math.round(W * dpr); plate.canvas.height = Math.round(H * dpr); }
      plate.view = { x, y, k }; plate.made = made; plate.lit = s.lit;
      glass(plate.canvas.getContext("2d")!, d, { view: plate.view, w: W, h: H, dpr, lit: s.lit, chosen: s.chosen });
    }
    const f = k / plate.view.k;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = LEAD; ctx.fillRect(0, 0, w * dpr, h * dpr);
    ctx.drawImage(plate.canvas, ((plate.view.x - x) * k + (w - W * f) / 2) * dpr, ((plate.view.y - y) * k + (h - H * f) / 2) * dpr, W * f * dpr, H * f * dpr);
  }
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  /* the road walked so far, and the road ahead */
  if (s.route.length) {
    const p = s.route.map((q) => [px(q.x), py(q.y)]);
    const road = (to: number, from = 0) => { ctx.beginPath(); for (let i = from; i <= to; i++) { if (i === from) ctx.moveTo(p[i][0], p[i][1]); else { const [ax, ay] = p[i - 1], [bx, by] = p[i], bow = Math.min(46, Math.hypot(bx - ax, by - ay) * 0.14); ctx.quadraticCurveTo((ax + bx) / 2 + ((by - ay) / (Math.hypot(bx - ax, by - ay) || 1)) * bow, (ay + by) / 2 - ((bx - ax) / (Math.hypot(bx - ax, by - ay) || 1)) * bow, bx, by); } } };
    road(p.length - 1); ctx.setLineDash([2, 10]); ctx.lineWidth = 4; ctx.strokeStyle = "#ffffff"; ctx.stroke(); ctx.setLineDash([]);
    if (s.step > 0) { road(s.step); ctx.lineWidth = 9; ctx.strokeStyle = LEAD; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = GOLD; ctx.stroke(); }
  }

  /* names: the best known first, none on top of another */
  const kept: [number, number, number, number][] = [];
  const fits = (a: [number, number, number, number]) => !kept.some((o) => a[0] < o[2] && a[2] > o[0] && a[1] < o[3] && a[3] > o[1]);
  const write = (name: string, X: number, Y: number, size: number, o: { must?: boolean; gold?: boolean; region?: boolean; dot?: boolean }) => {
    ctx.font = `400 ${size}px ${s.fonts.display}`;
    const n = ctx.measureText(name).width, at = X, up = o.region ? size * 0.36 : -7, box: [number, number, number, number] = [X - n / 2 - 5, Y + up - size, X + n / 2 + 5, Y + up + 7];
    if (box[2] < 0 || box[0] > w || box[3] < 0 || box[1] > h) return;
    if (o.must) X = Math.max(n / 2 + 10, Math.min(w - n / 2 - 10, X));
    else if (box[0] < 0 || box[2] > w || !fits(box)) return;
    kept.push(box);
    if (o.dot) { ctx.beginPath(); ctx.arc(at, Y, 4, 0, 7); ctx.fillStyle = "#fff"; ctx.strokeStyle = LEAD; ctx.lineWidth = 2.5; ctx.fill(); ctx.stroke(); }
    ctx.textAlign = "center"; ctx.lineWidth = size > 20 ? 6 : 5; ctx.strokeStyle = LEAD; ctx.strokeText(name, X, Y + up); ctx.fillStyle = o.gold ? GOLD : "#fff"; ctx.fillText(name, X, Y + up);
  };
  if (s.route.length) {
    const seen = new Set<string>();
    s.route.forEach((q, i) => { ctx.beginPath(); ctx.arc(px(q.x), py(q.y), i === s.step ? 11 : 7, 0, 7); ctx.fillStyle = i <= s.step ? GOLD : "#fff"; ctx.strokeStyle = LEAD; ctx.lineWidth = 3.5; ctx.fill(); ctx.stroke(); });
    const now = s.route[s.step];
    if (now) { write(now.name, px(now.x), py(now.y) - 12, 27, { must: true, gold: true }); seen.add(now.name); }
    s.route.forEach((q) => { if (!seen.has(q.name)) { seen.add(q.name); write(q.name, px(q.x), py(q.y) - 6, 17, {}); } });
    return;
  }
  const chosen = s.places[s.chosen];
  if (chosen && chosen[5]) write(chosen[1], px(chosen[3]), py(chosen[4]) - 4, 28, { must: true, gold: true, dot: true });
  let left = w < 700 ? 24 : 54;
  for (let i = 0; i < s.places.length && left > 0; i++) {
    const q = s.places[i];
    if (!q[5] || i === s.chosen || (s.lit && !s.lit.has(i))) continue;
    if (q[3] < l || q[3] > r || q[4] < t || q[4] > b) continue;
    const region = REGION.test(q[2]);
    // a country's name leaves once you are inside it
    if (region && k > 0.5) continue;
    if (!s.lit && q[6] < (k < 0.03 ? 14 : k < 0.08 ? 7 : k < 0.2 ? 3 : 0)) continue;
    const before = kept.length;
    write(q[1], px(q[3]), py(q[4]), region ? 21 : q[6] > 40 ? 19 : 16, { region, dot: !region });
    if (kept.length > before) left--;
  }
}
/** The place whose glass is under a point of the screen, or the nearest name to it. */
export function placeUnder(ctx: CanvasRenderingContext2D, d: Drawn, s: Scene, X: number, Y: number): number {
  const { x, y, k } = s.view, ux = (X - s.w / 2) / k + x, uy = (Y - s.h / 2) / k + y;
  let best = -1, far = 26;
  s.places.forEach((q, i) => { if (!q[5] || (s.lit && !s.lit.has(i))) return; const m = Math.hypot((q[3] - ux) * k, (q[4] - uy) * k); if (m < far) { far = m; best = i; } });
  if (best >= 0) return best;
  let tier = Math.min(tierFor(k), d.tiers.length - 1);
  while (tier > 0 && !d.tiers[tier]) tier--;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const c of d.tiers[tier]) if (c.place >= 0 && ux >= c.box[0] && ux <= c.box[2] && uy >= c.box[1] && uy <= c.box[3] && ctx.isPointInPath(c.path, ux, uy, "evenodd")) return c.place;
  return -1;
}
