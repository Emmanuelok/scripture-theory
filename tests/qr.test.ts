import { describe, expect, it } from "vitest";
import { qrCode, qrPath } from "@/lib/qr";

/** Reads a code back the way a camera does, without the damage: format, mask, zigzag, blocks. Versions 1 to 6. */
function read(g: boolean[][]): string {
  const n = g.length, version = (n - 17) / 4;
  const ecc = [0, 10, 16, 26, 18, 24, 16][version], blocks = [0, 1, 1, 1, 2, 2, 4][version];
  let f = 0;
  const spots: [number, number][] = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  spots.forEach(([x, y], i) => { if (g[y][x]) f |= 1 << i; });
  f ^= 0x5412;
  expect(f >> 13, "level M").toBe(0);
  const mask = (f >> 10) & 7;
  const flips = [(x: number, y: number) => (x + y) % 2, (_: number, y: number) => y % 2, (x: number) => x % 3, (x: number, y: number) => (x + y) % 3,
    (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3),
    (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2][mask];
  const align = version > 1 ? n - 7 : -9;
  const fixed = (x: number, y: number) => (x < 9 && y < 9) || (x > n - 9 && y < 9) || (x < 9 && y > n - 9) || x === 6 || y === 6 || (Math.abs(x - align) <= 2 && Math.abs(y - align) <= 2);
  const bits: number[] = [];
  for (let right = n - 1, up = true; right >= 1; right -= 2, up = !up) {
    if (right === 6) right = 5;
    for (let i = 0; i < n; i++) for (const x of [right, right - 1]) {
      const y = up ? n - 1 - i : i;
      if (!fixed(x, y)) bits.push(Number(g[y][x] !== (flips(x, y) === 0)));
    }
  }
  const words = Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0));
  const each = Math.floor(words.length / blocks) - ecc;
  const data = Array.from({ length: blocks }, (_, b) => Array.from({ length: each }, (_, i) => words[i * blocks + b])).flat();
  const all = data.map((w) => w.toString(2).padStart(8, "0")).join("");
  expect(all.slice(0, 4)).toBe("0100");
  const len = parseInt(all.slice(4, 12), 2);
  return new TextDecoder().decode(Uint8Array.from({ length: len }, (_, i) => parseInt(all.slice(12 + i * 8, 20 + i * 8), 2)));
}

describe("the QR code we draw", () => {
  it("says what it was given", () => {
    for (const t of ["A", "https://example.org/every-tongue/K7QPM", "https://web-production-e91dadb0.up.railway.app/every-tongue/K7QPM", "ɛ ɔ 圣经", "x".repeat(100)]) expect(read(qrCode(t))).toBe(t);
  });
  it("refuses what is too long, and draws one path", () => {
    expect(() => qrCode("y".repeat(300))).toThrow();
    const { d, size } = qrPath("hello");
    expect(size).toBe(21);
    expect(d.startsWith("M0 0h7v1h-7z")).toBe(true);
  });
});
