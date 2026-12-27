import { describe, expect, it, vi, afterEach } from "vitest";
import { categoryById } from "@/data/prayer-categories";
import { prayerOf } from "@/data/situation-prayers";
import { prayerFor } from "@/lib/prayer-intelligence";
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

describe("reading what the ministries write", () => {
  it.each([
    ["Cross torn down and churches destroyed in Myanmar", "Soldiers burned three house churches.", "MM", "persecution"],
    ["Christian in Somalia beaten and hospitalized", "NAIROBI, Kenya (Example News) – A new convert was attacked by his cousins.", "SO", "persecution"],
    ["Twenty-year-old church demolished in India", "", "IN", "persecution"],
    ["House churches grow in Iran", "", "IR", "gospel"],
  ])("%s", (title, say, iso, kind) => { expect(whereOf(title, say)?.iso).toBe(iso); expect(kindOf(title, say, iso, true)).toBe(kind); });
  it("gives a report about the whole world to no one country", () => expect(whereOf("Christians worldwide expect persecution at Christmas", "In the United States, homes are full of lights.")).toBeNull());
  it("does not read the place a report was sent from as the place it is about", () => expect(whereOf("Families flee after threats", "JUBA, South Sudan (Example News) – Two families have left Sudan.")?.iso).toBe("SD"));
  it("takes the first country of a list", () => expect(whereOf("Floods across Paraguay, Brazil and Ecuador")?.iso).toBe("PY"));
});

describe("choosing the prayer", () => {
  const pick = (kind: string, title: string) => prayerFor(categoryById(kind)!, title, null).subId;
  it("does not speak of fighting where there is only danger of it", () => {
    expect(pick("war", "Finland says aircraft entered its airspace")).toBe("war-tension");
    expect(pick("war", "Airstrike kills nine as tensions rise")).not.toBe("war-tension");
    expect(prayerOf("war", "Finland", "war-tension")).toContain("keep Finland from war");
  });
  it("prays for shade in a heatwave, not for rescue teams", () => expect(prayerOf("disaster", "Bolivia", pick("disaster", "Heatwave in Bolivia"))).toContain("this heat"));
  it("knows a building from a person", () => { expect(pick("persecution", "Churches destroyed before Christmas")).toBe("persec-church-attack"); expect(pick("persecution", "Pastor injured in attack")).toBe("persec-attack"); });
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
  it("leads with what happened to people, not with a film about it", () => {
    const out = gather([r("Attacks kill nine across Ukraine", 5), r("Ice rink reopens under nets in Ukraine after drone attacks", 1, "B", "https://news.example/video/2")], [], now);
    expect(out[0].title).toBe("Attacks kill nine across Ukraine"); expect(out[0].at).toBe(at(1));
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
  it("puts a drought that reaches many countries where its middle is, in plain words", async () => {
    vi.stubGlobal("fetch", async (u: string | URL) => {
      if (!String(u).includes("gdacs")) throw new Error("no answer");
      return Response.json({ features: [{ geometry: { coordinates: [31.2, 8.4] }, properties: { eventtype: "DR", alertlevel: "Orange", country: "Kenya, South Sudan, Uganda", affectedcountries: [{ iso2: "KE" }, { iso2: "SS" }, { iso2: "UG" }], severitydata: { severitytext: "Medium impact for agricultural drought in 765904 km2" }, datemodified: new Date().toISOString().slice(0, 19), url: { report: "https://www.gdacs.org/x" } } }] });
    });
    vi.resetModules();
    const { worldNow } = await import("@/lib/server/world-now"), [one] = (await worldNow()).situations;
    expect(one).toMatchObject({ iso: "SS", title: "Drought in South Sudan and 2 other countries", say: "765,904 square kilometres of farmland are affected. Orange alert." });
    expect(one.prayer).toContain("send rain to South Sudan");
  });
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
