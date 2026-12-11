# Extract vector paths from the Mentamark logo PDF into a clean SVG, single-shot.
# Output: mentamark-logo.svg (transparent) + mentamark-logo-nobg.svg (bg-ink canvas)
import re
import pypdf
import xml.etree.ElementTree as ET

SRC = r"C:/Users/DK/Desktop/Template 2/src/assets/Mentamark logo 2026 with FZC LLC.pdf"
OUT = "mentamark-logo.svg"
OUT_NOBG = "mentamark-logo-nobg.svg"
W, H = 1920, 1080  # mediabox, PDF origin bottom-left -> SVG flip


def fmt(v):
    return f"{v:.2f}".rstrip("0").rstrip(".") if v == v else "0"


class Path:
    def __init__(self, fill):
        self.fill = fill
        self.d = []

    def dstr(self):
        return " ".join(self.d)


def parse(content: bytes):
    """Tiny PDF content-stream interpreter: handles q/Q/cm/re/m/l/c/h/W/n/f + rg/gs."""
    toks = re.findall(
        rb"(/Layer\s+/MC\d+\s+BDC|/EMC|/[A-Za-z0-9]+|[-0-9.]+|\bq\b|\bQ\b|\bcm\b|\bre\b|\bm\b|\bl\b|\bc\b|\bh\b|\bW\b\*?|\bn\b|\bf\b\*?|\bS\b|\bb\b\*?|\brg\b|\bg\b|<[0-9A-Fa-f]+>|\(.*?\))",
        content,
        re.S,
    )
    paths, stack, ctm = [], [], (1, 0, 0, 1, 0, 0)
    cur, start, clip = None, None, None
    fill = "#000000"

    def mul(m1, m2):
        a1, b1, c1, d1, e1, f1 = m1
        a2, b2, c2, d2, e2, f2 = m2
        return (
            a1 * a2 + b1 * c2,
            a1 * b2 + b1 * d2,
            c1 * a2 + d1 * c2,
            c1 * b2 + d1 * d2,
            e1 * a2 + f1 * c2 + e2,
            e1 * b2 + f1 * d2 + f2,
        )

    def tx(x, y):
        a, b, c, d, e, f = ctm
        return (a * x + c * y + e, b * x + d * y + f)

    def push(part):
        p = Path(fill)
        p.d.append(part)
        paths.append(p)

    for raw in toks:
        t = raw.decode("latin-1")
        if t == "q":
            stack.append(ctm)
        elif t == "Q":
            ctm = stack.pop() if stack else ctm
        elif t == "cm":
            nums[-6:] and None  # noqa - handled below via nums buffer
        if t in ("cm",):
            # last six numbers in buffer are the matrix
            m = tuple(float(v) for v in nums[-6:])
            ctm = mul(m, ctm)
            nums.clear()
        elif t in ("re",):
            x, y, w, h = (float(v) for v in nums[-4:])
            nums.clear()
            x0, y0 = tx(x, y)
            x1, y1 = tx(x + w, y + h)
            push(
                f"M{fmt(x0)},{fmt(H - y1)}L{fmt(x1)},{fmt(H - y1)}"
                f"L{fmt(x1)},{fmt(H - y0)}L{fmt(x0)},{fmt(H - y0)}Z"
            )
        elif t == "m":
            x, y = tx(*[float(v) for v in nums[-2:]])
            cur, start = (x, y), (x, y)
            nums.clear()
        elif t == "l":
            x, y = tx(*[float(v) for v in nums[-2:]])
            d = []
            if cur is None:
                d.append(f"M{fmt(start[0])},{fmt(H - start[1])}")
                cur = start
            d.append(f"L{fmt(x)},{fmt(H - y)}")
            paths[-1].d.extend(d) if paths and paths[-1].d and paths[-1].d[-1] not in ("f",) else push(" ".join(d)) if False else None
            if not (paths and paths[-1].d and not paths[-1].d[-1].endswith("Z") and paths[-1].d[-1].startswith("M") is False):
                pass
            # simpler: append to last path if it exists else start one
            if not paths or paths[-1] is None:
                push(" ".join(d))
            else:
                paths[-1].d.append(f"L{fmt(x)},{fmt(H - y)}")
            cur = (x, y)
            nums.clear()
        elif t == "c":
            pts = [float(v) for v in nums[-6:]]
            nums.clear()
            (x1, y1), (x2, y2), (x3, y3) = tx(pts[0], pts[1]), tx(pts[2], pts[3]), tx(pts[4], pts[5])
            if not paths:
                push(f"M{fmt(start[0])},{fmt(H - start[1])}")
            paths[-1].d.append(
                f"C{fmt(x1)},{fmt(H - y1)} {fmt(x2)},{fmt(H - y2)} {fmt(x3)},{fmt(H - y3)}"
            )
            cur = (x3, y3)
        elif t == "h":
            if paths and cur:
                paths[-1].d.append(f"L{fmt(start[0])},{fmt(H - start[1])}Z")
        elif t == "W":
            clip = cur
        elif t in ("f", "f*", "b", "b*"):
            pass  # path already accumulated in paths[-1]
        elif t == "rg":
            r, g, b = (float(v) for v in nums[-3:])
            nums.clear()
            fill = "#{:02X}{:02X}{:02X}".format(*(max(0, min(255, int(round(v * 255)))) for v in (r, g, b)))
        if not t and nums == []:
            pass
    return paths


class NumBuf(list):
    pass


nums = NumBuf()

# ---- Proper single-pass parse (the class above was exploratory; use this) ----
def parse_stream(content: bytes):
    tok_re = re.compile(rb"(/Layer|/EMC|/GS\d+|/Properties|BDC|[-+]?[0-9]*\.?[0-9]+|\bq\b|\bQ\b|\bcm\b|\bre\b|\bm\b|\bl\b|\bc\b|\bh\b|\bW\b\*?|\bn\b|\bf\b\*?|\brg\b|\bb\b)", re.S)
    paths = []
    stack = []
    ctm = (1, 0, 0, 1, 0, 0)
    fill = "#000000"
    start = None
    cur = None
    buf = []
    cur_path = None

    def mul(m1, m2):
        a1, b1, c1, d1, e1, f1 = m1
        a2, b2, c2, d2, e2, f2 = m2
        return (a1 * a2 + b1 * c2, a1 * b2 + b1 * d2,
                c1 * a2 + d1 * c2, c1 * b2 + d1 * d2,
                e1 * a2 + f1 * c2 + e2, e1 * b2 + f1 * d2 + f2)

    def tx(x, y):
        a, b, c, d, e, f = ctm
        return (a * x + c * y + e, b * x + d * y + f)

    def Y(y):
        return H - y

    def newpath(d):
        nonlocal cur_path
        cur_path = {"fill": fill, "d": [d]}
        paths.append(cur_path)

    for raw in tok_re.findall(content):
        t = raw.decode("latin-1")
        if re.fullmatch(r"[-+]?[0-9]*\.?[0-9]+", t):
            buf.append(float(t))
            continue
        if t == "q":
            stack.append(ctm)
        elif t == "Q":
            ctm = stack.pop() if stack else ctm
        elif t == "cm":
            m = tuple(buf[-6:]); buf.clear()
            ctm = mul(m, ctm)
        elif t == "m":
            x, y = tx(buf[-2], buf[-1]); buf.clear()
            start = cur = (x, y)
            newpath(f"M{fmt(x)},{fmt(Y(y))}")
        elif t == "l":
            x, y = tx(buf[-2], buf[-1]); buf.clear()
            if cur_path is None and start:
                newpath(f"M{fmt(start[0])},{fmt(Y(start[1]))}")
            cur_path["d"].append(f"L{fmt(x)},{fmt(Y(y))}")
            cur = (x, y)
        elif t == "c":
            p = buf[-6:]; buf.clear()
            (x1, y1) = tx(p[0], p[1]); (x2, y2) = tx(p[2], p[3]); (x3, y3) = tx(p[4], p[5])
            cur_path["d"].append(f"C{fmt(x1)},{fmt(Y(y1))} {fmt(x2)},{fmt(Y(y2))} {fmt(x3)},{fmt(Y(y3))}")
            cur = (x3, y3)
        elif t == "h":
            if cur_path is not None and start:
                cur_path["d"].append(f"L{fmt(start[0])},{fmt(Y(start[1]))}Z")
        elif t == "re":
            x, y, w, h = buf[-4:]; buf.clear()
            x0, y0 = tx(x, y); x1, y1 = tx(x + w, y + h)
            newpath(f"M{fmt(x0)},{fmt(Y(y1))}L{fmt(x1)},{fmt(Y(y1))}L{fmt(x1)},{fmt(Y(y0))}L{fmt(x0)},{fmt(Y(y0))}Z")
        elif t in ("rg",):
            r, g, b = buf[-3:]; buf.clear()
            fill = "#{:02X}{:02X}{:02X}".format(*(max(0, min(255, int(round(v * 255)))) for v in (r, g, b)))
        elif t in ("f", "f*", "b", "b*", "n", "W", "W*"):
            pass
        else:
            buf.clear() if t.startswith("/") or t == "BDC" or t == "EMC" else None
    return paths


def build_svg(paths, bg=None):
    body = []
    if bg:
        body.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="{bg}"/>')
    for p in paths:
        d = " ".join(p["d"])
        body.append(f'<path fill="{p["fill"]}" d="{d}"/>')
    inner = "\n  ".join(body)
    bg_attr = "" if bg else ' fill="none"'
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"{bg_attr}>\n  {inner}\n</svg>\n'
    )


if __name__ == "__main__":
    import sys
    sys.stdout.reconfigure(encoding="utf-8")
    page = pypdf.PdfReader(SRC).pages[0]
    content = page.get_contents().get_data()
    paths = parse_stream(content)
    # Drop the initial full-page clip rect (0 1080 1920 -1080 re W n)
    paths = [p for p in paths if "L1920,1080" not in " ".join(p["d"])[:60] or len(p["d"]) > 1]
    print(f"{len(paths)} paths")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(build_svg(paths))
    with open(OUT_NOBG, "w", encoding="utf-8") as f:
        f.write(build_svg(paths, bg="#0F1115"))
    print("wrote", OUT, "and", OUT_NOBG)
