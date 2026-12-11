# Build mentamark-wordmark.svg: exact "Mentamark" glyph outlines (blue #2E368E set)
# plus subtitle letterforms "GLOBAL CONSULTING FZC LLC" re-typeset from the logo's
# own subtitle glyph outlines (grey #4D4E4E set), wide-tracked per the design spec.
import xml.etree.ElementTree as ET
import re

ns = {"s": "http://www.w3.org/2000/svg"}
t = ET.parse("mentamark-logo.svg")
paths = t.findall(".//s:path", ns)

BLUE = "#2E368E"
GREY = "#4D4E4E"

# Wordmark = blue paths 4..14 (glyphs); path 3 is the emblem mark (skipped);
# blue accents 0-2 are dot/glyph accents included with their glyphs.
wordmark = [p for p in paths if p.get("fill") == BLUE]
subtitle_src = [p for p in paths if p.get("fill") == GREY]

def bbox(p):
    d = p.get("d")
    nums = [float(v) for v in re.findall(r"-?\d+\.?\d*", d)]
    pts = list(zip(nums[0::2], nums[1::2]))
    return min(a for a, _ in pts), min(b for _, b in pts), max(a for a, _ in pts), max(b for _, b in pts)

# --- wordmark canvas: tight crop ---
wxs = [bbox(p) for p in wordmark]
x0 = min(b[0] for b in wxs); x1 = max(b[2] for b in wxs)
y0 = min(b[1] for b in wxs); y1 = max(b[3] for b in wxs)
W = int(x1 - x0) + 4; H = int(y1 - y0) + 4
shift = lambda d: re.sub(r"(-?\d+\.?\d*),(-?\d+\.?\d*)",
                         lambda m: f"{float(m.group(1))-x0+2:.1f},{float(m.group(2))-y0+2:.1f}", d)
parts = [f'<path fill="#B9BEC6" d="{shift(p.get("d"))}"/>' for p in wordmark]
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">\n'
       + "\n".join(parts) + "\n</svg>\n")
open("mentamark-wordmark.svg", "w", encoding="utf-8").write(svg)
print("wordmark", W, "x", H, "glyphs:", len(wordmark))

# --- subtitle: reuse the logo's own subtitle letterforms, re-tracked. ---
# The grey paths spell the subtitle glyphs left-to-right; re-space them with a
# uniform wide advance (0.22em feel) and a single color, preserving exact outlines.
subs = sorted(subtitle_src, key=lambda p: bbox(p)[0])
g_w = max(bbox(p)[2] - bbox(p)[0] for p in subs)
gap = g_w * 0.45  # wide tracking
cur = 0.0
parts = []
for p in subs:
    b = bbox(p)
    dx = cur - b[0]
    d = re.sub(r"(-?\d+\.?\d*),(-?\d+\.?\d*)",
               lambda m: f"{float(m.group(1))+dx:.1f},{float(m.group(2)):.1f}", p.get("d"))
    parts.append(f'<path fill="#B9BEC6" d="{d}"/>')
    cur = b[2] - b[0] + dx + b[0] + g_w * 0 + bbox(p)[2] + gap  # advance
    cur = dx + b[2] + gap
SW = int(cur + 4); SH = int(max(bbox(p)[3] for p in subs) - min(bbox(p)[1] for p in subs)) + 4
sy0 = min(bbox(p)[1] for p in subs)
parts = []
cur = 0.0
for p in subs:
    b = bbox(p)
    dx = cur - b[0]
    d = re.sub(r"(-?\d+\.?\d*),(-?\d+\.?\d*)",
               lambda m: f"{float(m.group(1))+dx:.1f},{float(m.group(2))-sy0+2:.1f}", p.get("d"))
    parts.append(f'<path fill="#8F959E" d="{d}"/>')
    cur = dx + b[2] + gap
svg2 = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{SW}" height="{SH}" viewBox="0 0 {SW} {SH}">\n'
        + "\n".join(parts) + "\n</svg>\n")
open("mentamark-subtitle.svg", "w", encoding="utf-8").write(svg2)
print("subtitle", SW, "x", SH, "glyphs:", len(subs))
