"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { LEAD, NIGHT_LAND, NIGHT_SEA, paneColours } from "@/lib/glass-map";
import type { Feature, FeatureCollection, MultiLineString } from "geojson";
import type { Topology, GeometryObject as TopoGeometryObject } from "topojson-specification";
import { PRAYER_CATEGORIES, categoryById } from "@/data/prayer-categories";

export type PrayerDot = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  description: string | null;
  categoryId: string;
  lat: number;
  lng: number;
  placeName: string;
};

type Props = {
  stories: PrayerDot[];
  onSelect: (dot: PrayerDot) => void;
};

// Render width is constant; the height is computed from the projection.
const WIDTH = 1000;
const HEIGHT = 500;

export default function WorldMap({ stories, onSelect }: Props) {
  const [topo, setTopo] = useState<Topology | null>(null);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeFilter, setActiveFilter] = useState<string | "all">("all");
  const [hoverId, setHoverId] = useState<string | null>(null);

  // Load the Natural Earth TopoJSON exactly once per page lifecycle.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/world-topojson")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data && data.type === "Topology") setTopo(data as Topology);
        else setError("Map data unavailable");
      })
      .catch((e) => {
        if (!cancelled) setError(String(e));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Compose the projection once, fitted to the SVG viewport.
  const projection: GeoProjection = useMemo(
    () => geoNaturalEarth1().scale(180).translate([WIDTH / 2, HEIGHT / 2]),
    []
  );
  const path = useMemo(() => geoPath(projection), [projection]);

  // Country polygons (light) and clean borders (darker).
  const countries: FeatureCollection | null = useMemo(() => {
    if (!topo) return null;
    return feature(topo, topo.objects.countries as TopoGeometryObject) as unknown as FeatureCollection;
  }, [topo]);

  const panes = useMemo(() => (topo ? paneColours(topo, NIGHT_LAND) : []), [topo]);

  const borders: MultiLineString | null = useMemo(() => {
    if (!topo) return null;
    return mesh(topo, topo.objects.countries as TopoGeometryObject, (a, b) => a !== b) as unknown as MultiLineString;
  }, [topo]);

  const filtered = useMemo(
    () =>
      activeFilter === "all"
        ? stories
        : stories.filter((s) => s.categoryId === activeFilter),
    [stories, activeFilter]
  );

  function projectDot(d: PrayerDot): { x: number; y: number } | null {
    const p = projection([d.lng, d.lat]);
    if (!p) return null;
    return { x: p[0], y: p[1] };
  }

  // Cluster overlapping dots so they don't all stack.
  const placedDots = useMemo(() => {
    const out: { dot: PrayerDot; x: number; y: number }[] = [];
    for (const d of filtered) {
      const p = projectDot(d);
      if (!p) continue;
      out.push({ dot: d, x: p.x, y: p.y });
    }
    return out;
  }, [filtered, projection]);

  const usedCategories = useMemo(() => {
    const ids = new Set(stories.map((s) => s.categoryId));
    return PRAYER_CATEGORIES.filter((c) => ids.has(c.id));
  }, [stories]);

  return (
    <div className="space-y-4">
      {/* Category filter — a rail on a phone, wrapping on wider screens */}
      {stories.length > 0 && (
        <div
          role="group"
          aria-label="Filter by what to pray for"
          className="scrollbar-none -mx-5 flex gap-1.5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            aria-pressed={activeFilter === "all"}
            className={`chip min-h-[40px] shrink-0 !px-4 ${activeFilter === "all" ? "chip-active" : ""}`}
          >
            All <span className="tabular opacity-70">{stories.length}</span>
          </button>
          {usedCategories.map((c) => {
            const count = stories.filter((s) => s.categoryId === c.id).length;
            const on = activeFilter === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveFilter(c.id)}
                aria-pressed={on}
                className={`chip min-h-[40px] shrink-0 !px-4 ${on ? "chip-active" : ""}`}
              >
                <span aria-hidden>{c.emoji}</span>
                {c.label} <span className="tabular opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Map */}
      <div
        ref={containerRef}
        className="card relative overflow-hidden"
      >
        {!topo && !error && <MapLoading />}
        {error && <MapError message={error} />}
        {topo && countries && (
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="w-full h-auto block"
            role="img"
            aria-label="World map of stories calling for prayer"
          >
            {/* Ocean background */}
            <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={NIGHT_SEA} />

            {/* Land — every country */}
            <g className="countries">
              {(countries.features as Feature[]).map((f, i) => (
                <path
                  key={i}
                  d={path(f as Feature) ?? undefined}
                  fill={panes[i]}
                  stroke={LEAD}
                  strokeWidth={1.1}
                  strokeLinejoin="round"
                />
              ))}
            </g>

            {/* Crisp country borders */}
            {borders && (
              <path
                d={path(borders) ?? undefined}
                fill="none"
                stroke={LEAD}
                strokeWidth={1.1}
                strokeLinejoin="round"
              />
            )}

            {/* Prayer dots */}
            <g className="dots">
              {placedDots.map(({ dot, x, y }) => {
                const cat = categoryById(dot.categoryId);
                const isHover = hoverId === dot.id;
                return (
                  <g
                    key={dot.id}
                    transform={`translate(${x},${y})`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoverId(dot.id)}
                    onMouseLeave={() => setHoverId(null)}
                    onClick={() => onSelect(dot)}
                  >
                    {/* Pulse halo */}
                    <circle
                      r={isHover ? 12 : 8}
                      fill="#ffc53a"
                      opacity={0.25}
                      className="transition-all"
                    >
                      <animate
                        attributeName="r"
                        values="5;10;5"
                        dur="2.6s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.45;0.05;0.45"
                        dur="2.6s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Solid center */}
                    <circle
                      r={isHover ? 5 : 3.8}
                      fill="#ffc53a"
                      stroke={LEAD}
                      strokeWidth={1.2}
                      className="transition-all"
                    />
                    <title>
                      {cat?.emoji ?? "🔥"} {dot.placeName} — {dot.title}
                    </title>
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>

      {stories.length > 0 && (
        <p className="text-center text-xs leading-relaxed text-ink-500" role="status">
          {`${placedDots.length} prayer point${placedDots.length === 1 ? "" : "s"} across the world. Tap a dot to read the story and pray.`}
        </p>
      )}

      {/* The same stories as a list — easier than small dots on a phone, and reachable by keyboard */}
      {filtered.length > 0 && <StoryList stories={filtered} onSelect={onSelect} />}
    </div>
  );
}

function StoryList({ stories, onSelect }: { stories: PrayerDot[]; onSelect: (dot: PrayerDot) => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? stories : stories.slice(0, 8);
  return (
    <section aria-label="Stories to pray for" className="pt-4">
      <h2 className="font-display text-3xl text-ink-900 md:text-4xl">Pray through them one by one</h2>
      <ul className="mt-4 grid gap-2 md:grid-cols-2">
        {shown.map((dot) => {
          const cat = categoryById(dot.categoryId);
          return (
            <li key={dot.id}>
              <button
                type="button"
                onClick={() => onSelect(dot)}
                className="card card-hover group flex h-full w-full items-start gap-3 !rounded-2xl p-4 text-left"
              >
                <span aria-hidden className="mt-0.5 shrink-0 text-lg leading-none">
                  {cat?.emoji ?? "🔥"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium text-flame-700">
                    {dot.placeName}
                    {cat && <span className="text-ink-500"> · {cat.label}</span>}
                  </span>
                  <span className="mt-1 line-clamp-2 font-serif text-[1.05rem] leading-snug text-ink-900 group-hover:text-flame-700">
                    {dot.title}
                  </span>
                  <span className="mt-1 block truncate text-xs text-ink-500">{dot.source}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {stories.length > shown.length && (
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setAll(true)} className="btn btn-outline btn-sm min-h-[40px]">
            Show all {stories.length}
          </button>
        </div>
      )}
    </section>
  );
}

function MapLoading() {
  return (
    <div className="skeleton aspect-[2/1] w-full !rounded-none" aria-busy="true">
      <span className="sr-only">Loading the world…</span>
    </div>
  );
}

function MapError({ message }: { message: string }) {
  return (
    <div className="flex aspect-[2/1] w-full items-center justify-center bg-flame-50 p-6 text-sm text-ink-800">
      <div className="max-w-md text-center">
        <div className="font-medium text-ink-900">Map data couldn't load.</div>
        <div className="mt-1 text-xs text-ink-600">{message}</div>
      </div>
    </div>
  );
}
