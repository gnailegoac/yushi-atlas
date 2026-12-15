"""Generate two global zoom levels from ETOPO 2022 (15") and Natural Earth.

Run python tools/fetch-relief.py, then python tools/build-relief.py [--jobs 5].
Requires Pillow with libtiff and WebP support, and NumPy. Use --resume only
when resuming the same build. All bounds lie on outer edges of grid cells.
See dist/assets/geo/globe/earth-attribution.txt for data sources and licenses.
"""

import argparse
import concurrent.futures
import hashlib
import struct
import tempfile
import time
import urllib.request
import zipfile
from pathlib import Path
from typing import NamedTuple

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SAMPLES = 240  # ETOPO, 15 arc seconds

CACHE = Path(tempfile.gettempdir()) / "atlas-etopo-italy"

NATURAL_EARTH = "https://naturalearth.s3.amazonaws.com/5.1.2/10m_physical"

VECTORS = {
    "lakes": "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a",
    "lakes_europe": "c0b1f0da4dce6af3b27c49b3ed11a664d801ff3d140ca5b9814e7e85a35c1de1",
    "ocean": "db626fcd5d50b096b156c78a2cc95011b39f32a61b4e47d147e3f7a77b8b2719",
}


class Region(NamedTuple):
    west: int
    south: int
    east: int
    north: int

    def size(self, samples=SAMPLES):
        return (self.east - self.west) * samples, (self.north - self.south) * samples

def fetch(url, expected):
    path = CACHE / url.rsplit("/", 1)[-1]
    if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == expected:
        return path
    print("Downloading", path.name, flush=True)
    with urllib.request.urlopen(url, timeout=120) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Unexpected SHA256 for {url}")
    path.write_bytes(data)
    return path

def water(region, layer, excluded=()):
    """Read only Polygon records intersecting the image. No GIS dependencies."""
    name = "ne_10m_" + layer
    with zipfile.ZipFile(fetch(f"{NATURAL_EARTH}/{name}.zip", VECTORS[layer])) as archive:
        shp = archive.read(name + ".shp")
        dbf = archive.read(name + ".dbf")
    first, stride = struct.unpack_from("<HH", dbf, 8)
    col = 1  # dBase deletion flag, then fixed-width fields in header order
    for pointer in range(32, first-1, 32):
        length = dbf[pointer+16]
        if dbf[pointer:pointer+10].lower() == b"featurecla":
            break
        col += length
    else:
        raise ValueError(f"Missing featurecla field in {name}")
    if struct.unpack_from("<i", shp, 32)[0] != 5:
        raise ValueError(f"Unrecognized schema for {name}")
    # The original data have clockwise outer shells and counter-clockwise holes.
    # Fill larger rings first so that a smaller island can erase an ocean pixel.
    rings = []
    pos = 100
    while pos < len(shp):
        ix, size = struct.unpack_from(">ii", shp, pos)
        start = pos + 8
        pos = start + size * 2
        row = first + (ix - 1) * stride
        if ix in excluded or b"Reservoir" in dbf[row + col:row + col + length]:
            continue
        _, x0, y0, x1, y1, parts, n = struct.unpack_from("<i4d2i", shp, start)
        if x0 > region.east or x1 < region.west or y0 > region.north or y1 < region.south:
            continue
        offsets = np.frombuffer(shp, "<i4", parts, start + 44)
        points = np.frombuffer(shp, "<f8", 2*n, start + 44 + parts*4).reshape(-1, 2)
        for polygon in np.split(points, offsets[1:]):
            x, y = polygon.T
            if (x.max() < region.west or x.min() > region.east or
                    y.max() < region.south or y.min() > region.north):
                continue
            area2 = np.sum(x[:-1]*y[1:] - x[1:]*y[:-1])
            rings.append((area2, polygon))
    mask = Image.new("L", region.size(2*SAMPLES))
    brush = ImageDraw.Draw(mask)
    for area2, xy in sorted(rings, key=lambda r: -abs(r[0])):
        screen = (xy - (region.west, region.north)) * (2*SAMPLES, -2*SAMPLES)
        brush.polygon([tuple(p) for p in screen.astype(np.int32)], 255 if area2 < 0 else 0)
    return mask.resize(region.size(), Image.Resampling.BOX)


ROOT = Path(__file__).resolve().parents[1] / "dist/assets/geo"
DEST = ROOT / "relief"
MASK = CACHE / "shore-10m-v4"
# Additional man-made lakes in the pinned NE archives not labelled Reservoir.
# Shapefile record IDs, one-based, matching the vector layer filters.
EXCLUDED = {"lakes": (115, 306, 320, 644, 683, 701, 716, 799, 800, 1033, 1344),
            "lakes_europe": (265, 305, 352, 358, 383, 386, 400, 677)}
N = 3600
rows = [3, 4, 2, 5, 1, 6, 7, 8, 9, 10, 0, 11]


def masks(bands=rows):
    # Rasterize full parallels in one pass so that islands on tile edges match.
    # Supersample outlines 2x, retaining fractional water coverage at the coast.
    MASK.mkdir(parents=True, exist_ok=True)
    for y in bands:
        files = [MASK / f"{x}-{y}.png" for x in range(24)]
        if all(p.exists() for p in files):
            continue
        north = 90 - 15*y
        region = Region(-180, north-15, 180, north)
        wet = water(region, "ocean")
        for layer in ["lakes", "lakes_europe"]:
            wet = ImageChops.lighter(wet, water(region, layer, EXCLUDED[layer]))
        for x, p in enumerate(files):
            temp = p.with_suffix(".tmp")
            wet.crop((x*N, 0, (x+1)*N, N)).save(temp, format="PNG", compress_level=1)
            temp.replace(p)
        print("Coasts and lakes", north, flush=True)


def palette(points):
    points = np.asarray(points)
    return np.stack([np.interp(np.arange(-12000, 9501), points[:, 0], c)
                     for c in points[:, 1:].T], axis=0).astype(np.float32)


LAND = palette([
    [-300, 137, 163, 130], [0, 113, 157, 129], [80, 121, 159, 127],
    [245, 135, 164, 128], [530, 157, 171, 130], [940, 180, 178, 134],
    [1450, 192, 176, 138], [2200, 201, 179, 151], [2900, 213, 194, 169],
    [4100, 225, 210, 190], [5000, 234, 223, 211], [6050, 246, 244, 238]
])
SEA = palette([
    [-4800, 17, 46, 60], [-3000, 25, 62, 77], [-1700, 32, 73, 87],
    [-650, 39, 83, 97], [-150, 45, 91, 106], [-10, 54, 102, 114],
    [0, 60, 110, 118]
])


def climate():
    # Only reuse a low-frequency chromatic bias from the existing basemap.
    # Local elevation, slopes, basins and coastlines come entirely from source grids.
    base = Image.open(ROOT / "globe/earth.webp").filter(ImageFilter.GaussianBlur(6))
    r, g, _ = np.asarray(base, dtype=np.float32).transpose(2, 0, 1)
    return Image.fromarray(np.clip((r-g+37)*5.5, 0, 255).astype(np.uint8))


def render(x, y, dem):
    global tint
    if tint is None:
        tint = climate()
    bias = np.asarray(tint.resize((N, N), Image.Resampling.BILINEAR,
                                  (x*300, y*300, (x+1)*300, (y+1)*300)))
    wet = Image.open(MASK / f"{x}-{y}.png")
    shore = np.asarray(wet.filter(ImageFilter.GaussianBlur(1.6)))
    water = np.asarray(wet)
    z = np.asarray(dem, dtype=np.float32)
    if not np.isfinite(z).all() or z.min() < -12000 or z.max() > 9500:
        raise ValueError(f"Invalid elevation in {x}-{y}")
    # Compare heights against the 4 km neighbourhood for ridge and valley relief.
    above = np.asarray(Image.fromarray(z).resize((N//9, N//9), Image.Resampling.BOX)
                        .resize((N, N), Image.Resampling.BICUBIC))
    lat = (90-15*y) - (np.arange(N, dtype=np.float32) + .5) / 240
    spacing = 111195/240
    rgb = np.empty((N, N, 3), np.uint8)
    for i in range(0, N, 120):
        s = slice(i, i+120)
        h = z[s]
        dy = (z[np.minimum(np.arange(i+1, i+121), N-1)]
              - z[np.maximum(np.arange(i-1, i+119), 0)])/(2*spacing)
        dx = np.gradient(h, axis=1) / (spacing*np.maximum(.06, np.cos(np.deg2rad(lat[s, None]))))
        slope = dx*dx + dy*dy
        key = (.72*dx + .68*dy) / np.sqrt(.022+slope)
        fill = (-.45*dx + .79*dy) / np.sqrt(.038+slope)
        light = 55*key + 13*fill + 13*np.tanh((h-above[s])/105) - 7*slope/(.13+slope)
        # Restrict the arid tint to lower elevations. Polar ice follows the
        # ice-surface DEM, not inferred variations in the deep bedrock.
        dry = bias[s].astype(np.float32)/255 * np.clip((1700-h)/1500, 0, 1)
        polar = np.abs(lat[s, None])
        ice = (np.clip((polar-55)/8, 0, 1)
               * np.clip((polar-62)/15+h/4600, 0, 1))
        ice = np.maximum(ice, np.clip((-lat[s, None]-61)/6, 0, 1))
        water_fraction = water[s].astype(np.float32)/255
        edge = abs(water_fraction-shore[s].astype(np.float32)/255)
        depth = h.astype(np.int32)+12000
        for b in range(3):
            land = LAND[b, depth] + dry*(72, 23, 7)[b]
            land += ((231, 233, 228)[b]-land)*ice
            land += light*(1.01, .95, .81)[b]
            ocean = SEA[b, depth] + .17*light*np.clip(h/(-220), 0, 1)
            rgb[s, :, b] = np.clip(land+(ocean-land)*water_fraction + edge*48, 0, 255)
    return Image.fromarray(rgb)


tint = None


def source(x, y):
    north, west = 90-15*y, -180+15*x
    name = f"{'N' if north >= 0 else 'S'}{abs(north):02}{'E' if west >= 0 else 'W'}{abs(west):03}"
    return CACHE / f"ETOPO_2022_v1_15s_{name}_surface.tif"


def output(level, x, y):
    return DEST / str(level) / f"{x}-{y}.webp"


def save(image, path, quality):
    temp = path.with_suffix(".tmp")
    image.save(temp, format="WEBP", quality=quality, method=4)
    temp.replace(path)
    return path.stat().st_size


def build(cell):
    x, y = cell
    path = source(x, y)
    with Image.open(path) as dem:
        if (dem.size != (N, N) or dem.tag_v2[33922][3:5] != (-180+x*15, 90-y*15)
                or not np.allclose(dem.tag_v2[33550][:2], 1/240)):
            raise ValueError(f"Incorrect grid registration in {path}")
        full = render(x, y, dem)
    n = N//3
    size = 0
    for i in range(3):
        for j in range(3):
            tile = full.crop((i*n, j*n, (i+1)*n, (j+1)*n))
            size += save(tile, output(2, 3*x+i, 3*y+j), 82)
    size += save(full.resize((n, n), Image.Resampling.LANCZOS), output(1, x, y), 83)
    return x, y, size


def main(args):
    for level in (1, 2):
        (DEST / str(level)).mkdir(exist_ok=True, parents=True)
    if not args.watch:
        masks()
    todo = [(x, y) for y in rows for x in range(24)
            if not (args.resume and output(1, x, y).exists())]
    start = time.monotonic()
    with concurrent.futures.ProcessPoolExecutor(args.jobs) as pool:
        while todo:
            ready = [(x, y) for x, y in todo if source(x, y).is_file()
                     and (MASK / f"{x}-{y}.png").is_file()]
            if not ready:
                if not args.watch or time.monotonic()-start > 3600:
                    raise ValueError(f"Missing {len(todo)} source grids, first {source(*todo[0])}")
                time.sleep(3)
            for x, y, size in pool.map(build, ready):
                todo.remove((x, y))
                print(f"{288-len(todo)}/288  {x}-{y}  {size:,} B  {time.monotonic()-start:.1f}s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--watch", action="store_true", help="Wait for parallel masks and downloads")
    parser.add_argument("--jobs", type=int, default=5)
    parser.add_argument("--masks", action="store_true", help="Prepare only the coast and lake masks")
    args = parser.parse_args()
    if args.masks:
        masks()
    else:
        main(args)
