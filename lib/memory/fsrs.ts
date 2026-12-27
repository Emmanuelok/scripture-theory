/* ──────────────────────────────────────────────────────────────────
   When to say a passage again.

   This is FSRS 6, the open method for timing reviews, with its published
   default numbers (github.com/open-spaced-repetition, MIT licence). It keeps
   two numbers for each passage: `s`, the days until the chance of
   remembering falls to nine in ten, and `d`, how hard the passage is, from
   1 to 10. No text and no names go in, and nothing leaves the device.
   tests/fsrs.test.ts checks it against the makers' own test figures.
────────────────────────────────────────────────────────────────── */

/** 1 forgot, 2 hard, 3 good, 4 easy. */
export type Rating = 1 | 2 | 3 | 4;
export type Strength = { s: number; d: number };

const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const DECAY = -W[20], FACTOR = 0.9 ** (1 / DECAY) - 1;
/** Never longer than this between two reviews: a passage is for saying, not only for keeping. */
export const LONGEST = 365;

const hold = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const firstD = (g: Rating) => W[4] - Math.exp(W[5] * (g - 1)) + 1;

/** The chance of remembering now, from 0 to 1, some days after the last time. */
export const recall = (s: number, days: number) => (1 + (FACTOR * Math.max(0, days)) / s) ** DECAY;
/** Whole days until the next time, to keep nine in ten. */
export const wait = (s: number, longest = LONGEST) => hold(Math.round((s / FACTOR) * (0.9 ** (1 / DECAY) - 1)), 1, longest);

export function review(was: Strength | null, days: number, g: Rating): Strength {
  if (!was) return { s: W[g - 1], d: hold(firstD(g), 1, 10) };
  const { s, d } = was;
  const moved = d + (-(W[6] * (g - 3)) * (10 - d)) / 9;
  const nextD = hold(W[7] * firstD(4) + (1 - W[7]) * moved, 1, 10);
  if (days < 1) {
    // the same day again
    const more = Math.exp(W[17] * (g - 3 + W[18])) * s ** -W[19];
    return { s: Math.max(0.001, s * (g > 1 ? Math.max(1, more) : more)), d: nextD };
  }
  const r = recall(s, days);
  const nextS = g === 1
    ? Math.min(W[11] * d ** -W[12] * ((s + 1) ** W[13] - 1) * Math.exp((1 - r) * W[14]), s / Math.exp(W[17] * W[18]))
    : s * (1 + Math.exp(W[8]) * (11 - d) * s ** -W[9] * (Math.exp((1 - r) * W[10]) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  return { s: Math.max(0.001, nextS), d: nextD };
}
