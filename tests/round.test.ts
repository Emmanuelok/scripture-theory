import { describe, expect, it } from "vitest";
import centres from "@/data/nation-centres.json";
import { NATION_CYCLE_LENGTH, nations, rotationCycleDay, todaysNation } from "@/data/nations";
import { dayFile, nextDay, roundOn } from "@/lib/round";

const day = (n: number) => new Date(Date.UTC(2026, 11, 27, 12) + n * 86_400_000);
describe("one country a day", () => {
  it("prays for every country once, then starts again", () => {
    const { day: at } = roundOn(day(0), NATION_CYCLE_LENGTH), first = 1 - at;
    const round = Array.from({ length: NATION_CYCLE_LENGTH }, (_, i) => todaysNation(day(first + i)).iso);
    expect(new Set(round).size).toBe(nations.length);
    expect(todaysNation(day(first + NATION_CYCLE_LENGTH)).iso).toBe(round[0]);
    expect(roundOn(day(first + NATION_CYCLE_LENGTH), NATION_CYCLE_LENGTH)).toMatchObject({ day: 1, number: roundOn(day(0), NATION_CYCLE_LENGTH).number + 1 });
  });
  it("agrees with the day the rest of the site shows", () => {
    for (const n of [0, 1, 100, 243, 300]) expect(roundOn(day(n), NATION_CYCLE_LENGTH).day).toBe(rotationCycleDay(day(n)));
  });
  it("finds the next day of any country", () => {
    nations.forEach((c, place) => expect(todaysNation(nextDay(place, day(0), nations.length).date).iso).toBe(c.iso));
    expect(nextDay(roundOn(day(0), nations.length).day - 1, day(0), nations.length).in).toBe(0);
  });
  it("knows where every country is", () => { for (const n of nations) expect(centres, n.name).toHaveProperty(n.iso); });
  it("writes a calendar file a phone can read", () => {
    const f = dayFile("Côte d'Ivoire, West", "CI", day(1), "https://example.org");
    expect(f).toContain("DTSTART;VALUE=DATE:20261228\r\n"); expect(f).toContain("SUMMARY:Pray for Côte d'Ivoire\\, West"); expect(f).toContain("URL:https://example.org/pray/nations/ci");
  });
});
