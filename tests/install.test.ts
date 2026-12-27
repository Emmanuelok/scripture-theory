import { describe, expect, it } from "vitest";
import { countVisit, mayAsk, type Visits } from "@/lib/install";

const visit = (days: string[], perDay: number) => days.reduce((v, d) => { for (let i = 0; i < perDay; i++) v = countVisit(v, d); return v; }, { days: [], pages: 0 } as Visits);

describe("the home screen offer", () => {
  it("waits until somebody has come back on three days and opened a dozen pages", () => {
    expect(mayAsk(visit(["d1"], 40), "/today")).toBe(false);
    expect(mayAsk(visit(["d1", "d2"], 20), "/today")).toBe(false);
    expect(mayAsk(visit(["d1", "d2", "d3"], 2), "/today")).toBe(false);
    expect(mayAsk(visit(["d1", "d2", "d3"], 4), "/today")).toBe(true);
  });
  it("never comes over reading, prayer or a bedside, and never twice", () => {
    const v = visit(["d1", "d2", "d3"], 10);
    for (const path of ["/bedside", "/leave", "/two-tongues", "/every-tongue", "/every-tongue/ABCDE", "/bible/john/3", "/verse/john/3/16", "/pray", "/hours", "/lament", "/heal", "/secret-place", "/examen", "/gospel"]) expect(mayAsk(v, path), path).toBe(false);
    expect(mayAsk({ ...v, asked: "2026-12-27" }, "/today")).toBe(false);
  });
});
