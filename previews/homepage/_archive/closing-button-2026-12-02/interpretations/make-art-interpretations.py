"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Style follows the app's Tree Sunset logo: flat fills, soft tonal layering (a
deeper shape under a lighter one), rounded organic forms, no outlines.
Palette: Tree Sunset apricots, leaf greens, Wildflower's butter and berry.

Most of this round's art is structure rather than decoration: the outline of
the Hill button, the hills inside Sunset, the scene at the top of Tile and the
drawn line around Sketch. Files stretched by CSS carry
preserveAspectRatio="none", and their strokes do not scale with them.
"""
import math, pathlib, random

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

LEAF_DEEP = "#5f9a5a"
LEAF = "#6aa65f"
LEAF_MID = "#79b36b"
LEAF_LIGHT = "#8cc47b"
LEAF_TIP = "#a9d595"
APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
CREAM = "#fff7ec"
BARK = "#8b5a3c"
INK = "#4a2b1b"


def write(name, w, h, body, stretch=False):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


def f(n):
    return f"{n:.2f}".rstrip("0").rstrip(".")


# Butterfly: two wings, each carrying half the body, so they can open apart.
def wing():
    return f"""
<path d="M24 13.6C17 2.6 4.6-.2 2.2 6.6.6 11.4 9 16.6 24 15.8Z" fill="{APRICOT_DEEP}"/>
<path d="M23.4 13.9C17.4 5.1 7 2.9 5 7.7c-1.3 3.2 5.6 7 18.4 7.2Z" fill="{APRICOT_LIGHT}"/>
<circle cx="9.4" cy="8.7" r="2.1" fill="{CREAM}"/>
<path d="M24 16.9C15.6 16.7 7.4 20.3 8.4 25.5 9.4 30.5 18.8 26.1 24 18.7Z" fill="{APRICOT_DEEP}"/>
<path d="M23.4 17.3C16.6 17.5 10.6 20.7 11.2 24.5c.6 3.6 7.6.6 12.2-5.4Z" fill="{APRICOT_PALE}"/>
<rect x="22.2" y="8.6" width="3.6" height="17.6" rx="1.8" fill="#4b3123"/>
<path d="M23.4 9.2C22.4 5.8 20.4 3 17.8 1.8" fill="none" stroke="#4b3123" stroke-width="1.05" stroke-linecap="round"/>
<circle cx="17.6" cy="1.8" r="1.15" fill="#4b3123"/>
"""


write("butterfly-left.svg", 24, 31, wing())
write("butterfly-right.svg", 24, 31, f'<g transform="translate(24 0) scale(-1 1)">{wing()}</g>')


# Hill: the whole button outline. Its top edge rolls like the hills under the
# footer; the bottom keeps the pill's rounded corners.
HILL = ("M0 48L0 31C7 19 28 7 60 7C94 7 115 23 138 23C162 23 182 9 208 9"
        "C235 9 254 20 260 31L260 48C260 60 251 70 238 70L22 70C9 70 0 60 0 48Z")
write("hill-mask.svg", 260, 70, f'<path d="{HILL}" fill="#000"/>', stretch=True)


# Sunset: two soft hills along the floor of the button, as in the logo.
write("sunset-hills.svg", 260, 18, f"""
<path d="M0 18V9C40 3 82 2 122 6S212 4 260 7V18Z" fill="#a3d18f"/>
<path d="M0 18V12.5C46 8.5 96 11.5 140 10.4S228 11.6 260 11V18Z" fill="{LEAF_MID}"/>
""", stretch=True)


# Tile: the Tree Sunset logo in miniature — a tree on a hill, with the sun on
# its own layer so it can rise behind it.
# The sun is the logo's: a warm disc inside soft rings, deep enough to read on
# the pale top of the tile.
write("tile-sun.svg", 40, 40, """
<circle cx="20" cy="20" r="19.5" fill="#ffd796" opacity=".5"/>
<circle cx="20" cy="20" r="15" fill="#ffdc9c"/>
<circle cx="20" cy="20" r="11" fill="#ffe7b4"/>
""")
# The ground is a rounded mound, not a strip, so it sits on the tile like an
# island rather than looking cut off at the sides.
write("tile-tree.svg", 64, 46, f"""
<path d="M3 46C7 36 18 29.5 32 29.5S57 36 61 46Z" fill="{LEAF_LIGHT}"/>
<path d="M11 46C16 40.4 24 38.4 32.6 38.4S50 40.8 54 46Z" fill="{LEAF}"/>
<path d="M30.9 31.4C31.4 26 31 22 30.5 17.6H33.5C33 22 32.8 26 33.7 31.4Z" fill="{BARK}"/>
<path d="M31.3 24.2C29 22.6 27.4 20.8 26.4 18.6M32.9 23.2C35 21.8 36.6 20.2 37.4 18" fill="none" stroke="{BARK}" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="25.4" cy="15.4" r="6.9" fill="{LEAF_DEEP}"/>
<circle cx="38.6" cy="15.4" r="6.9" fill="{LEAF_DEEP}"/>
<circle cx="32" cy="10.4" r="8.2" fill="{LEAF}"/>
<circle cx="27" cy="13.6" r="5.6" fill="{LEAF_MID}"/>
<circle cx="36.8" cy="13.4" r="5.7" fill="{LEAF_MID}"/>
<circle cx="31" cy="8" r="4.8" fill="{LEAF_LIGHT}"/>
<circle cx="28.8" cy="6.6" r="1.9" fill="{LEAF_TIP}"/>
""")


# Leaf: the stem at the pointed end of the Leaf button.
write("leaf-stem.svg", 22, 22,
      f'<path d="M20 2C14 6 8.4 12.4 3 20" fill="none" stroke="#d98b5c" stroke-width="2.6" stroke-linecap="round"/>')


# Sketch: one hand-drawn loop around the button, slightly wobbly, overlapping
# where the pen started and finished.
def sketch_loop(w=270, h=76, inset=5, seed=4):
    rng = random.Random(seed)
    r = (h - inset * 2) / 2
    cx_l, cx_r, cy = inset + r, w - inset - r, h / 2
    pts = []
    straight = cx_r - cx_l
    total = 2 * straight + 2 * math.pi * r
    # Clockwise round a stadium by arc length (two straights, two semicircles),
    # starting near the top-left and running on past the start so the ends
    # overlap like a pen stroke.
    for i in range(46):
        s = (i / 40) * total % total
        if s < straight:
            x, y = cx_l + s, cy - r
        elif s < straight + math.pi * r:
            a = (s - straight) / r - math.pi / 2
            x, y = cx_r + r * math.cos(a), cy + r * math.sin(a)
        elif s < 2 * straight + math.pi * r:
            x, y = cx_r - (s - straight - math.pi * r), cy + r
        else:
            a = (s - 2 * straight - math.pi * r) / r + math.pi / 2
            x, y = cx_l + r * math.cos(a), cy + r * math.sin(a)
        wob = 1.6 if 0 < i < 45 else 0.4
        pts.append((x + rng.uniform(-wob, wob), y + rng.uniform(-wob, wob) + (i / 45) * 2.2))
    # Catmull-Rom to cubic Bézier for a smooth hand-drawn line.
    d = f"M{f(pts[0][0])} {f(pts[0][1])}"
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{f(c1[0])} {f(c1[1])} {f(c2[0])} {f(c2[1])} {f(p2[0])} {f(p2[1])}"
    return d


# A pencil, not a marker: thinner, and in a warm brown that sits with the
# apricot rather than outlining it in black.
write("sketch-line.svg", 270, 76,
      f'<path d="{sketch_loop()}" fill="none" stroke="#8a5434" stroke-width="1.35" '
      f'stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>',
      stretch=True)
