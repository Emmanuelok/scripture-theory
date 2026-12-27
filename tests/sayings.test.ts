import { describe, expect, it } from "vitest";
import { SAYINGS } from "@/data/sayings";
import { sayingFor, verdict } from "@/lib/sayings";

describe("sayings that are not in the Bible", () => {
  it("are known in the ways people say them", () => {
    for (const s of SAYINGS) for (const w of [s.say, ...(s.also ?? [])]) expect(sayingFor(w, SAYINGS)?.id, w).toBe(s.id);
    expect(sayingFor("god helps them who help themself", SAYINGS)?.id).toBe("helps-themselves");
  });
  it("do not claim real verses", () => {
    for (const q of ["the love of money is the root of all evil", "for God so loved the world", "the truth will set you free", "Do unto others as you would have them do unto you", "trust in the LORD with all your heart", "judge not", "love your enemies"]) expect(sayingFor(q, SAYINGS), q).toBeNull();
  });
  it("needs more certainty for a few words", () => { expect(verdict(0.9, 4)).toBe("close"); expect(verdict(0.9, 9)).toBe("yes"); expect(verdict(0.4, 9)).toBe("unsure"); });
});
