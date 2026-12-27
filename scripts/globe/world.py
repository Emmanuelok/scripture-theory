#!/usr/bin/env python3
"""The world as a ball of glass: one pane for each country, and the sea in panes behind them.

    python3 scripts/globe/world.py NATURAL_EARTH_DIR

NATURAL_EARTH_DIR holds ne_50m_admin_0_countries.geojson of github.com/nvkelso/natural-earth-vector (public
domain). Shapes and borders are Natural Earth's. They show who runs a place, and take no side on who should.

Writes public/globe/world.json: { sea: [[tone, x, y, ...]], fine: [[iso, colour, x, y, ...rings]], coarse: [...] }.
Coordinates are hundredths of a degree, each step counted from the one before it. The large come first, so a
small country inside a large one is laid over it.
"""
import json, math, random, sys
from pathlib import Path
import numpy as np
import shapely
from scipy.spatial import SphericalVoronoi
from shapely.geometry import MultiPolygon, Point, Polygon, shape
from shapely.geometry.polygon import orient

ROOT, NE = Path(__file__).resolve().parents[2], Path(sys.argv[1])
random.seed(11)
# Places prayed for on their own day that Natural Earth draws as part of another country, or not at all: [x, y, how near a piece must be]
APART = {"GF": (-53.1, 4, 4), "GP": (-61.5, 16.2, .9), "MQ": (-61, 14.65, .7), "RE": (55.5, -21.1, 2), "YT": (45.15, -12.8, 1), "SJ": (17, 78.5, 12), "BQ": (-68.3, 12.2, .5), "GI": (-5.35, 36.14, 0), "TK": (-171.8, -9.2, 0), "CX": (105.6, -10.5, .6), "CC": (96.85, -12.17, .6)}
FROM = {"FR": ["GF", "GP", "MQ", "RE", "YT"], "NO": ["SJ"], "NL": ["BQ"], "AU": ["CX", "CC"]}

land = {}
label = {}
for f in json.loads((NE / "ne_50m_admin_0_countries.geojson").read_text())["features"]:
    p = f["properties"]; iso = p["ISO_A2_EH"] if p["ISO_A2_EH"] != "-99" else p["ADM0_A3"]
    if iso == "KAS": continue
    iso = {"SOL": "SO", "CYN": "CY"}.get(iso, iso)  # the list of nations prayed for (data/nations.ts) decides what has a pane of its own
    g = shape(f["geometry"]); parts = list(g.geoms) if g.geom_type == "MultiPolygon" else [g]
    for other in FROM.get(iso, []):
        x, y, near = APART[other]; mine = [q for q in parts if q.distance(Point(x, y)) <= near and q.centroid.distance(Point(x, y)) <= near + 3]
        if mine: land[other] = MultiPolygon(mine); label[other] = (x, y); parts = [q for q in parts if q not in mine]
    land[iso] = MultiPolygon(parts) if iso not in land else shapely.union(land[iso], MultiPolygon(parts)); label.setdefault(iso, (p["LABEL_X"], p["LABEL_Y"]))
for iso, (x, y, _) in APART.items(): label.setdefault(iso, (x, y))
isos = sorted(land)

def tier(tol, least):
    simple = shapely.coverage_simplify([shapely.make_valid(land[i]) for i in isos], tol)
    out = {}
    for iso, g in zip(isos, simple):
        polys = [q for q in (g.geoms if hasattr(g, "geoms") else [g]) if q.geom_type == "Polygon" and not q.is_empty]
        polys.sort(key=lambda q: -q.area)
        out[iso] = [orient(Polygon(q.exterior), -1) for i, q in enumerate(polys) if i == 0 or q.area * math.cos(math.radians(q.centroid.y)) > least]
    return out
fine, coarse = tier(.17, .05), tier(.55, .7)

# neighbours never share a colour
tree = shapely.STRtree([land[i] for i in isos]); colour = {}
for n, iso in sorted(enumerate(isos), key=lambda q: -land[q[1]].area):
    taken = {colour.get(isos[m]) for m in tree.query(land[iso].buffer(.4), predicate="intersects") if m != n}
    free = [c for c in range(6) if c not in taken] or [n % 6]
    colour[iso] = free[(n * 7) % len(free)]

def flat(ring):
    out, px, py = [], 0, 0
    pts = [(round(x * 100), round(max(-89.9, min(89.9, y)) * 100)) for x, y in list(ring.coords)[:-1]]
    for i, (x, y) in enumerate(pts):
        if i and (x, y) == pts[i - 1]: continue
        out += [x - px, y - py]; px, py = x, y
    return out
def pack(t):
    rows = []
    for iso in sorted(set(isos) | set(APART), key=lambda i: -land[i].area if i in land else 0):
        x, y = label[iso]
        rows.append([iso, colour.get(iso, 0), round(x * 100), round(y * 100), *[r for r in (flat(q.exterior) for q in t.get(iso, [])) if len(r) >= 6]])
    return rows

# the sea, in panes
N = 150; pts = []
for i in range(N):
    z = 1 - (2 * i + 1) / N; a = i * math.pi * (3 - math.sqrt(5)) + random.uniform(-.13, .13); z = max(-.995, min(.995, z + random.uniform(-.035, .035))); r = math.sqrt(1 - z * z)
    pts.append((r * math.cos(a), r * math.sin(a), z))
sv = SphericalVoronoi(np.array(pts), 1, np.zeros(3)); sv.sort_vertices_of_regions()
sea = []
for i, region in enumerate(sv.regions):
    ring = [(math.degrees(math.atan2(v[1], v[0])), math.degrees(math.asin(max(-1, min(1, v[2]))))) for v in sv.vertices[region]]
    # clockwise as seen from outside, so the inside is the inside
    c = np.array(pts[i]); a, b = sv.vertices[region[0]], sv.vertices[region[1]]
    if np.dot(np.cross(a - c, b - c), c) > 0: ring.reverse()
    sea.append([random.randrange(4), *[round(v * 100) for p in ring for v in p]])

out = ROOT / "public/globe/world.json"; out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"sea": sea, "fine": pack(fine), "coarse": pack(coarse)}, separators=(",", ":")))
(ROOT / "data/nation-centres.json").write_text(json.dumps({p[0]: [p[2] / 100, p[3] / 100] for p in pack(fine)}, separators=(",", ":")))
for n, t in (("fine", fine), ("coarse", coarse)): print(n, sum(len(q.exterior.coords) for l in t.values() for q in l), "points", sum(len(l) for l in t.values()), "pieces")
print(out.stat().st_size, "bytes", len(isos), "with a shape", [i for i in APART if i not in land])
