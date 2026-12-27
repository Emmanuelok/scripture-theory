import { describe, expect, it } from "vitest";
import { eastersMeet, ETHIOPIAN_MONTHS, feastsCalendar, feastsOf, fromEthiopian, nextOf, pascha, toEthiopian } from "@/lib/church-years";

const iso = (d: Date) => d.toISOString().slice(0, 10);
describe("the Church's calendars", () => {
  it("finds Orthodox Easter", () => {
    // dates the churches published
    const known: Record<number, string> = { 2016: "2016-05-01", 2017: "2017-04-16", 2019: "2019-04-28", 2020: "2020-04-19", 2021: "2021-05-02", 2022: "2022-04-24", 2023: "2023-04-16", 2024: "2024-05-05", 2025: "2025-04-20", 2026: "2026-04-12", 2027: "2027-05-02" };
    for (const [y, d] of Object.entries(known)) expect(iso(pascha(Number(y))), y).toBe(d);
    for (let y = 1900; y < 2100; y++) expect(pascha(y).getUTCDay(), String(y)).toBe(0);
    expect([2016, 2017, 2024, 2025, 2026, 2027].filter(eastersMeet)).toEqual([2017, 2025]);
  });
  it("counts the Ethiopian days", () => {
    expect(iso(fromEthiopian(2000, 1, 1))).toBe("2007-09-12"); // the Ethiopian millennium
    expect(iso(fromEthiopian(2017, 1, 1))).toBe("2024-09-11");
    expect(iso(fromEthiopian(2016, 1, 1))).toBe("2023-09-12");
    expect(toEthiopian(new Date(Date.UTC(2026, 11, 27)))).toEqual({ year: 2019, month: 4, day: 18 });
    for (let n = 0; n < 3000; n++) { const d = new Date(Date.UTC(2020, 0, 1 + n)), e = toEthiopian(d); expect(iso(fromEthiopian(e.year, e.month, e.day))).toBe(iso(d)); expect(ETHIOPIAN_MONTHS[e.month - 1]).toBeDefined(); }
  });
  it("puts the fixed feasts on the days they are kept", () => {
    const on = (t: "orthodox" | "ethiopian", y: number, name: string) => feastsOf(t, y).filter((f) => f.name.startsWith(name)).map((f) => iso(f.date));
    expect(on("ethiopian", 2025, "Genna")).toEqual(["2025-01-07"]);
    expect(on("ethiopian", 2024, "Genna")).toEqual(["2024-01-07"]);
    expect(on("ethiopian", 2025, "Timkat")).toEqual(["2025-01-19"]);
    expect(on("ethiopian", 2024, "Timkat")).toEqual(["2024-01-20"]);
    expect(on("ethiopian", 2024, "Meskel")).toEqual(["2024-09-27"]);
    expect(on("orthodox", 2025, "The Nativity")).toEqual(["2025-01-07"]);
    expect(on("orthodox", 2026, "Theophany")).toEqual(["2026-01-19"]);
  });
  it("always has a next feast, and a file other calendars can open", () => {
    for (const t of ["western", "orthodox", "ethiopian"] as const) for (let n = 0; n < 400; n++) { const f = nextOf(t, new Date(Date.UTC(2026, 11, 27 + n, 12))); expect(f.in).toBeGreaterThanOrEqual(0); expect(f.in).toBeLessThan(200); }
    const ics = feastsCalendar(["western", "ethiopian"], new Date(Date.UTC(2026, 11, 27)));
    expect(ics).toContain("SUMMARY:Timkat");
    for (const l of ics.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    const uids = ics.match(/UID:.*/g)!;
    expect(new Set(uids).size).toBe(uids.length);
  });
});
