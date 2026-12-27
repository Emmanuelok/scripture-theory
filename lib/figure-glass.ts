/* ──────────────────────────────────────────────────────────────────
   A window for every person in the Bible.

   Three thousand people are named in it and most of them have no picture
   anywhere. Here each one gets a window, cut from their own name: the
   same name always gives the same glass. A king wears a crown, a prophet
   holds a scroll, an apostle a net, a Levite the robe and sash. The
   pieces are solid colours set in lead, like every other window here,
   and no face is drawn, because nobody knows it.
────────────────────────────────────────────────────────────────── */

export type Role = "k" | "p" | "a" | "l" | "";
export type Figure = { slug: string; female?: boolean; role?: Role };

const NIGHT = ["#141644", "#1a2375", "#1f2f9c", "#262a63"], SKY = ["#8fd0ea", "#5fb2dc", "#b9e2ef", "#3f94cc"], DUSK = ["#5a1f78", "#7d2f8f", "#b23a86", "#3d1d63"];
const SUN = ["#ffc53a", "#f59b1d", "#e8641b", "#ffdf8a"], LEAF = ["#1c6b3c", "#2d8a48", "#66ab4a", "#0f4f33"], SEA = ["#0f6f7a", "#16939a", "#5cc0bf", "#0b4f63"], ROSE = ["#b2171b", "#d8432a", "#8c1024", "#ec7b52"], STONE = ["#cfc4ae", "#e9dfca", "#a99d86", "#8a7f6b"];
const ROBES: [string[], string[]][] = [
  [["#b2171b", "#d8432a", "#8c1024"], ["#fff1cf", "#f0dcae", "#dcc48d"]], [["#1f2f9c", "#2f51c4", "#141f70"], ["#fff1cf", "#f0dcae", "#dcc48d"]], [["#1c6b3c", "#2d8a48", "#0f4f33"], ["#ffc53a", "#f0a92a", "#d98a1a"]],
  [["#5a1f78", "#7d2f8f", "#3d1d63"], ["#ffdf8a", "#f3c65b", "#e0a838"]], [["#0f6f7a", "#16939a", "#0b4f63"], ["#ffe2c2", "#f4c79a", "#dca06c"]], [["#7a4522", "#99602f", "#5a3015"], ["#e9dfca", "#cfc4ae", "#b5a98f"]],
  [["#e8641b", "#f59b1d", "#b9470f"], ["#1a2375", "#2a3a9a", "#141644"]], [["#fff1cf", "#f0dcae", "#dcc48d"], ["#b2171b", "#d8432a", "#8c1024"]], [["#d9668f", "#ec95b0", "#b23a6e"], ["#fff1cf", "#f0dcae", "#dcc48d"]],
];
const SKIN = ["#8a5630", "#6f4224", "#a56b3f", "#5a3319", "#b98254"], HAIR = ["#1f1410", "#38231a", "#57412f", "#9b958a", "#e9e4d8"];

function seeded(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => { h += 0x6d2b79f5; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const r1 = (n: number) => Math.round(n * 10) / 10;
type P = [number, number];
const poly = (pts: P[]) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}z`;

/** The whole window as an SVG file. With `live` its panes light up from the middle outward. */
export function figureGlass({ slug, female = false, role = "" }: Figure, live = false): string {
  const rnd = seeded(slug), pick = <T,>(l: T[]) => l[Math.floor(rnd() * l.length)], out: string[] = [];
  const pane = (d: string, fill: string, step = 0) => out.push(`<path class="d${Math.min(9, step)}" fill="${fill}" d="${d}"/>`);
  const lead = (d: string, w = 5) => out.push(`<path class="d5" fill="none" stroke-width="${w}" d="${d}"/>`);

  /* behind them: rays from the ground, an arcade of rings, or quarries of plain glass */
  const back = pick(role === "k" ? [ROSE, DUSK, NIGHT, SUN] : role === "p" ? [NIGHT, SKY, SUN, SEA] : [NIGHT, SKY, DUSK, SUN, LEAF, SEA, ROSE, STONE]);
  const way = Math.floor(rnd() * 4), cx = 300, cy = way === 0 ? 700 : 300;
  if (way < 2) {
    const n = 11 + Math.floor(rnd() * 7), off = rnd() * 0.4, rings = way ? [0, 190, 300, 420, 1100] : [0, 330, 520, 1300];
    for (let k = rings.length - 1; k > 0; k--) for (let i = 0; i < n; i++) {
      const span = Math.PI * (way ? 2 : 1.16), from = way ? off : Math.PI * 0.92 + off * 0.1, turn = way && k % 2 ? 0.5 : 0;
      const a = from + ((i + turn) / n) * span, b = from + ((i + 1 + turn) / n) * span, p = (g: number, r: number): P => [cx + Math.cos(g) * r, cy + Math.sin(g) * r];
      const [r0, r] = [rings[k - 1], rings[k]];
      pane(`M${p(a, r0).map(r1).join(" ")}L${p(a, r).map(r1).join(" ")}A${r} ${r} 0 0 1 ${p(b, r).map(r1).join(" ")}L${p(b, r0).map(r1).join(" ")}${r0 ? `A${r0} ${r0} 0 0 0 ${p(a, r0).map(r1).join(" ")}` : ""}z`, back[(i * (k % 2 ? 1 : 3) + k) % back.length], k + 2);
    }
  } else if (way === 2) {
    const w = 100 + Math.floor(rnd() * 3) * 25, h = w * 1.3;
    for (let y = -h; y < 860; y += h / 2) for (let x = (Math.round((y / h) * 2) % 2 ? w / 2 : 0) - w; x < 700; x += w) pane(poly([[x, y], [x + w / 2, y + h / 2], [x, y + h], [x - w / 2, y + h / 2]]), back[Math.floor(rnd() * back.length)], Math.floor(Math.hypot(x - 300, y - 300) / 90));
  } else {
    const hills = pick([LEAF, STONE, SUN, DUSK]), sky = back === hills ? NIGHT : back;
    const edge = Array.from({ length: 9 }, (_, i): P => [i * 82 - 28 + (rnd() - 0.5) * 34, i * 82 - 28 + (rnd() - 0.5) * 34]);
    for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) { const mid = 170 + ((i * 7) % 3) * 40, x = (e: P, y: number) => e[0] + ((e[1] - e[0]) * y) / 500, [y0, y1] = k ? [mid, 520] : [-10, mid]; pane(poly([[x(edge[i], y0), y0], [x(edge[i + 1], y0), y0], [x(edge[i + 1], y1), y1], [x(edge[i], y1), y1]]), sky[(i * 3 + k) % sky.length], Math.abs(i - 4) + 1 + k); }
    if (rnd() < 0.6) { const sx = pick([110, 490]); pane(`M${sx - 62} 150a62 62 0 1 0 124 0a62 62 0 1 0 -124 0z`, sky === NIGHT ? "#f6efdc" : "#ffc53a", 4); lead(`M${sx} 88v124M${sx - 62} 150h124`, 4); }
    let y = 430 + rnd() * 50;
    for (let k = 0; k < 3; k++) { const l = y + rnd() * 60, m = y - 50 - rnd() * 50, rr = y + rnd() * 60; for (const [i, [a, b]] of ([[-20, 210], [210, 400], [400, 620]] as P[]).entries()) { const at = (x: number) => (x < 300 ? l + ((m - l) * (x + 20)) / 320 : m + ((rr - m) * (x - 300)) / 320); pane(poly([[a, at(a)], [b, at(b)], [b, 820], [a, 820]]), hills[(k + i) % hills.length], 3 + k); } y += 90; }
  }
  if (back === NIGHT && way !== 0) for (let i = 0; i < 6; i++) { const x = i % 2 ? 60 + rnd() * 110 : 430 + rnd() * 110, y = 70 + rnd() * 360, r = 15 + rnd() * 16, q = r * 0.3; pane(poly([[x, y - r], [x + q, y - q], [x + r, y], [x + q, y + q], [x, y + r], [x - q, y + q], [x - r, y], [x - q, y - q]]), pick(["#fff1cf", "#ffc53a", "#ffdf8a"]), 6); }

  /* the ground */
  const ground = pick([SUN, LEAF, STONE, ROSE]);
  pane(poly([[-20, 722], [190, 700], [230, 820], [-20, 820]]), ground[2], 4); pane(poly([[190, 700], [420, 706], [380, 820], [230, 820]]), ground[0], 3); pane(poly([[420, 706], [620, 726], [620, 820], [380, 820]]), ground[1], 4);

  /* the robe and the mantle over it */
  const [mantle, robe] = role === "l" ? ([["#1f2f9c", "#2f51c4", "#141f70"], ["#ffffff", "#f1ead8", "#ddd3ba"]] as [string[], string[]]) : role === "k" ? pick([ROBES[0], ROBES[3], ROBES[1]]) : pick(ROBES);
  const w = (female ? 92 : 108) + rnd() * 16, hem = (female ? 176 : 158) + rnd() * 26, top = 322;
  pane(poly([[300 - w * 0.55, top - 8], [300 + w * 0.55, top - 8], [300 + hem * 0.62, 760], [300 - hem * 0.62, 760]]), robe[0], 1);
  pane(poly([[300, top + 60], [300 + w * 0.5, top], [300 + hem * 0.6, 760], [300 + 14, 760]]), robe[1], 1);
  pane(poly([[300 - w * 0.62, 540], [300 + w * 0.7, 520], [300 + hem * 0.62, 760], [300 - hem * 0.62, 760]]), robe[2], 2);
  lead(`M300 ${top + 40}L${300 + (rnd() - 0.5) * 30} 760`);
  const side = rnd() < 0.5 ? 1 : -1, X = (x: number) => 300 + side * x;
  pane(poly([[X(-w * 0.34), top - 22], [X(-w), top + 26], [X(-hem * 0.98), 690], [X(-hem), 764], [X(-hem * 0.5), 764], [X(-w * 0.4), 560]]), mantle[0], 2);
  pane(poly([[X(-w), top + 26], [X(-w * 1.12), 470], [X(-hem * 0.98), 690], [X(-hem * 0.55), 600], [X(-w * 0.5), 440]]), mantle[2], 3);
  pane(poly([[X(w * 0.34), top - 22], [X(w), top + 26], [X(w * 1.05), 480], [X(w * 0.2), 560], [X(-w * 0.5), 440], [X(-w * 0.3), top - 10]]), mantle[1], 2);
  pane(poly([[X(w * 1.05), 480], [X(hem * 0.95), 764], [X(hem * 0.45), 764], [X(w * 0.2), 560]]), mantle[0], 3);
  if (role === "l") pane(poly([[X(-w * 0.86), 520], [X(w * 0.95), 520], [X(w * 1.0), 556], [X(-w * 0.94), 556]]), "#ffc53a", 3);

  /* head: hair or a veil, and no face */
  const skin = pick(SKIN), hair = pick(HAIR), y = 246;
  if (female) {
    const veil = pick([robe, mantle, ROBES[1][0], ROBES[7][0]]);
    pane(`M300 ${y - 88}C${300 - 88} ${y - 88} ${300 - 92} ${y} ${300 - w * 0.8} ${top + 60}L${300 + w * 0.8} ${top + 60}C392 ${y} 388 ${y - 88} 300 ${y - 88}z`, veil[0], 1);
    lead(`M300 ${y - 88}V${y - 50}M${300 - 74} ${y - 10}L${300 - 44} ${y}M${300 + 74} ${y - 10}L${300 + 44} ${y}`);
    pane(`M300 ${y - 54}c30 0 46 24 44 54c-2 34 -22 58 -44 58s-42 -24 -44 -58c-2 -30 14 -54 44 -54z`, skin, 0);
  } else {
    const wrap = rnd() < 0.45 && role !== "k";
    pane(`M300 ${y - 78}c44 0 66 30 62 74c-3 34 -14 56 -26 74h-72c-12 -18 -23 -40 -26 -74c-4 -44 18 -74 62 -74z`, wrap ? robe[1] : hair, 1);
    pane(`M300 ${y - 46}c28 0 43 22 41 50c-2 34 -21 60 -41 60s-39 -26 -41 -60c-2 -28 13 -50 41 -50z`, skin, 0);
    if (rnd() < 0.72) pane(`M${300 - 41} ${y + 12}c14 14 26 8 41 8s27 6 41 -8c2 46 -16 86 -41 86s-43 -40 -41 -86z`, hair, 1);
    if (wrap) lead(`M${300 - 58} ${y - 34}Q300 ${y - 62} ${300 + 58} ${y - 34}`);
  }

  /* what they are known by */
  if (role === "k") { const c = y - (female ? 80 : 70); pane(poly([[238, c + 26], [230, c - 34], [262, c - 8], [300, c - 50], [338, c - 8], [370, c - 34], [362, c + 26]]), "#ffc53a", 0); pane(`M290 ${c}l10 -14l10 14l-10 14z`, "#b2171b", 0); }
  if (role === "p") { const sx = X(-16), sy = 486; pane(poly([[sx - 74, sy - 34], [sx + 74, sy - 50], [sx + 80, sy + 26], [sx - 68, sy + 44]]), "#fff1cf", 1); pane(poly([[sx - 94, sy - 44], [sx - 70, sy - 46], [sx - 62, sy + 54], [sx - 86, sy + 56]]), "#d98a1a", 1); pane(poly([[sx + 70, sy - 62], [sx + 94, sy - 64], [sx + 102, sy + 36], [sx + 78, sy + 38]]), "#d98a1a", 1); lead(`M${sx - 44} ${sy - 12}l92 -11M${sx - 42} ${sy + 10}l92 -11`, 4); }
  if (role === "a") { const nx = X(w * 0.9), ny = 470; pane(poly([[nx - 60, ny], [nx + 60, ny - 6], [nx + 74, ny + 150], [nx, ny + 190], [nx - 72, ny + 150]]), "#16939a", 2); lead(`M${nx - 60} ${ny + 50}L${nx + 66} ${ny + 46}M${nx - 68} ${ny + 104}L${nx + 72} ${ny + 98}M${nx - 26} ${ny - 2}L${nx - 34} ${ny + 172}M${nx + 22} ${ny - 4}L${nx + 32} ${ny + 172}`, 4); pane(`M${nx - 34} ${ny + 76}q26 -30 56 0l22 -18v36l-22 -18q-30 30 -56 0z`, "#ffc53a", 2); }
  if (!role && !female && rnd() < 0.42) { const sx = X(w * 1.08); out.push(`<path class="d3" fill="none" stroke-width="22" stroke-linecap="round" d="M${r1(sx)} ${rnd() < 0.5 ? 330 : 360}V752"/><path class="d3" fill="none" stroke="#8a5630" stroke-width="12" stroke-linecap="round" d="M${r1(sx)} 350V750"/>`); }
  if (!role && female && rnd() < 0.42) { const jx = X(w * 0.74), jy = 470; pane(`M${r1(jx - 26)} ${jy - 58}h52l-8 26c40 16 44 78 14 104h-64c-30 -26 -26 -88 14 -104z`, pick(["#d98a1a", "#b9470f", "#5cc0bf"]), 2); lead(`M${r1(jx - 46)} ${jy + 14}h92`, 4); }

  const move = live ? `<style>@media(prefers-reduced-motion:no-preference){path[class]{animation:l .9s cubic-bezier(.2,.7,.3,1) both}${Array.from({ length: 10 }, (_, i) => `.d${i}{animation-delay:${i * 75}ms}`).join("")}@keyframes l{from{opacity:.06}}}</style>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">${move}<path fill="#0d0b0a" d="M0 0h600v800H0z"/><g stroke="#0d0b0a" stroke-width="5" stroke-linejoin="round">${out.join("")}</g></svg>`;
}
