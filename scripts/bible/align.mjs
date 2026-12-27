// Finds how one Bible's verses line up with English numbering by comparing it
// with a second copy, in the same language, that is already numbered that way.
// Used once per edition; the outcome is written down in numbering/<ID>.txt and read
// by the build, so a build never guesses.
import { BOOKS } from "./canon.mjs";

const grams = (s, cjk) => {
  const t = s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
  if (cjk) { const c = [...t.replace(/[^\p{L}\p{N}]/gu, "")]; return new Set(c.map((x, i) => x + (c[i + 1] ?? ""))); }
  return new Set(t.match(/[\p{L}\p{N}]{3,}/gu) ?? []);
};
export function align(native, witness, prior, { cjk = false, bonus = 0.35 } = {}) {
  const df = new Map(); let N = 0;
  for (const b of BOOKS) for (const c of Object.values(witness.get(b.code)?.chapters ?? {})) for (const t of Object.values(c.v)) {
    N++; for (const w of grams(t, cjk)) df.set(w, (df.get(w) ?? 0) + 1);
  }
  const idf = (w) => Math.log((N + 1) / ((df.get(w) ?? 0) + 1));
  const result = new Map();
  for (const b of BOOKS) {
    const flat = (m) => Object.entries(m.get(b.code)?.chapters ?? {}).sort((x, y) => x[0] - y[0]).flatMap(([c, ch]) =>
      Object.entries(ch.v).sort((x, y) => x[0] - y[0]).filter(([, t]) => t).map(([v, t]) => ({ ref: `${b.code} ${c}:${v}`, g: grams(t, cjk) })));
    const P = flat(native), E = flat(witness);
    const n = P.length, m = E.length;
    if (!n || !m) continue;
    const wt = (s) => { let a = 0; for (const w of s) a += idf(w); return a; };
    for (const x of P) x.w = wt(x.g);
    for (const x of E) x.w = wt(x.g);
    const sim = (p, pw, e, ew) => { let s = 0; for (const w of p) if (e.has(w)) s += idf(w); return (2 * s) / (pw + ew + 1e-9); };
    const uni = (a, b) => { const g = new Set([...a.g, ...b.g]); return { g, w: wt(g) }; };
    const pri = P.map((p) => new Set(prior(p.ref)));
    const BAND = 45;
    const W = 2 * BAND + 3;
    const best = new Float64Array((n + 1) * W).fill(-1e9), back = new Int8Array((n + 1) * W);
    // follow the expected line, not the diagonal
    const pos = new Map(E.map((e, i) => [e.ref, i + 1]));
    const centre = [0]; for (let i = 1; i <= n; i++) { let c = centre[i - 1]; for (const r of pri[i - 1]) if (pos.has(r)) c = Math.max(c, pos.get(r)); centre.push(c); }
    const at = (i, j) => { const o = j - centre[i] + BAND + 1; return o < 0 || o >= W ? -1 : i * W + o; };
    for (let i = 0; i <= n; i++) for (let j = Math.max(0, centre[i] - BAND); j <= Math.min(m, centre[i] + BAND); j++) {
      const k = at(i, j); if (!i && !j) { best[k] = 0; continue; }
      let q = -1e9, w = 0;
      const go = (di, dj, s, code) => { if (i < di || j < dj) return; const f = at(i - di, j - dj); if (f < 0) return; const z = best[f] + s; if (z > q) { q = z; w = code; } };
      const pb = (pi, ej) => (pri[pi].has(E[ej].ref) ? bonus : 0);
      if (i && j) go(1, 1, sim(P[i - 1].g, P[i - 1].w, E[j - 1].g, E[j - 1].w) + pb(i - 1, j - 1), 1);
      go(1, 0, i && pri[i - 1].size === 0 ? bonus : 0, 2); go(0, 1, 0, 3);
      if (i && j > 1) { const u = uni(E[j - 1], E[j - 2]); go(1, 2, 1.6 * sim(P[i - 1].g, P[i - 1].w, u.g, u.w) - 0.15 + (pb(i - 1, j - 1) + pb(i - 1, j - 2)), 4); }
      if (i > 1 && j) { const u = uni(P[i - 1], P[i - 2]); go(2, 1, 1.6 * sim(u.g, u.w, E[j - 1].g, E[j - 1].w) - 0.15 + (pb(i - 1, j - 1) + pb(i - 2, j - 1)), 5); }
      best[k] = q; back[k] = w;
    }
    let i = n, j = m;
    if (at(n, m) < 0 || best[at(n, m)] < -1e8) throw new Error(`${b.code}: no path`);
    while (i || j) {
      const w = back[at(i, j)];
      if (w === 1) { result.set(P[i - 1].ref, [E[j - 1].ref]); i--; j--; }
      else if (w === 2) { result.set(P[i - 1].ref, []); i--; }
      else if (w === 3) j--;
      else if (w === 4) { result.set(P[i - 1].ref, [E[j - 2].ref, E[j - 1].ref]); i--; j -= 2; }
      else { result.set(P[i - 1].ref, [E[j - 1].ref]); result.set(P[i - 2].ref, [E[j - 1].ref]); i -= 2; j--; }
    }
  }
  return result;
}
