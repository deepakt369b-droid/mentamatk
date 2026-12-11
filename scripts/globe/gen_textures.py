# Single-shot texture generation for the Mentamark brushed-silver relief globe.
# Produces (scripts/globe/textures/):
#   relief.png   - equirectangular 8192x4096 grayscale land mask (accurate 360deg continents)
#   color.png    - silvered color map: raised matte-silver land, gunmetal ocean gradient
#   grid.png     - fine dark-silver 15deg graticule, alpha-blended over color
# Uses Natural Earth 50m admin-0 countries (public domain) for accurate global coastlines.
import json
import math
import os
import sys
from PIL import Image, ImageDraw, ImageFilter

sys.stdout.reconfigure(encoding="utf-8")

W, H = 8192, 4096
GEO = r"C:/Users/DK/AppData/Local/Temp/mt-globe-data/ne_50m_countries.geojson"
OUT = "textures"
os.makedirs(OUT, exist_ok=True)

OCEAN_DARK = (0x4B, 0x4F, 0x56)
OCEAN_LIGHT = (0x6E, 0x73, 0x7B)
LAND_SILVER = (0xE2, 0xE6, 0xEC)  # upper bound; latitude-scaled down to #C8CDD4
GRID_DARK = (0x2E, 0x32, 0x38)


def lonlat_to_px(lon, lat):
    # equirectangular: x in [0,W), y: north pole at top
    x = (lon + 180.0) / 360.0 * W
    y = (90.0 - lat) / 180.0 * H
    return x, y


def wrap_x(x):
    return x % W


def draw_poly(draw, rings):
    for ring in rings:
        pts = [(wrap_x(x), y) for x, y in (lonlat_to_px(lon, lat) for lon, lat in ring)]
        # split polygon at antimeridian wraps into contiguous segments
        segs, cur = [], []
        prev = None
        for p in pts:
            if prev is not None and abs(p[0] - prev[0]) > W / 2:
                segs.append(cur)
                cur = [p]
            else:
                cur.append(p)
            prev = p
        if cur:
            segs.append(cur)
        for seg in segs:
            if len(seg) >= 3:
                draw.polygon(seg, fill=255)
                draw.line(seg + [seg[0]], fill=255, width=3)


def main():
    data = json.load(open(GEO, encoding="utf-8"))

    # --- relief mask (grayscale: land white) ---
    relief = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(relief)
    n = 0
    for f in data["features"]:
        g = f.get("geometry") or {}
        if g.get("type") == "Polygon":
            draw_poly(d, [g["coordinates"][0]])
            n += 1
        elif g.get("type") == "MultiPolygon":
            for poly in g["coordinates"]:
                draw_poly(d, [poly[0]])
                n += 1
    print("countries drawn:", n)

    # blur the mask slightly so coastlines rise smoothly (soft relief edge)
    relief_soft = relief.filter(ImageFilter.GaussianBlur(2.5))
    relief_soft.save(os.path.join(OUT, "relief.png"))
    print("relief.png", relief_soft.size)

    # --- brushed grain (latitudinal streaks) + color map ---
    import random
    random.seed(42)
    grain = Image.new("L", (W, H), 128)
    gd = ImageDraw.Draw(grain)
    # horizontal brushed streaks with slight sinusoidal wobble
    for y in range(0, H, 2):
        v = 128 + random.randint(-14, 14)
        gd.line([(0, y), (W, y)], fill=v, width=2)
    grain = grain.filter(ImageFilter.GaussianBlur(1.2))

    # ocean vertical gradient: dark #4A4E54 (poles) -> light #B8BDC4 (equator band mix)
    color = Image.new("RGB", (W, H))
    cd = ImageDraw.Draw(color)
    for y in range(H):
        lat = 90.0 - (y + 0.5) / H * 180.0
        # tonal range: darker toward poles, brighter mid-latitudes (silver band)
        t = math.cos(math.radians(lat)) ** 0.7
        c = tuple(int(OCEAN_DARK[i] + (OCEAN_LIGHT[i] - OCEAN_DARK[i]) * t) for i in range(3))
        cd.line([(0, y), (W, y)], fill=c)

    # overlay brushed grain onto ocean at low opacity
    color = Image.composite(
        Image.blend(color, Image.merge("RGB", (grain, grain, grain)), 0.18), color, Image.new("L", (W, H), 255)
    )

    # land: matte silver with subtle latitude tonal variation
    land = Image.new("RGB", (W, H), (0, 0, 0))
    ld = ImageDraw.Draw(land)
    for y in range(H):
        lat = 90.0 - (y + 0.5) / H * 180.0
        t = math.cos(math.radians(lat)) ** 0.5
        lo, hi = (0xC8, 0xCD, 0xD4), LAND_SILVER
        c = tuple(int(lo[i] + (hi[i] - lo[i]) * t) for i in range(3))
        ld.line([(0, y), (W, y)], fill=c)
    land = Image.blend(land, Image.merge("RGB", (grain, grain, grain)), 0.10)

    # mask land in (use crisp mask for color, soft for relief)
    mask_crisp = relief.point(lambda v: 255 if v > 127 else 0)
    color = Image.composite(land, color, mask_crisp)
    color.save(os.path.join(OUT, "color.png"))
    print("color.png", color.size)

    # --- graticule: 15 deg grid, thin dark-silver lines, drawn onto a copy ---
    grid = color.copy()
    g2 = ImageDraw.Draw(grid)
    for lon in range(-180, 181, 15):
        x, _ = lonlat_to_px(lon, 0)
        g2.line([(x, 0), (x, H)], fill=GRID_DARK, width=6)
    for lat in range(-75, 76, 15):
        _, y = lonlat_to_px(0, lat)
        g2.line([(0, y), (W, y)], fill=GRID_DARK, width=6)
    # equator + prime meridian slightly stronger
    x0, _ = lonlat_to_px(0, 0)
    _, y0 = lonlat_to_px(0, 0)
    g2.line([(x0, 0), (x0, H)], fill=GRID_DARK, width=4)
    g2.line([(0, y0), (W, y0)], fill=GRID_DARK, width=4)
    # soften grid so it sits "in" the surface
    grid = grid.filter(ImageFilter.GaussianBlur(0.8))
    grid.save(os.path.join(OUT, "grid.png"))
    print("grid.png", grid.size)

    for f in ("relief.png", "color.png", "grid.png"):
        p = os.path.join(OUT, f)
        print(f, os.path.getsize(p) // 1024, "KB")


if __name__ == "__main__":
    main()
