import { describe, expect, it } from "vitest";
import { inEnglish, tidyMeaning, waysOfSaying } from "@/lib/word-gloss";

describe("a Hebrew or Greek word in English", () => {
  it("sets the small words aside and adds the rest together", () => {
    expect(waysOfSaying([["his loving devotion", 44], ["loving devotion", 31], ["kindness", 24], ["of the kindness", 6]])).toEqual([["loving devotion", 75], ["kindness", 30]]);
  });
  it("falls back on the dictionary where English has no word", () => {
    expect(inEnglish("brother: male-sibling", [["of the", 3]])).toBe("brother");
    expect(tidyMeaning("to trust (in)")).toBe("to trust");
  });
});
