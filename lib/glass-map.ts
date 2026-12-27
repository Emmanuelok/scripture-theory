import { neighbors } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";

/** The lead between the panes, on both maps. */
export const LEAD = "#0d0b0a";

/** Daylight glass for the Bible lands: field, wheat, sand and clay, over a deep sea. */
export const LAND_GLASS = ["#6fae35", "#f2c552", "#f3e2b0", "#d98a3a", "#3f8f45", "#e6b23c", "#a9c95a"];
export const SEA_GLASS = "#1b4f9c";

/** Night glass for the praying map, so the gold points are the brightest things on it. */
export const NIGHT_LAND = ["#2a4aa8", "#1f7f8c", "#22397f", "#2f63b8", "#176673", "#3a3f95"];
export const NIGHT_SEA = "#10193a";

/** One colour for each country, never the same as a neighbour's, like panes in a window. */
export function paneColours(topo: Topology, palette: string[]): string[] {
  const { geometries } = topo.objects.countries as GeometryCollection;
  const next = neighbors(geometries);
  const chosen: number[] = [];
  geometries.forEach((_, i) => {
    const taken = new Set(next[i].map((n) => chosen[n]).filter((n) => n !== undefined));
    let pick = i % palette.length;
    for (let k = 0; k < palette.length && taken.has(pick); k++) pick = (pick + 1) % palette.length;
    chosen[i] = pick;
  });
  return chosen.map((n) => palette[n]);
}
