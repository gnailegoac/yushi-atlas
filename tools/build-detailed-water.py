"""Build on-demand 15 degree water tiles. Python 3.10+, pyshp 3.0.3, shapely 2.1.2.

    python tools/build-detailed-water.py [--cache DIRECTORY] [--terrain ETOPO_DIRECTORY]

Two canyon reaches use the GRWL simplified vector product V01.01.
Allen and Pavelsky (2018), https://doi.org/10.5281/zenodo.1297434 (CC BY 4.0).
Optional terrain checks use Pillow and the ETOPO 2022 15s TIFFs for N45E105
and N45W120. See attribution.txt alongside the tiles for sources and changes.

Natural Earth 1:10m, public domain, base and regional supplements:
https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-rivers-lake-centerlines/
https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/
https://www.naturalearthdata.com/about/terms-of-use/

Coordinates represent modern reference geography, not historical reconstructions.
Replace the coarse layer at high zoom. Do not draw both sets of vectors.
Each x-y.json covers [15*x-180, 90-15*y] at its northwestern corner.
r = [[importance (1..4), label, LineString coordinates], ...]
l = [[label, Polygon coordinates (exterior then holes)], ...]
Labels can be empty. The index lists non-empty cells. Fill lakes without a stroke
on clipped edges. Quantize before overlay to keep shared tile edges identical.
"""
import argparse
import hashlib
import json
import math
import re
import tempfile
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

import shapefile
from shapely import STRtree, LineString, Point, Polygon, box, make_valid, set_precision
from shapely.geometry import shape
from shapely.ops import substring

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "dist/assets/geo/water"
BASE = "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_"
SOURCES = {
    "lakes": "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a",
    "lakes_australia": "44c604c90ae459947b41f082973d58a7f0a1da61e9928ee89464ba7a8b00e00e",
    "lakes_europe": "c0b1f0da4dce6af3b27c49b3ed11a664d801ff3d140ca5b9814e7e85a35c1de1",
    "lakes_north_america": "96c824a2f2646ea8b16fe6711f7906ba690788a547f51e391654c8e94271ffba",
    "rivers_lake_centerlines": "ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38",
    "rivers_australia": "725ad2c6b5db36dfb467b6e901699c9efe9774f934e8b735a84482da4dfefac7",
    "rivers_europe": "c730ccb4cbe21c1f03d006de4032a0dc69ade342de941d10aa1facab59019dbf",
    "rivers_north_america": "7fbe85a2acbf1f3ef4361a16bb39677ad1ea86f888be1689f7a4caeafc7529e8",
}
GRID = .0001
GRWL = "GRWL_summaryStats_V01.01.zip"
SOURCES[GRWL] = "16830e5444d47d6ba74790613533b6a81b4036a15f3ad7a7066241da28f95306"
DAMS = re.compile(r"水库|水庫|reservoir|\bres\.|\bembalse|talsperre|stausee|водохранилище|\bdam\b|\bpresa\b|\bbarrage\b", re.I)
CANALS = re.compile(r"运河|運河|canal|kanal|csatorna|aqueduct|水庫|水库", re.I)
# These reservoirs have featurecla=Lake and no dam name or construction year.
ARTIFICIAL = {
    1159118983, 1159119001, 1159122817,  # 宿鸭湖、鸭河口、松花湖
    1159108013, 1159110583,              # Havasu, Granby
}
# NE uses the same transliteration for different rivers. Resolve these against
# the basin rather than displaying the first Chinese transliteration match.
RIVERS = {
    881: "无定河", 933: "融江", 955: "裕溪河", 1071: "沭河",
    1081: "环江—马莲河", 1085: "九龙江", 1086: "梅江—贡水",
}
LAKES = {
    1159114699: "泊湖", 1159115205: "斧头湖", 1159116233: "东洞庭湖",
    1159116473: "长荡湖", 1159117639: "阳澄湖", 1159118773: "骆马湖",
    1159117701: "东湖", 1159117733: "鲁湖", 1159118911: "汤逊湖",
}


def download(cache, name):
    if name == GRWL:
        file = cache / GRWL
        url = "https://zenodo.org/records/1297434/files/" + GRWL + "?download=1"
    else:
        file = cache / ("ne_10m_" + name + ".zip")
        url = BASE + name + ".zip"
    if not file.exists():
        request = urllib.request.Request(url, headers={"User-Agent": "Yushi-Atlas/1.0"})
        with urllib.request.urlopen(request, timeout=90) as response:
            data = response.read()
        if hashlib.sha256(data).hexdigest() != SOURCES[name]:
            raise ValueError("Unexpected source checksum: " + name)
        file.write_bytes(data)
    elif hashlib.sha256(file.read_bytes()).hexdigest() != SOURCES[name]:
        raise ValueError("Unexpected cache checksum: " + name)
    return file


def vertices(seq):
    if isinstance(seq[0], (float, int)):
        yield tuple(seq)
    else:
        for part in seq:
            yield from vertices(part)


def overview_labels(kind):
    # Recover existing editorial names from the unmodified source vertices which
    # survived simplification. Never add the coarser lines themselves to a tile.
    key = "window.GLOBE_" + kind
    regional = (ROOT / "dist/assets/geo/globe/hydro.js").read_text(encoding="utf-8")
    world = (ROOT / "dist/globe/world-physical.js").read_text(encoding="utf-8")
    decode = json.JSONDecoder().raw_decode
    local = decode(regional.split(key + "=", 1)[1])[0]["features"]
    other = decode(world.split(key + ".features.push(...", 1)[1])[0]
    return [{p: f["properties"] for f in group for p in vertices(f["geometry"]["coordinates"])}
            for group in (local, other)]


def lookup(points, labels):
    for digits, table in zip((4, 3), labels):
        match = Counter()
        for x, y in points:
            props = table.get((round(x, digits), round(y, digits)))
            if props:
                match[props["name"], props.get("hierarchy")] += 1
        # Adjacent features can share a single endpoint.
        if match:
            value, count = match.most_common(1)[0]
            if count >= 2:
                return value
    return "", None


def artificial_lake(p):
    names = " ".join(p.get(key) or "" for key in
                     ("name", "name_zh", "name_en", "name_alt", "name_ru", "name_fr", "name_es", "name_de"))
    return bool(p.get("dam_name") or (p.get("year") or 0) > 0 or DAMS.search(names)
                or p.get("ne_id") in ARTIFICIAL)


def pieces(geometry, kind):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for sub in geometry.geoms:
            yield from pieces(sub, kind)


def join_reaches(parts):
    # A few NE main stems contain digitizing breaks below a kilometre. Pin
    # adjacent endpoints to an existing vertex of the very same drainage.
    # Keep extra mouths, branches and lake-mediated reaches separate.
    lines = [list(part.coords) for part in parts]
    for i, line in enumerate(lines):
        for end in (0, -1):
            for previous in lines[:i]:
                nearest = min((previous[0], previous[-1]), key=lambda p: math.dist(line[end], p))
                if math.dist(line[end], nearest) < .0095:
                    line[end] = nearest
                    break
    for line in lines:
        yield LineString(line)


def records(reader, layer, labels, reservoirs):
    lake = layer.startswith("lakes")
    original = layer in ("lakes", "rivers_lake_centerlines")
    links = []
    named = {}
    reaches = defaultdict(list)
    for record in reader.iterShapeRecords():
        if not record.shape.shapeType:
            continue
        props = record.record.as_dict()
        kind = props["featurecla"]
        number = props.get("rivernum")
        if lake:
            if kind == "Reservoir" or artificial_lake(props):
                if original:
                    reservoirs.append(shape(record.shape.__geo_interface__))
                continue
            if kind not in ("Lake", "Alkaline Lake", "Lake (Intermittent)"):
                continue
        else:
            if original and kind == "Lake Centerline":
                links.append((number, shape(record.shape.__geo_interface__)))
                continue
            # NE also tags some modern canals as River. The existing Gharraf
            # Canal label identifies an old Tigris branch, retained by name.
            # https://jcoeduw.uobaghdad.edu.iq/index.php/journal/article/download/1336/1224/2339
            if kind not in ("River", "River (Intermittent)", "Intermittent River"):
                continue
            aliases = " ".join(props.get(k) or "" for k in ("name", "name_en", "name_zh"))
            if CANALS.search(aliases) and props.get("name") != "Gharraf Canal":
                continue
        name, level = lookup(record.shape.points, labels) if original else ("", None)
        if not name:
            name = (props.get("name_zh") or props.get("name") or "").strip()
            if original:
                name = LAKES.get(props.get("ne_id"), name) if lake else RIVERS.get(number, name)
        rank = props["scalerank"]
        if level is None:
            level = 1 if rank <= 2 else 2 if rank <= 4 else 3 if rank <= 7 else 4
        if "Intermittent" in kind:
            level = 4
        if original and not lake and name:
            named[number] = (name, level)
        if original and number == 582:
            # The combined Taihu outlet changes name at the Huangpu confluence.
            yield "黄浦江", level, LineString(record.shape.points[:12])
            yield "吴淞江", level, LineString(record.shape.points[11:])
            continue
        if original and number == 1071:
            # Omit the artificial eastward diversion into the New Shu River.
            yield name, level, LineString(record.shape.points[:81])
            continue
        geom = shape(record.shape.__geo_interface__)
        if not geom.is_valid:
            geom = make_valid(geom)
        for part in pieces(geom, "Polygon" if lake else "LineString"):
            if original and number in (1, 18, 95, 163, 270):
                reaches[number].append(part)
            else:
                yield name, level, part
    if links:
        # Natural Earth interrupts real rivers at reservoir shores. Include
        # their own connecting line only where removing an impoundment would
        # leave a hole, e.g. the Han River. Do not trace through natural lakes.
        tree = STRtree(reservoirs)
        for number, geom in links:
            if number in named:
                for part in pieces(geom, "LineString"):
                    middle = part.interpolate(.5, normalized=True)
                    if tree.query(middle, predicate="within").size:
                        if number in reaches:
                            reaches[number].append(part)
                        else:
                            yield (*named[number], part)
    for number, parts in reaches.items():
        for part in join_reaches(parts):
            yield (*named[number], part)


def clip(geom):
    x0, y0, x1, y1 = geom.bounds
    west, east = max(0, math.floor((180 + x0) / 15)), min(23, math.floor((180 + x1) / 15))
    north, south = max(0, math.floor((90 - y1) / 15)), min(11, math.floor((90 - y0) / 15))
    if west == east and north == south:
        yield (west, north), geom
        return
    for x in range(west, east + 1):
        for y in range(north, south + 1):
            lon, lat = x * 15 - 180, 90 - y * 15
            cell = box(lon, lat - 15, lon + 15, lat)
            cut = geom.intersection(cell, grid_size=GRID)
            for part in pieces(cut, geom.geom_type):
                yield (x, y), part


def coords(line):
    return [[round(lon, 4), round(lat, 4)] for lon, lat in line.coords]


def insert(tiles, name, level, part):
    for geom in pieces(set_precision(part, GRID), part.geom_type):
        for key, cut in clip(geom):
            if cut.geom_type == "Polygon":
                rings = [coords(r) for r in [cut.exterior, *cut.interiors]]
                tiles[key]["l"].append([name, rings])
            else:
                tiles[key]["r"].append([level, name, coords(cut)])


def encode(value):
    return json.dumps(value, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode()


def canyon_line(reader, ids):
    # Signed OBJECTIDs are in downstream order. GRWL splits short reaches
    # either side of tributaries and tile seams by about one Landsat pixel.
    pts = []
    for offset in ids:
        rec = reader.shapeRecord(abs(offset) - 1)
        if rec.record.OBJECTID != abs(offset) or rec.record.lakeFlag != 0:
            raise ValueError("Expected a natural GRWL river reach")
        part = rec.shape.points[::1 if offset > 0 else -1]
        if pts and math.dist(pts[-1], part[0]) > .001:
            raise ValueError(f"Disconnected GRWL reach: {offset}")
        pts.extend(part)
    return LineString(pts)


def check_terrain(folder, tile, region, before, after):
    import numpy as np
    from PIL import Image
    with Image.open(folder / f"ETOPO_2022_v1_15s_{tile}_surface.tif") as im:
        grid = np.array(im)
        west, north = im.tag_v2[33922][3:5]

    def score(line):
        # Sample about every 200 m. Measure excess elevation over the local
        # floor in a 4-pixel disk, not over a globally assumed river height.
        clipped = line.intersection(box(*region))
        xy = np.concatenate([np.asarray(g.segmentize(.002).coords) for g in pieces(clipped, "LineString")])
        x = ((xy[:, 0] - west) * 240).astype(int)
        y = ((north - xy[:, 1]) * 240).astype(int)
        low = np.min([grid[y+j, x+i] for i in range(-4, 5) for j in range(-4, 5) if i*i+j*j <= 16], axis=0)
        return np.percentile(grid[y, x] - low, 90)

    prior, updated = score(before), score(after)
    print(f"{tile} 90th percentile above valley floor: {prior:.1f} m -> {updated:.1f} m")
    if not updated < prior * .5:
        raise ValueError("Canyon correction does not follow the valley")


def replace_canyon(rows, name, anchors, survey, terrain, tile, region):
    # Select consecutive NE reaches by their surveyed endpoints, not array
    # offsets. Splice at actual intersections and retain both exterior ends.
    old = []
    parts = []
    for anchor, other in zip(anchors, anchors[1:]):
        row, = [r for r in rows if r[1] == name and
                [r[2][0], r[2][-1]] in ([anchor, other], [other, anchor])]
        part = row[2] if anchor == row[2][0] else row[2][::-1]
        if old and old[-1] != part[0]:
            raise ValueError(f"Disconnected original {name}")
        old.extend(part[1:] if old else part)
        parts.append(row)
    original = LineString(old)
    crossings = list(pieces(survey.intersection(original), "Point"))
    start, end = min(crossings, key=survey.project), max(crossings, key=survey.project)
    head = substring(original, 0, original.project(start))
    middle = substring(survey, survey.project(start), survey.project(end))
    tail = substring(original, original.project(end), original.length)
    line = LineString(coords(head) + coords(middle)[1:] + coords(tail)[1:])
    if not line.is_simple or list(line.coords[0]) != old[0] or list(line.coords[-1]) != old[-1]:
        raise ValueError(f"Invalid join for {name}")
    if terrain:
        check_terrain(terrain, tile, region, original, line)
    parts[0][2] = coords(line)
    for other in parts[1:]:
        rows.remove(other)
    return parts[0][2]


def canyons(cache, tiles, terrain):
    with shapefile.Reader(str(download(cache, GRWL))) as reader:
        yangtze = canyon_line(reader, [-11210,-11203,11179,-11183,-11192,11189,-11188,11171,11184,11197,11217])
        replace_canyon(tiles[19, 3]["r"], "长江", [[107.8462, 30.0], [112.4135, 30.0]], yangtze, terrain, "N45E105",
                       (108.05, 30.2, 111.24, 31.4))
        colorado = canyon_line(reader, [13166, 11557, -13162])
        rows = tiles[4, 3]["r"]
        main = replace_canyon(rows, "科罗拉多河", [[-111.4734, 36.9321], [-112.8814, 36.2804], [-113.6357, 35.8308]],
                              colorado, terrain, "N45W120", (-113.60, 35.6, -111.55, 36.94))
        # The Little Colorado enters from the southeast. Retain a common
        # vertex on both sides of the junction after coordinate quantization.
        tributary, = [r for r in rows if r[2][0] == [-111.802, 36.1907]]
        tributary[1] = "小科罗拉多河"
        mouth = Point(tributary[2][0])
        i = min(range(1, len(main)), key=lambda i: LineString(main[i-1:i+1]).distance(mouth))
        segment = LineString(main[i-1:i+1])
        if segment.distance(mouth) > .002:
            raise ValueError("Unexpected tributary gap")
        junction = [round(c, 4) for c in segment.interpolate(segment.project(mouth)).coords[0]]
        tributary[2][0] = junction
        if junction not in main[i-1:i+1]:
            main.insert(i, junction)


def validate(tiles, labels):
    for (x, y), tile in tiles.items():
        # An unnamed supplement can duplicate a main line, including in reverse.
        unique = {}
        for row in tile["r"]:
            level, name, line = row
            coords = tuple(map(tuple, line))
            key = min(coords, coords[::-1])
            if key not in unique or (name and not unique[key][1]):
                unique[key] = row
            if not (1 <= level <= 4 and len(line) >= 2):
                raise ValueError(f"Invalid river: {x}-{y} {name}")
        tile["r"] = list(unique.values())
        for name, rings in tile["l"]:
            if any(len(r) < 4 or r[0] != r[-1] for r in rings) or not Polygon(rings[0], rings[1:]).is_valid:
                raise ValueError(f"Invalid lake: {x}-{y} {name}")
        west, north = 15 * x - 180, 90 - 15 * y
        for records in tile.values():
            for record in records:
                for lon, lat in vertices(record[-1]):
                    if not (west <= lon <= west + 15 and north - 15 <= lat <= north):
                        raise ValueError(f"Bad clip: {x}-{y} {lon} {lat}")
    for key in ("r", "l"):
        old = {p["name"] for table in labels[key] for p in table.values()}
        names = {item[-2] for tile in tiles.values() for item in tile[key]}
        if old - names:
            raise ValueError(f"Missing overview labels: {sorted(old - names)}")
        total = sum(1 for tile in tiles.values() for item in tile[key] for _ in vertices(item[-1]))
        print(key, len(old), "original names retained,", total, "vertices")


def build(cache, dest, terrain):
    cache.mkdir(exist_ok=True, parents=True)
    labels = {tag: overview_labels(kind) for tag, kind in (("r", "RIVERS"), ("l", "LAKES"))}
    tiles = defaultdict(lambda: {"r": [], "l": []})
    reservoirs = []
    for layer in SOURCES:
        if layer == GRWL:
            continue
        count = 0
        with shapefile.Reader(str(download(cache, layer))) as reader:
            for name, level, part in records(reader, layer, labels[layer[0]], reservoirs):
                insert(tiles, name, level, part)
                count += 1
        print(layer, count, "paths", flush=True)
    canyons(cache, tiles, terrain)
    validate(tiles, labels)
    dest.mkdir(exist_ok=True, parents=True)
    index = []
    size = 0
    for (x, y), tile in sorted(tiles.items()):
        key = f"{x}-{y}"
        index.append(key)
        data = encode(tile)
        (dest / (key + ".json")).write_bytes(data)
        size += len(data)
    (dest / "index.json").write_bytes(encode(index))
    print(len(index), "tiles,", size, "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path)
    parser.add_argument("--terrain", type=Path)
    parser.add_argument("--out", type=Path, default=DEST)
    args = parser.parse_args()
    if args.cache:
        build(args.cache, args.out, args.terrain)
    else:
        with tempfile.TemporaryDirectory() as temp:
            build(Path(temp), args.out, args.terrain)
