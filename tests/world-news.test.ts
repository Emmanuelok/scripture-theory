import { describe, expect, it, vi, afterEach } from "vitest";
import { gather, kindOf, whereOf, type Report } from "@/lib/world-news";

/* Our own made-up headlines, in the way newspapers write them. */
const LINES: [string, string, string | null][] = [
  ["Earthquake of magnitude 6.8 strikes Papua New Guinea", "PG", "disaster"],
  ["Pastor and six worshippers killed in Plateau State, Nigeria", "NG", "persecution"],
  ["Three converts sentenced to ten years in Iran", "IR", "persecution"],
  ["Cholera spreads through camps in Sudan", "SD", "disease"],
  ["Hunger grows in northern Kenya after third failed rain", "KE", "famine"],
  ["Russian attacks kill thirteen across Ukraine", "UA", "war"],
  ["Israeli fire kills four people in Gaza", "PS", "israel"],
  ["Dozens drown as migrant boat sinks off Tunisia", "TN", "loss"],
  ["Stadium crush in Cameroon leaves many dead", "CM", "loss"],
  ["New Testament finished in a village language of Togo", "TG", "gospel"],
  ["Voters choose a new president in Ghana", "GH", "leaders"],
  ["Ghana reach World Cup final", "GH", null],
];
describe("reading a headline", () => {
  it.each(LINES)("%s", (title, iso, kind) => {
    expect(whereOf(title)?.iso).toBe(iso);
    expect(kindOf(title, "", iso)).toBe(kind);
  });
  it("does not take a person's name for a country", () => expect(whereOf("Malik wins the vote")).toBeNull());
});

describe("gathering", () => {
  const now = Date.UTC(2026, 11, 27, 12), at = (h: number) => now - h * 3_600_000;
  const r = (title: string, h: number, source = "A", link = title): Report => ({ title, link, source, at: at(h) });
  it("tells one need in one country once, with the newest line first", () => {
    const out = gather([r("Floods hit Peru", 9), r("Floods in Peru leave thousands without homes", 2, "B"), r("Floods hit Peru", 9, "C", "same words")], [], now);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "PE-disaster", title: "Floods in Peru leave thousands without homes" });
    expect(out[0].reports).toHaveLength(2);
  });
  it("leaves old news out", () => expect(gather([r("Floods hit Peru", 24 * 5)], [], now)).toHaveLength(0));
  it("goes round the world, not one corner of it", () => {
    const out = gather([r("War in Sudan", 1), r("War in Mali", 1), r("War in Somalia", 1), r("Floods hit Peru", 3), r("Earthquake strikes Nepal", 3)], [], now);
    expect(new Set(out.slice(0, 3).map((s) => s.region)).size).toBe(3);
  });
});

describe("asking the feeds", () => {
  afterEach(() => vi.unstubAllGlobals());
  const rss = (items: [string, string][]) => `<?xml version="1.0"?><rss><channel>${items.map(([t, l]) => `<item><title>${t}</title><link>${l}</link><pubDate>${new Date(Date.now() - 3_600_000).toUTCString()}</pubDate><description>Said &lt;b&gt;plainly&lt;/b&gt;.</description></item>`).join("")}</channel></rss>`;
  it("carries on when some of them do not answer, and drops links that are not links", async () => {
    vi.stubGlobal("fetch", async (u: string | URL) => {
      if (String(u).includes("bbci")) return new Response(rss([["Floods hit Peru", "https://news.example/1"], ["Earthquake strikes Nepal", "javascript:alert(1)"]]));
      if (String(u).includes("gdacs")) return Response.json({ features: [{ geometry: { coordinates: [125.5, 7.1] }, properties: { eventtype: "EQ", alertlevel: "Red", country: "Philippines", affectedcountries: [{ iso2: "PH" }], datemodified: new Date().toISOString().slice(0, 19), url: { report: "https://www.gdacs.org/x" } } }] });
      throw new Error("no answer");
    });
    const { worldNow } = await import("@/lib/server/world-now"), w = await worldNow();
    expect(w.situations.map((s) => s.id).sort()).toEqual(["PE-disaster", "PH-disaster"]);
    expect(w.heard.find((h) => h.source === "NPR")!.n).toBe(-1);
    const peru = w.situations.find((s) => s.iso === "PE")!;
    expect(peru.say).toBe("Said plainly.");
    expect(peru.lat).toBeLessThan(0); expect(peru.points.length).toBeGreaterThan(1); expect(peru.verses[0].text.length).toBeGreaterThan(20); expect(peru.prayer).toContain("Peru");
    expect(w.situations.find((s) => s.iso === "PH")).toMatchObject({ lat: 7.1, lng: 125.5 });
  });
});
