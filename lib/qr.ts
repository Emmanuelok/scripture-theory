/* ──────────────────────────────────────────────────────────────────
   A QR code, drawn here, so no outside service ever learns which page
   somebody is sharing. Byte mode, medium error correction, up to 213
   letters: enough for any address on this site.

   Follows ISO/IEC 18004. tests/qr.test.ts reads the codes back.
────────────────────────────────────────────────────────────────── */

/** For versions 1 to 10 at level M: error-correction words in a block, and the number of blocks. */
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
const BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const MOST = 10;

function modules(version: number): number {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (version >= 7) n -= 36;
  }
  return n;
}
const allWords = (v: number) => Math.floor(modules(v) / 8);
const dataWords = (v: number) => allWords(v) - ECC[v] * BLOCKS[v];

function times(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}
function divisor(degree: number): number[] {
  const out = Array<number>(degree - 1).fill(0).concat(1);
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      out[j] = times(out[j], root);
      if (j + 1 < degree) out[j] ^= out[j + 1];
    }
    root = times(root, 2);
  }
  return out;
}
function remainder(data: number[], by: number[]): number[] {
  const out = by.map(() => 0);
  for (const b of data) {
    const f = b ^ (out.shift() as number);
    out.push(0);
    by.forEach((c, i) => (out[i] ^= times(c, f)));
  }
  return out;
}

function alignment(version: number): number[] {
  if (version === 1) return [];
  const n = Math.floor(version / 7) + 2;
  const step = Math.ceil((version * 4 + 4) / (n * 2 - 2)) * 2;
  const out = [6];
  for (let at = version * 4 + 10; out.length < n; at -= step) out.splice(1, 0, at);
  return out;
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Rows of dark (true) and light (false) squares, without the quiet edge. */
export function qrCode(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)];
  let version = 1;
  while (version <= MOST && 4 + (version < 10 ? 8 : 16) + bytes.length * 8 > dataWords(version) * 8) version++;
  if (version > MOST) throw new Error("Too long for a code.");

  // the words
  const bits: number[] = [];
  const put = (v: number, n: number) => { for (let i = n - 1; i >= 0; i--) bits.push((v >>> i) & 1); };
  put(4, 4);
  put(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((b) => put(b, 8));
  const room = dataWords(version) * 8;
  put(0, Math.min(4, room - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < room; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // in blocks, each with its own correction
  const blocks = BLOCKS[version], ecc = ECC[version], raw = allWords(version);
  const short = blocks - (raw % blocks), shortLen = Math.floor(raw / blocks);
  const by = divisor(ecc);
  const all: number[][] = [];
  for (let i = 0, k = 0; i < blocks; i++) {
    const part = data.slice(k, k + shortLen - ecc + (i < short ? 0 : 1));
    k += part.length;
    const check = remainder(part, by);
    if (i < short) part.push(-1);
    all.push(part.concat(check));
  }
  const words: number[] = [];
  for (let i = 0; i < all[0].length; i++) for (const b of all) if (b[i] !== -1) words.push(b[i]);

  // the drawing
  const size = version * 4 + 17;
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => { grid[y][x] = dark; fixed[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const al = alignment(version);
  al.forEach((x, i) => al.forEach((y, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }));
  const format = (mask: number) => {
    const d = mask; // level M is 00
    let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412, bit = (i: number) => ((b >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  format(0);
  if (version >= 7) {
    let r = version;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (version << 12) | r;
    for (let i = 0; i < 18; i++) {
      const dark = ((b >>> i) & 1) === 1, x = size - 11 + (i % 3), y = Math.floor(i / 3);
      set(x, y, dark); set(y, x, dark);
    }
  }
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let n = 0; n < size; n++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - n : n;
      if (!fixed[y][x] && i < words.length * 8) { grid[y][x] = ((words[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
    }
  }

  // the mask that reads most easily
  const flip = (m: number) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[m](x, y)) grid[y][x] = !grid[y][x]; };
  let best = 0, least = Infinity;
  for (let m = 0; m < 8; m++) {
    flip(m); format(m);
    const p = penalty(grid);
    if (p < least) { least = p; best = m; }
    flip(m);
  }
  flip(best); format(best);
  return grid;
}

function penalty(g: boolean[][]): number {
  const n = g.length;
  let out = 0, dark = 0;
  const line = (get: (i: number) => boolean) => {
    let run = 1, s = "";
    for (let i = 0; i < n; i++) {
      s += get(i) ? "1" : "0";
      if (i && get(i) === get(i - 1)) { run++; if (run === 5) out += 3; else if (run > 5) out++; } else run = 1;
    }
    for (let i = s.indexOf("1011101"); i >= 0; i = s.indexOf("1011101", i + 1)) {
      const before = s.slice(Math.max(0, i - 4), i), after = s.slice(i + 7, i + 11);
      if (!before.includes("1")) out += 40;
      if (!after.includes("1")) out += 40;
    }
  };
  for (let y = 0; y < n; y++) line((x) => g[y][x]);
  for (let x = 0; x < n; x++) line((y) => g[y][x]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (g[y][x]) dark++;
    if (x && y && g[y][x] === g[y - 1][x] && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x - 1]) out += 3;
  }
  return out + Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
}

/** The code as one SVG path, a unit to a square. */
export function qrPath(text: string): { d: string; size: number } {
  const g = qrCode(text);
  let d = "";
  g.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      let w = 1;
      while (row[x + w]) w++;
      d += `M${x} ${y}h${w}v1h-${w}z`;
      x += w;
    }
  });
  return { d, size: g.length };
}
