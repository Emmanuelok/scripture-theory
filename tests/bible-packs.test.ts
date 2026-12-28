import { createHash } from "node:crypto";
import { brotliCompressSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { BOOKS } from "../scripts/bible/canon.mjs";
import { pack, unpack } from "../scripts/bible/packs.mjs";

describe("edition archives", () => {
  const words = BOOKS.map((b) => b.id);
  const files = words.map((s) => brotliCompressSync(s));
  const digest = createHash("sha256").update(words.join("")).digest("hex");
  const bytes = pack(files);
  it("preserves all 66 compressed files in canon order", () => {
    expect(unpack(bytes, digest)).toEqual(files);
  });
  it("refuses incomplete, re-ordered, appended or unverified data", () => {
    expect(() => unpack(bytes.subarray(0, -1), digest)).toThrow();
    expect(() => unpack(pack([...files].reverse()), digest)).toThrow();
    expect(() => unpack(Buffer.concat([bytes, Buffer.from([1])]), digest)).toThrow();
    expect(() => unpack(bytes, "unknown")).toThrow();
  });
});
