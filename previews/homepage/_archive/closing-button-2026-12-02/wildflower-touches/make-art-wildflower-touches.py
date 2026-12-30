"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 13: Wildflower III and a little more. Wildflower II's flower, size and
apricot stay; the butterfly goes. Each touch below adds one small thing at the
button's top-right corner, beside the flower and well away from the words,
drawn with the soft shading of the page's illustrations rather than flat
shapes.

The flower's middle sits 248.5px from the button's left edge and 6.5px below
its top. Each corner drawing has its own frame, placed by the stylesheet so
that point lands at the frame's FLOWER position given below.
"""
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

# Wildflower II's butterfly keeps its own apricots.
APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
WING_CREAM = "#fff7ec"

# The page's sage, deeper at a leaf's foot and lighter towards its tip.
SAGE_DEEP = "#6c9862"
SAGE_LIGHT = "#a6c78c"
SAGE_STEM = "#78a26b"
SAGE_VEIN = "#e6f0da"


def write(name, w, h, body, stretch=False):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


def mirrored(w, body):
    return f'<g transform="translate({w} 0) scale(-1 1)">{body}</g>'


def f(n):
    return f"{n:.2f}".rstrip("0").rstrip(".")


# --- Wildflower II's butterfly and Old sunset's hills, kept for comparison ---
def wing():
    return f"""
<path d="M24 13.6C17 2.6 4.6-.2 2.2 6.6.6 11.4 9 16.6 24 15.8Z" fill="{APRICOT_DEEP}"/>
<path d="M23.4 13.9C17.4 5.1 7 2.9 5 7.7c-1.3 3.2 5.6 7 18.4 7.2Z" fill="{APRICOT_LIGHT}"/>
<circle cx="9.4" cy="8.7" r="2.1" fill="{WING_CREAM}"/>
<path d="M24 16.9C15.6 16.7 7.4 20.3 8.4 25.5 9.4 30.5 18.8 26.1 24 18.7Z" fill="{APRICOT_DEEP}"/>
<path d="M23.4 17.3C16.6 17.5 10.6 20.7 11.2 24.5c.6 3.6 7.6.6 12.2-5.4Z" fill="{APRICOT_PALE}"/>
<rect x="22.2" y="8.6" width="3.6" height="17.6" rx="1.8" fill="#4b3123"/>
<path d="M23.4 9.2C22.4 5.8 20.4 3 17.8 1.8" fill="none" stroke="#4b3123" stroke-width="1.05" stroke-linecap="round"/>
<circle cx="17.6" cy="1.8" r="1.15" fill="#4b3123"/>
"""


write("butterfly-left.svg", 24, 31, wing())
write("butterfly-right.svg", 24, 31, mirrored(24, wing()))
write("sunset-hills.svg", 260, 18, """
<path d="M0 18V9C40 3 82 2 122 6S212 4 260 7V18Z" fill="#a3d18f"/>
<path d="M0 18V12.5C46 8.5 96 11.5 140 10.4S228 11.6 260 11V18Z" fill="#79b36b"/>
""", stretch=True)


# --- Painted flower ----------------------------------------------------------
# Wildflower's flower at the same size and on the same plan (four petals about
# 14 x 10 standing 9.5 out from a raspberry middle, measured from the flat
# one), painted the way the page's illustrations are: each petal a teardrop
# warmer at its foot and paler at its rounded tip, and a lit middle. The
# stylesheet adds a faint shadow under it and turns it, like the flat one.
PETAL = ("M0 -2.6C-2.8 -4.4 -5.2 -7.8 -5 -11.2C-4.8 -14.4 -2.6 -16.4 0 -16.4"
         "C2.6 -16.4 4.8 -14.4 5 -11.2C5.2 -7.8 2.8 -4.4 0 -2.6Z")
write("flower-painted.svg", 35, 35, f"""
<defs>
<linearGradient id="petal" x1="0" y1="1" x2="0" y2="0">
<stop offset="0" stop-color="#f2b04f"/><stop offset=".42" stop-color="#ffd98b"/><stop offset="1" stop-color="#fff2cc"/></linearGradient>
<radialGradient id="middle" cx=".38" cy=".36" r=".72">
<stop offset="0" stop-color="#d8778a"/><stop offset=".6" stop-color="#a9465b"/><stop offset="1" stop-color="#86303f"/></radialGradient>
</defs>
{"".join(f'<path transform="translate(17.5 17.5) rotate({k * 90})" d="{PETAL}" fill="url(#petal)"/>' for k in range(4))}
<circle cx="17.5" cy="17.5" r="3.2" fill="url(#middle)"/>
<circle cx="16.6" cy="16.5" r=".8" fill="#ffe6ea" fill-opacity=".75"/>
""")


# --- Leaves tucked under the flower ----------------------------------------------
# Frame 72 x 48: 18px above the button and 24px past its right edge.
def sage_leaf(x, y, angle, length, half, gradient):
    """A leaf from its foot at (x, y), pointing `angle` degrees clockwise from
    the right, fuller on one side as real leaves are."""
    n, h = length, half
    blade = (f"M0 0C{f(n * .26)} {f(-h * 1.1)} {f(n * .68)} {f(-h)} {f(n)} 0"
             f"C{f(n * .66)} {f(h * .86)} {f(n * .24)} {f(h * .92)} 0 0Z")
    vein = f"M{f(n * .1)} 0Q{f(n * .55)} {f(-h * .1)} {f(n * .9)} 0"
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'
            f'<path d="{blade}" fill="url(#{gradient})"/>'
            f'<path d="{vein}" fill="none" stroke="{SAGE_VEIN}" stroke-opacity=".7" stroke-width=".7" '
            f'stroke-linecap="round"/></g>')


LEAF_GRADIENT = (f'<linearGradient id="leaf"><stop offset="0" stop-color="{SAGE_DEEP}"/>'
                 f'<stop offset="1" stop-color="{SAGE_LIGHT}"/></linearGradient>')

# One leaf lies back along the top of the button; the other hangs past its end.
LEAVES_FLOWER = (38.5, 24.5)
write("flower-leaves.svg", 72, 48, f"""
<defs>{LEAF_GRADIENT}</defs>
{sage_leaf(*LEAVES_FLOWER, 166, 32, 6.2, "leaf")}
{sage_leaf(*LEAVES_FLOWER, 36, 28, 5.6, "leaf")}
""")


# --- A bud beside the flower ---------------------------------------------------
# Frame 56 x 56: 33.5px above the button and 6.5px past its right edge. A
# closed bud stands up on its own stalk, which runs back under the flower.
def bud(x, y, angle, length, half):
    n, h = length, half
    body = f"M0 0C0 {f(-h)} {f(n * .45)} {f(-h * 1.15)} {f(n)} 0C{f(n * .45)} {f(h * 1.15)} 0 {f(h)} 0 0Z"
    seam = f"M{f(n * .15)} {f(h * .2)}Q{f(n * .55)} {f(h * .55)} {f(n * .95)} 0"
    sepal = "M0 0C2 -2.3 5 -2.3 6.5 0C5 1.5 2 1.5 0 0Z"
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'
            f'<path d="{body}" fill="url(#bud)"/>'
            f'<path d="{seam}" fill="none" stroke="#eea95a" stroke-opacity=".7" stroke-width=".7" stroke-linecap="round"/>'
            f'<path d="{sepal}" transform="rotate(-28)" fill="{SAGE_STEM}"/>'
            f'<path d="{sepal}" transform="rotate(28)" fill="{SAGE_STEM}"/></g>')


BUD_FLOWER = (40, 40)
BUD_FOOT = (26, 27)
write("flower-bud.svg", 56, 56, f"""
<defs><linearGradient id="bud"><stop offset="0" stop-color="#f5b562"/><stop offset="1" stop-color="#ffe4a6"/></linearGradient></defs>
<path d="M{f(BUD_FLOWER[0])} {f(BUD_FLOWER[1])}C35 38.5 29.5 34 {f(BUD_FOOT[0])} {f(BUD_FOOT[1])}" fill="none" stroke="{SAGE_STEM}" stroke-width="1.7" stroke-linecap="round"/>
{bud(*BUD_FOOT, -125, 14, 4.8)}
""")
