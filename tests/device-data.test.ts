import { afterEach, describe, expect, it, vi } from "vitest";
import { collectDeviceData, eraseDeviceData, restoreDeviceData } from "@/lib/device-data";
import { loadSlots, removeSlot, slotStorageKeys } from "@/lib/slots";

function browser(entries: Record<string, string>) {
  const make = (e: Record<string, string>) => {
    const m = new Map(Object.entries(e));
    return {
      map: m,
      get length() {
        return m.size;
      },
      key: (i: number) => [...m.keys()][i] ?? null,
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
  };
  const local = make(entries);
  const sess = make({ "st-plan-reading": "1", unrelated: "1" });
  const caches = new Set(["st-kept-books", "pages"]);
  vi.stubGlobal("window", {
    localStorage: local,
    sessionStorage: sess,
    caches: { keys: async () => [...caches], delete: async (n: string) => caches.delete(n) },
    dispatchEvent: () => true,
  });
  return { local: local.map, session: sess.map, caches };
}
afterEach(() => vi.unstubAllGlobals());

const CHILD = "s_child_1";
const household = () => ({
  "scripture-theory-slots": JSON.stringify([
    { id: "default", name: "Me", createdAt: "x" },
    { id: CHILD, name: "Child", createdAt: "x" },
    { id: "s_other_2", name: "Other", createdAt: "x" },
  ]),
  "scripture-theory-active-slot": CHILD,
  "scripture-theory-profile": "mine",
  "scripture-theory-profile:s_other_2": "other",
  ...Object.fromEntries(
    ["profile", "progress", "plan-starts", "custom-plans", "bible-marks", "bible-read", "last-read", "firstdays", "recents", "recent-searches",
      "sermon-draft", "glossary-known", "active-cohort", "something-new"].map((k) => [`scripture-theory-${k}:${CHILD}`, "theirs"])
  ),
  [`scripture-theory-sync-prefs:${CHILD}`]: JSON.stringify({ enabled: false, userId: "user-c" }),
  "scripture-theory-sync-vault:user-c": "key",
  "scripture-theory-sync-vault:user-me": "key",
  "scripture-theory-theme": "dark",
});

describe("Removing a household member", () => {
  it("leaves nothing of theirs on the device, and touches nobody else's", () => {
    const { local } = browser(household());
    expect(slotStorageKeys(CHILD).length).toBe(15);
    expect(removeSlot(CHILD)).toBe("user-c");
    expect([...local.keys()].filter((k) => k.includes(CHILD) || k.includes("user-c"))).toEqual([]);
    expect([...local.values()].some((v) => v === "theirs" || v.includes(CHILD))).toBe(false);
    expect(local.get("scripture-theory-profile")).toBe("mine");
    expect(local.get("scripture-theory-profile:s_other_2")).toBe("other");
    expect(local.get("scripture-theory-sync-vault:user-me")).toBe("key");
    expect(local.get("scripture-theory-active-slot")).toBe("default");
    expect(loadSlots().map((s) => s.id)).toEqual(["default", "s_other_2"]);
  });
  it("never removes the first person this way", () => {
    const { local } = browser(household());
    expect(removeSlot("default")).toBeNull();
    expect(local.get("scripture-theory-profile")).toBe("mine");
  });
});

describe("Backing up and erasing this device", () => {
  it("backs up everyone's records, and never the key to locked ones", () => {
    browser({ ...household(), "st-family-age": "5", "other-site": "x" });
    const saved = collectDeviceData();
    expect(saved[`scripture-theory-custom-plans:${CHILD}`]).toBe("theirs");
    expect(saved["st-family-age"]).toBe("5");
    expect(Object.keys(saved).some((k) => k.includes("vault") || k === "other-site")).toBe(false);
    const { local } = browser({});
    restoreDeviceData({ ...saved, "scripture-theory-sync-vault:x": "planted", "other-site": "planted", "st-family-age": 7 });
    expect(local.get("scripture-theory-profile")).toBe("mine");
    expect(local.has("scripture-theory-sync-vault:x") || local.has("other-site") || local.has("st-family-age")).toBe(false);
  });
  it("erases every key, the session's and the pages kept for offline", async () => {
    const b = browser({ ...household(), "st-family-age": "5", "other-site": "x" });
    await eraseDeviceData();
    expect([...b.local.keys()]).toEqual(["other-site"]);
    expect([...b.session.keys()]).toEqual(["unrelated"]);
    expect(b.caches.size).toBe(0);
  });
});
