"""Rasterize the Italian peninsula or the middle Yangtze, north up.

Run python tools/build-italy-relief.py [--chibi] with NumPy and Pillow (libtiff and WebP).
Inputs are verified by SHA256 and cached in the system temp folder. No tokens.
The bounds refer to *outer* pixel edges. There is no Web Mercator reprojection.

NOAA National Centers for Environmental Information (2022). ETOPO 2022
15 Arc-Second Global Relief Model, ice surface. https://doi.org/10.25921/fd45-gt74
CC0 1.0, accessed 2026-12-15. Not suitable for navigation.
https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ngdc.mgg.dem:etopo_2022/html

Natural Earth, 1:10m Ocean v5.1.1, Lakes and Europe supplement v5.0.0.
Public domain. The v5.1.2 distribution includes these three datasets.
https://www.naturalearthdata.com/about/terms-of-use/
Modern shoreline and relief are a geographic reference for historical overlays.
"""

import argparse
import hashlib
import struct
import tempfile
import urllib.request
import zipfile
from pathlib import Path
from typing import NamedTuple

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

SAMPLES = 240  # ETOPO, 15 arc seconds
OUTPUT = Path(__file__).resolve().parents[1] / "dist/experiences/voxel"
CACHE = Path(tempfile.gettempdir()) / "atlas-etopo-italy"
ETOPO = "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif"
NATURAL_EARTH = "https://naturalearth.s3.amazonaws.com/5.1.2/10m_physical"
TILES = {
    (45, 0): "86f7ba59e904807fee7e035ada1ad8e761fd89d658574e91efa9e0e727f8d5d0",
    (45, 15): "b4983c653eeb75a5a88d0dd5887192f3416aefa211e147e17a0298404cf2d5ea",
    (60, 0): "d69dbf93dcf2f11fb008a57223da41092921ea2f81ef6eeb1807d50609586557",
    (60, 15): "70f4cc2bb28724db6616182f449ac33b649cc137539d6913a78b8128b4c4eb9c",
    (30, 105): "00c261fe202e85fa20946c40f113024101784d3c555a2112774d54b404d5f0ea",
    (45, 105): "0054f4d258a9678ba55988b408a936d05de95e6e6d430c2a7ea123efc2cec7e0",
}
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

    def pixel(self, lon, lat):
        return int((lon - self.west) * SAMPLES), int((self.north - lat) * SAMPLES)


ITALY = Region(4, 37, 19, 49)
JINGZHOU = Region(106, 24, 120, 36)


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


def height_field(region):
    z = np.full(region.size()[::-1], np.nan, np.float32)
    for (north, west), sha in TILES.items():
        x0, x1 = max(west, region.west), min(west + 15, region.east)
        y0, y1 = min(north, region.north), max(north - 15, region.south)
        if x0 >= x1 or y0 <= y1:
            continue
        path = fetch(f"{ETOPO}/ETOPO_2022_v1_15s_N{north}E{west:03}_surface.tif", sha)
        with Image.open(path) as dem:
            if dem.size != (3600, 3600) or dem.tag_v2[33922][3:5] != (west, north):
                raise ValueError(f"Incorrect tile registration in {path}")
            if not np.allclose(dem.tag_v2[33550][:2], 1 / SAMPLES):
                raise ValueError(f"Unexpected grid spacing in {path}")
            left, top = region.pixel(x0, y0)
            right, bottom = region.pixel(x1, y1)
            target = np.s_[top:bottom, left:right]
            z[target] = np.asarray(dem)[(north-y0)*SAMPLES:(north-y1)*SAMPLES,
                                        (x0-west)*SAMPLES:(x1-west)*SAMPLES]
    if not np.isfinite(z).all() or z.min() < -6000 or z.max() > 5000:
        raise ValueError("Missing or invalid elevation")
    return z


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


def shade(region, z):
    # Upper-left key and softer upper-right light. The horizontal spacing
    # of the geographic grid is corrected per latitude before taking normals.
    width, height = region.size()
    lat = region.north - (np.arange(height, dtype=np.float32) + 0.5)/SAMPLES
    spacing = 111195 / SAMPLES
    dy, dx = np.gradient(z)
    dx /= spacing * np.cos(np.deg2rad(lat[:, None]))
    dy /= spacing
    slope = dx*dx + dy*dy
    primary = (0.72*dx + 0.68*dy) / np.sqrt(0.037 + slope)
    secondary = (-0.41*dx + 0.81*dy) / np.sqrt(0.046 + slope)
    above = (np.asarray(Image.fromarray(z).resize((width//8, height//8), Image.Resampling.BOX)
                        .resize((width, height), Image.Resampling.BICUBIC)))
    crest = np.tanh((z-above)/138)
    return 52*primary + 14*secondary + 11*crest - 6*slope/(.13+slope)


LAND = np.array([
    [0, 132, 169, 139], [90, 132, 166, 134], [260, 137, 166, 129],
    [520, 152, 169, 126], [920, 167, 169, 126], [1450, 183, 168, 130],
    [2150, 202, 181, 150], [2900, 220, 203, 182], [3800, 240, 232, 213],
    [4600, 248, 245, 233]
])
# Match the elevation bands in the surrounding earth-asia basemap, from the
# floodplain greens around Wuhan to the higher ridges west of the Three Gorges.
YANGTZE = np.array([
    [0, 111, 155, 127], [45, 116, 156, 127], [110, 123, 159, 128],
    [260, 137, 163, 129], [520, 163, 173, 136], [920, 192, 182, 145],
    [1450, 201, 182, 147], [2150, 205, 180, 151], [3000, 214, 193, 167],
    [3800, 227, 213, 190]
])
SEA = np.array([
    [-4800, 17, 46, 60], [-3000, 25, 62, 77], [-1700, 32, 73, 87],
    [-650, 39, 83, 97], [-150, 45, 91, 106], [-10, 54, 102, 114],
    [0, 60, 110, 118]
])


def render(region, z, ocean, lakes):
    wet = np.maximum(np.asarray(ocean), np.asarray(lakes))
    # Small diffuse shelf and narrow light along the shoreline.
    distance = np.asarray(Image.fromarray(wet).filter(ImageFilter.GaussianBlur(3.4)))
    shore = np.asarray(Image.fromarray(wet).filter(ImageFilter.GaussianBlur(.86)))
    light = shade(region, z)
    palette = YANGTZE if region == JINGZHOU else LAND
    rgb = np.empty((*z.shape, 3), np.uint8)
    for i in range(0, len(z), 160):
        s = slice(i, min(i + 160, len(z)))
        wetness = wet[s].astype(np.float32) / 255
        hill = light[s]
        ocean_light = np.minimum(0, z[s])/100
        shelf = 1 - distance[s]/255
        edge = abs(wetness - shore[s]/255)
        warm = 0
        if region == ITALY:
            lat = region.north - (np.arange(i, s.stop) + .5)/SAMPLES
            warm = np.clip((42 - lat)/5, 0, 1)[:, None]
        for band in range(3):
            dry = np.interp(z[s], palette[:, 0], palette[:, band+1])
            dry += hill * (1.02, .95, .81)[band] + warm * (11, 2, -6)[band]
            blue = np.interp(z[s], SEA[:, 0], SEA[:, band+1])
            blue += (shelf*31 + hill * np.clip(-ocean_light, 0, 1) * .12)
            blue = np.where(np.asarray(lakes)[s] > 0, (63,112,123)[band], blue)
            col = dry*(1-wetness) + blue*wetness + edge * (48,49,38)[band]
            rgb[s, :, band] = np.clip(col, 0, 255)
    size = region.size(200 if region == JINGZHOU else 180)
    return Image.fromarray(rgb).resize(size, Image.Resampling.LANCZOS)


def build(region):
    CACHE.mkdir(parents=True, exist_ok=True)
    heights = height_field(region)
    sea = water(region, "ocean")
    lakes = water(region, "lakes")
    if region == ITALY:
        output = OUTPUT / "italy.webp"
        lakes = ImageChops.lighter(lakes, water(region, "lakes_europe"))
        # Lake Trasimeno is present only in the Europe supplement.
        dry = [(12.49, 41.89), (9.19, 45.46)]
        marine = [(11.0, 40.6), (14.5, 43.4)]
        inland = [(12.10, 43.13)]
    else:
        output = OUTPUT / "jingzhou.webp"
        # Jiangling and Wuhan, Yellow Sea, Dongting, Poyang and Chao lakes.
        dry = [(112.24, 30.31), (114.28, 30.58)]
        marine = [(119.88, 35.09)]
        inland = [(112.93, 29.34), (116.31, 29.20), (117.53, 31.55)]
        if heights[region.pixel(110.26, 31.45)[::-1]] < 2500:
            raise ValueError("Shennongjia mountain elevation check failed")
    for lon, lat in dry + marine + inland:
        point = region.pixel(lon, lat)
        if ((sea.getpixel(point) > 128) != ((lon, lat) in marine) or
                (lakes.getpixel(point) > 128) != ((lon, lat) in inland)):
            raise ValueError(f"Water mask check failed at {lon}, {lat}")
        if (lon, lat) in marine and heights[point[::-1]] >= 0:
            raise ValueError(f"Seabed elevation check failed at {lon}, {lat}")
    raster = render(region, heights, sea, lakes)
    raster.save(output, quality=89, method=6)
    print(f"{output.name} {raster.width}x{raster.height} {output.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Render a regional terrain texture.")
    parser.add_argument("--chibi", action="store_true", help="Render jingzhou.webp instead of italy.webp")
    build(JINGZHOU if parser.parse_args().chibi else ITALY)
