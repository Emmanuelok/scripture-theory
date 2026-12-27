import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CARD_COLOURS, CARD_TEMPLATES } from "@/lib/card/options";
import { isRightToLeft, needsShaping, shape } from "@/lib/card/shaped";
import { versePictures } from "@/lib/pictures";

describe("verse cards", () => {
  it("always finds a window that is really there", () => {
    for (const [ref, words] of [
      ["Psalms 23", "The LORD is my shepherd; I shall not want."],
      ["John 8", "I am the light of the world."],
      ["Obadiah 1", "This is the vision of Obadiah."],
      ["Philemon 1", ""],
      ["Nowhere 9", ""],
    ]) {
      const all = versePictures(ref, words);
      expect(new Set(all).size).toBe(all.length);
      for (const w of all) expect(existsSync(path.join(process.cwd(), "public", "glass", `${w}.svg`)), `${ref}: ${w}`).toBe(true);
    }
    expect(versePictures("Psalms 23", "")[0]).toBe("shepherd");
  });

  it("knows which writing must be set by a real text engine", () => {
    expect(needsShaping("لِأَنَّهُ هَكَذَا أَحَبَّ ٱللهُ")).toBe(true);
    expect(isRightToLeft("زیرا خدا")).toBe(true);
    expect(needsShaping("परमेश्वर ने संसार")).toBe(true);
    expect(needsShaping("bẹ́ẹ̀ gẹ́ẹ́")).toBe(true);
    expect(needsShaping("For God so loved the world")).toBe(false);
    expect(needsShaping("Na sɛdeɛ Onyankopɔn dɔɔ ewiase nie")).toBe(false);
  });

  it("sets Arabic inside the box it was given", async () => {
    const set = await shape("لِأَنَّهُ هَكَذَا أَحَبَّ ٱللهُ ٱلْعَالَمَ حَتَّى بَذَلَ ٱبْنَهُ ٱلْوَحِيدَ", { width: 900, height: 330, most: 96, scale: 0.88 }, "#1c1714", "center");
    expect(set.width).toBeGreaterThan(300);
    expect(set.width).toBeLessThanOrEqual(900);
    expect(set.height).toBeLessThanOrEqual(345);
  });

  it("keeps the names old links use", () => {
    expect(CARD_TEMPLATES.map((t) => t.id)).toEqual(["minimal", "classic", "sunrise", "aurora", "banner", "quiet"]);
    expect(CARD_COLOURS.map((c) => c.id)).toEqual(["light", "dark", "sepia", "midnight", "olive", "dawn"]);
  });
});
