#!/usr/bin/env python3
"""The Bible lands as one window: every place named in the Bible gets the piece of glass around it.

    python3 scripts/atlas/glass.py NATURAL_EARTH_DIR

NATURAL_EARTH_DIR holds geojson/ne_10m_{land,minor_islands,lakes,rivers_lake_centerlines}.geojson of
github.com/nvkelso/natural-earth-vector (public domain). The places come from
data/bibles/study/places-of.json.br (OpenBible.info, CC BY 4.0). No modern border is drawn.

Writes public/atlas/glass.json, and glass-near and glass-close for looking closer. Units: thousandths of a degree, Mercator, y down.
"""
import json, math, random, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.spatial import Voronoi, cKDTree
from shapely import STRtree, make_valid, set_precision
from shapely.geometry import GeometryCollection, LineString, MultiPolygon, Point, Polygon, box, shape
from shapely.ops import unary_union

ROOT, NE = Path(__file__).resolve().parents[2], Path(sys.argv[1])
random.seed(7)
places = json.loads(subprocess.run(["node", "-e", "process.stdout.write(require('zlib').brotliDecompressSync(require('fs').readFileSync(process.argv[1])))", str(ROOT / "data/bibles/study/places-of.json.br")], capture_output=True, check=True).stdout)
W, S, E, N = -11.0, 9.0, 71.0, 50.0
U = 1000
my = lambda lat: -math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))
frame = box(W, my(N), E, my(S))

def project(g):
    if g.geom_type == "Polygon": return Polygon([(x, my(max(-80, min(80, y)))) for x, y, *_ in g.exterior.coords], [[(x, my(y)) for x, y, *_ in r.coords] for r in g.interiors])
    if g.geom_type == "MultiPolygon": return MultiPolygon([project(p) for p in g.geoms])
    if g.geom_type == "LineString": return LineString([(x, my(y)) for x, y, *_ in g.coords])
    return unary_union([project(p) for p in g.geoms])

load = lambda f: json.loads((NE / f"ne_10m_{f}.geojson").read_text())["features"]
area = box(W - 1, S - 1, E + 1, N + 1)
def clip(fs):
    out = []
    for f in fs:
        g = shape(f["geometry"])
        if not g.intersects(area): continue
        g = make_valid(g).intersection(area)
        if not g.is_empty: out.append(project(g))
    return out
core = box(33.6, my(34.6), 37.4, my(29.2))
raw = make_valid(unary_union(clip(load("land")) + clip(load("minor_islands"))))
fine = raw.intersection(core).simplify(0.002)
rough = raw.difference(core).simplify(0.018)
land = make_valid(unary_union([fine, rough.buffer(0.0005)])).intersection(frame)
NATURAL = {"Dead Sea", "Sea of Galilee", "Lake Tiberias", "Lake Van", "Van Gölü", "Lake Urmia", "Daryacheh-ye Orumiyeh", "Tuz Gölü", "Lake Tuz"}
lakes = [(f["properties"].get("name_en") or f["properties"].get("name"), g) for f in load("lakes") if (f["properties"].get("name") in NATURAL or f["properties"].get("name_en") in NATURAL) for g in clip([f])]
print("lakes", [n for n, _ in lakes])
water = unary_union([g for _, g in lakes])
RIVERS = {"Jordan": "Jordan", "Nile": "Nile", "Euphrates": "Euphrates", "Tigris": "Tigris", "Al Furat": "Euphrates", "Dicle": "Tigris", "Firat": "Euphrates", "Shatt al Arab": "Euphrates", "Rosetta Branch": "Nile", "Damietta Branch": "Nile", "An Nil (Nile)": "Nile", "El Bahr el Abyad": None}
rivers = []
for f in load("rivers_lake_centerlines"):
    p = f["properties"]; nm = p.get("name_en") or p.get("name") or ""
    if any(k in f"{p.get('name')} {p.get('name_en')}" for k in ("Jordan", "Nile", "Euphrates", "Tigris", "Firat", "Dicle", "Shatt al")):
        for g in clip([f]):
            g = g.intersection(frame).simplify(0.004)
            for l in getattr(g, "geoms", [g]):
                if l.geom_type == "LineString": rivers.append(l)
print("rivers", len(rivers))

# ── the pieces ──────────────────────────────────────────────────────
order = sorted((i for i, p in enumerate(places) if p.get("x")), key=lambda i: -len(places[i]["v"]))
at = {i: (places[i]["x"][0], my(places[i]["x"][1])) for i in order}
inside = [i for i in order if W < at[i][0] < E and frame.bounds[1] < at[i][1] < frame.bounds[3]]
def spaced(gap):
    got, pts = [], []
    for i in inside:
        p = at[i]
        if pts and cKDTree(pts).query(p)[0] < gap(p): continue
        got.append(i); pts.append(p)
    return got
heart = lambda p: 34 < p[0] < 36.6 and my(33.6) < p[1] < my(30.6)
TIERS = [spaced(lambda p: 0.62 if heart(p) else 1.25), spaced(lambda p: 0.115 if heart(p) else 0.4), spaced(lambda p: 0.0065)]
LAND = ["#6fae35", "#f2c552", "#f3e2b0", "#d98a3a", "#3f8f45", "#e6b23c", "#a9c95a", "#c4622d"]
def fillers(seeds, zone, gap, jitter=0.33):
    """Plain glass for the land between, so no pane is a country wide."""
    tree, out = cKDTree(seeds), []
    x0, y0, x1, y1 = zone.bounds; r = 0; y = y0
    while y < y1:
        x = x0 + (gap / 2 if r % 2 else 0)
        while x < x1:
            p = (x + (random.random() - .5) * gap * jitter * 2, y + (random.random() - .5) * gap * jitter * 2)
            if tree.query(p)[0] > gap * .72 and zone.contains(Point(p)): out.append(p)
            x += gap
        y += gap * .87; r += 1
    return out
def cells(seeds, zone):
    far = 400; pts = np.array(list(seeds) + [(-far, -far), (far, -far), (far, far), (-far, far)])
    v = Voronoi(pts); out = []
    for i in range(len(seeds)):
        reg = v.regions[v.point_region[i]]
        if -1 in reg or not reg: out.append(None); continue
        g = Polygon(v.vertices[reg]).intersection(zone)
        out.append(g if not g.is_empty else None)
    return out
def rings(g, least):
    out = []
    for p in getattr(g, "geoms", [g]):
        if p.geom_type != "Polygon" or p.area < least: continue
        for r in [p.exterior, *p.interiors]:
            c = [(round(x * U), round(y * U)) for x, y in r.coords][:-1]
            c = [q for k, q in enumerate(c) if q != c[k - 1]]
            if len(c) < 3: continue
            flat = [c[0][0], c[0][1]]
            for a, b in zip(c, c[1:]): flat += [b[0] - a[0], b[1] - a[1]]
            out.append(flat)
    return out
def paint(gs, n):
    tree, colour = STRtree(gs), [-1] * len(gs)
    for i in sorted(range(len(gs)), key=lambda i: -gs[i].area):
        near = {colour[j] for j in tree.query(gs[i], predicate="intersects") if j != i}
        free = [c for c in range(n) if c not in near]
        colour[i] = random.choice(free or list(range(n)))
    return colour
dry = land.difference(water)
tiers = []
for t, chosen in enumerate(TIERS):
    seeds = [at[i] for i in chosen]
    extra = fillers(seeds, dry, [3.4, 2.2, 2.0][t])
    gs = cells(seeds + extra, dry); keep = [(k, g) for k, g in enumerate(gs) if g is not None]
    colour = paint([g for _, g in keep], len(LAND))
    out = [[chosen[k] if k < len(chosen) else -1, colour[n], *rings(g, [2e-3, 2e-4, 4e-6][t])] for n, (k, g) in enumerate(keep)]
    out = [o for o in out if len(o) > 2]
    print("tier", t, len(chosen), "places,", len(extra), "plain,", len(out), "panes")
    tiers.append(out)
seaside = frame.difference(land)
ss = fillers([(0, 0)], frame, 3.1)
sea = [[c, *rings(g, 1e-2)] for g, c in [(g, random.randrange(4)) for g in cells(ss, frame) if g is not None]]
glass = {
    "box": [round(frame.bounds[k] * U) for k in range(4)], "land": LAND, "tiers": tiers, "sea": sea,
    "lakes": [r for _, g in lakes for r in rings(g.simplify(0.002), 1e-6)],
    "rivers": [[v for k, (x, y) in enumerate(l.coords) for v in ((round(x * U), round(y * U)) if k == 0 else (round(x * U) - round(l.coords[k - 1][0] * U), round(y * U) - round(l.coords[k - 1][1] * U)))] for l in rivers],
    "coast": [r for g in getattr(land, "geoms", [land]) if g.area > 0.004 for r in rings(g, 0.0005)],
}
for name, value in (("glass", {**glass, "tiers": [tiers[0]]}), ("glass-near", tiers[1]), ("glass-close", tiers[2])):
    p = ROOT / f"public/atlas/{name}.json"
    p.write_text(json.dumps(value, separators=(",", ":")))
    print(name, p.stat().st_size, "bytes")
