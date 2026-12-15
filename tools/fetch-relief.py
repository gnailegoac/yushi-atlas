"""Fetch and validate all 288 ETOPO 2022 surface GeoTIFFs.

Run python tools/fetch-relief.py with NumPy and Pillow (libtiff). Rerun to
resume. --check performs the same checks against the cache without networking.

NOAA National Centers for Environmental Information (2022). ETOPO 2022
15 Arc-Second Global Relief Model, ice surface. https://doi.org/10.25921/fd45-gt74
https://www.ncei.noaa.gov/products/etopo-global-relief-model
The SHA256 file is a project snapshot of NOAA's HTTPS downloads. It is not
a publisher signature. Only the initial acquisition needs --create-manifest.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import http.client
from pathlib import Path
import re
import tempfile
import time
import urllib.request

import numpy as np
from PIL import Image


BASE = "https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif"
CACHE = Path(tempfile.gettempdir()) / "atlas-etopo-italy"
MANIFEST = Path(__file__).with_name("relief-sha256.txt")
CHUNK = 1024 * 1024


def filename(north, west):
    lat = f"{'N' if north >= 0 else 'S'}{abs(north):02d}"
    lon = f"{'E' if west >= 0 else 'W'}{abs(west):03d}"
    return f"ETOPO_2022_v1_15s_{lat}{lon}_surface.tif"


def priority(tile):
    # Scheduling hints only. Every grid cell, including ocean, is fetched.
    n, w = tile
    if 30 <= n <= 60 and -15 <= w < 135:
        group = 0
    elif ((45 <= n <= 75 and -150 <= w <= -60) or
          (15 <= n <= 30 and -120 <= w <= -60) or
          (-45 <= n <= 0 and -90 <= w <= -45)):
        group = 1
    elif ((-30 <= n <= 75 and -30 <= w <= 45) or
          (-45 <= n <= 75 and 90 <= w <= 165) or
          (15 <= n <= 75 and 45 <= w <= 90) or
          n in (90, -60, -75) or (60 <= n <= 75 and w < -150)):
        group = 2
    else:
        group = 3
    return group, abs(n - 45), w


GRID = {filename(n, w): (n, w)
        for n in range(90, -90, -15) for w in range(-180, 180, 15)}


def read_manifest():
    hashes = {}
    for line in MANIFEST.read_text(encoding="ascii").splitlines():
        digest, name = line.split()
        if name in hashes or not re.fullmatch("[0-9a-f]{64}", digest):
            raise ValueError(f"Invalid or duplicate hash for {name}")
        hashes[name] = digest
    if hashes.keys() != GRID.keys():
        raise ValueError(f"Expected the complete 288-tile grid in {MANIFEST}")
    return hashes


def validate(path, tile, expected):
    north, west = tile
    sha = hashlib.sha256()
    with path.open("rb") as src:
        for block in iter(lambda: src.read(CHUNK), b""):
            sha.update(block)
    digest = sha.hexdigest()
    if expected is not None and digest != expected:
        raise ValueError("SHA256 mismatch")
    with Image.open(path, formats=("TIFF",)) as image:
        if image.size != (3600, 3600) or image.mode != "F":
            raise ValueError("Expected a 3600 x 3600 floating point GeoTIFF")
        tags = image.tag_v2
        if (tags.get(33922, ())[3:5] != (west, north) or
                not np.allclose(tags.get(33550, ())[:2], (1/240, 1/240), rtol=0, atol=1e-12)):
            raise ValueError("Wrong top-left corner or pixel spacing")
        keys = tags.get(34735, ())
        fields = dict(zip(keys[4::4], keys[7::4]))
        if fields.get(2048) != 4326 or fields.get(1025) != 1:
            raise ValueError("Expected a WGS84 pixel-area grid")
        # Force all TIFF blocks to decompress. A truncated payload, the NOAA
        # nodata sentinel, NaN or infinity must never enter the render cache.
        grid = np.asarray(image)
        if not -11500 <= grid.min() <= grid.max() <= 9000:
            raise ValueError("Invalid elevation or missing samples")
    return digest


def download(path, tile, expected):
    # Keep temporary files on the same volume. The renderer only sees a .tif
    # after the complete data has been closed, hashed and decoded successfully.
    tmp = tempfile.NamedTemporaryFile(dir=path.parent, suffix=".part", delete=False)
    partial = Path(tmp.name)
    try:
        with tmp, urllib.request.urlopen(f"{BASE}/{path.name}", timeout=120) as response:
            if response.status != 200:
                raise ValueError(f"HTTP {response.status}")
            for block in iter(lambda: response.read(CHUNK), b""):
                tmp.write(block)
            length = response.headers.get("Content-Length")
            if length and tmp.tell() != int(length):
                raise ValueError(f"Expected {length} bytes, got {tmp.tell()}")
        digest = validate(partial, tile, expected)
        partial.replace(path)
        return digest, path.stat().st_size
    finally:
        partial.unlink(missing_ok=True)


def fetch(path, expected, check):
    tile = GRID[path.name]
    if path.exists() or check:
        try:
            return validate(path, tile, expected), 0
        except (OSError, ValueError) as exc:
            if check:
                raise
            print(f"{path.name} failed validation, refetching ({exc})", flush=True)
    for attempt in range(5):
        try:
            return download(path, tile, expected)
        except (OSError, ValueError, http.client.HTTPException) as exc:
            if attempt == 4:
                raise
            delay = 3 * 2**attempt
            retry = getattr(exc, "headers", {}).get("Retry-After", "")
            if retry.isdigit():
                delay = max(delay, int(retry))
            print(f"Retry {path.name} in {delay}s ({exc})", flush=True)
            time.sleep(delay)


def main():
    parser = argparse.ArgumentParser(description="Download NOAA ETOPO 2022 15 arc-second surface tiles")
    parser.add_argument("--cache", type=Path, default=CACHE, help="tile directory (default: %(default)s)")
    parser.add_argument("--workers", type=int, choices=range(1, 9), default=4,
                        help="maximum concurrent transfers (default: %(default)s)")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="only verify the local cache")
    mode.add_argument("--create-manifest", action="store_true", help="initial acquisition only")
    args = parser.parse_args()
    if args.create_manifest and MANIFEST.exists():
        parser.error(f"Refusing to overwrite {MANIFEST}")
    hashes = {} if args.create_manifest else read_manifest()
    if not args.check:
        args.cache.mkdir(parents=True, exist_ok=True)
    start = time.monotonic()
    transferred = 0
    seen = {}
    with ThreadPoolExecutor(args.workers) as pool:
        pending = {pool.submit(fetch, args.cache / name, hashes.get(name), args.check): name
                   for name in sorted(GRID, key=lambda f: priority(GRID[f]))}
        try:
            for job in as_completed(pending):
                name = pending[job]
                try:
                    digest, size = job.result()
                except Exception as exc:
                    print(f"FAILED {name} ({exc})", flush=True)
                    continue
                seen[name] = digest
                transferred += size
                seconds = time.monotonic() - start
                print(f"{len(seen):3}/{len(GRID)} {name} {'new' if size else 'cached'} "
                      f"{seconds:.1f}s {transferred/1e6:.1f} MB {transferred/1e6/seconds:.2f} MB/s",
                      flush=True)
        except KeyboardInterrupt:
            for job in pending:
                job.cancel()
            raise
    if seen.keys() != GRID.keys():
        raise SystemExit("Incomplete grid: " + ", ".join(sorted(GRID.keys() - seen.keys())))
    if args.create_manifest:
        records = "".join(f"{seen[name]}  {name}\n" for name in sorted(seen))
        with MANIFEST.open("x", encoding="ascii", newline="\n") as fp:
            fp.write(records)
    print(f"Verified {len(seen)} tiles in {args.cache}")


if __name__ == "__main__":
    main()
