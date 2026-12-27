import { expect, it } from "vitest";
import { nations } from "@/data/nations";
import * as persecuted from "@/data/persecuted";

it("knows the flag of every country a page can show", () => {
  const known = new Set(nations.map((n) => n.iso.toLowerCase()));
  const shown = JSON.stringify(persecuted).match(/"iso":"[A-Za-z]{2}"/g)?.map((x) => x.slice(7, 9).toLowerCase()) ?? [];
  expect(shown.length).toBeGreaterThan(5);
  expect(shown.filter((iso) => !known.has(iso))).toEqual([]);
});
