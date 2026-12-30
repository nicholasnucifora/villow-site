"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 12: one piece of nature per button, drawn with as little as possible.
Each look takes a different subject (the sun, a hill, mountains, the sea,
sand, trees, leaves, clouds, blossom) and draws it in two or three large,
quiet shapes across the whole button, words included. Everything is a tint a
little lighter than Wildflower II's apricot, so the dark lettering stays the
strongest thing on the button.

Each drawing is the button's own size (340 x 64).
"""
import math
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

W, H = 340, 64

# Lighter tints of Wildflower II's apricot (#ffb37f to #ffcda0), faint to clear.
SOFT = "#ffd9b3"
LIGHT = "#ffe4c8"
PALE = "#ffeedc"
CREAM = "#fff6ec"
SUN = "#fff1d4"
MIDDLE = "#f7ac6e"

# Wildflower II's butterfly keeps its own apricots.
APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
WING_CREAM = "#fff7ec"


def write(name, w, h, body, stretch=False):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


def mirrored(w, body):
    return f'<g transform="translate({w} 0) scale(-1 1)">{body}</g>'


def f(n):
    return f"{n:.1f}".rstrip("0").rstrip(".")


def points(pts):
    return " ".join(f"{f(x)} {f(y)}" for x, y in pts)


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


# --- Sun ---------------------------------------------------------------------
# A low sun going down behind the foot of the button, with its glow. It sits
# just past the words so its rim never touches a letter.
write("sun.svg", W, H, f"""
<defs><radialGradient id="glow"><stop offset=".5" stop-color="{SUN}" stop-opacity=".6"/>
<stop offset="1" stop-color="{SUN}" stop-opacity="0"/></radialGradient></defs>
<circle cx="272" cy="66" r="64" fill="url(#glow)"/>
<circle cx="272" cy="66" r="31" fill="{SUN}"/>
""")


# The words sit at about x 95-245 and y 24-45 at full width. Everything drawn
# under them stays below y 46, so no edge runs through a letter.

# --- A tree, shared by Hill and Trees --------------------------------------
def tree(x, ground, height, width, fill):
    """A tree as children draw it: a crown rounded below and drawn up to a
    soft point, on a short trunk a little wider at its foot. (A round crown
    on a straight trunk read as a lollipop.)"""
    r = width / 2
    crown = min(height * .78, width * 1.5)
    top = ground - height
    base = top + crown - r
    crown_path = (f'M{f(x)} {f(top)}C{f(x + r * .62)} {f(top + crown * .26)} {f(x + r)} {f(base - r * .78)} {f(x + r)} {f(base)}'
                  f'A{f(r)} {f(r)} 0 0 1 {f(x - r)} {f(base)}'
                  f'C{f(x - r)} {f(base - r * .78)} {f(x - r * .62)} {f(top + crown * .26)} {f(x)} {f(top)}Z')
    a, b = max(3, width * .15) / 2, max(3, width * .15) * .68
    return (f'<path d="M{f(x - b)} {f(ground + 2)}L{f(x - a)} {f(base)}H{f(x + a)}L{f(x + b)} {f(ground + 2)}Z" fill="{fill}"/>'
            f'<path d="{crown_path}" fill="{fill}"/>')


# --- Hill --------------------------------------------------------------------
# One long hill, low under the words and rising past them to a rounded top at
# the right end, with a single tree.
write("hill.svg", W, H, f"""
<path d="M30 64C80 58 160 53 236 48C262 44 278 28 302 27C322 26 336 31 348 36V64Z" fill="{LIGHT}"/>
{tree(300, 28, 24, 14, PALE)}
""")


# --- Mountains ---------------------------------------------------------------
# A peak at each end with snow, joined by a low ridge that passes under the
# words.
def snowcap(apex, left, right, depth):
    ax, ay = apex

    def down(p, d):
        t = d / (p[1] - ay)
        return ax + (p[0] - ax) * t, ay + d

    lx, ly = down(left, depth)
    rx, ry = down(right, depth * .9)
    return [apex, (rx, ry), (ax + (rx - ax) * .45, ay + depth * 1.25), (ax, ay + depth * .78),
            (ax + (lx - ax) * .5, ay + depth * 1.2), (lx, ly)]


RANGE = [(-30, 64), (50, 9), (104, 54), (166, 49), (238, 55), (292, 17), (372, 64)]
write("mountains.svg", W, H, f"""
<path d="M{points(RANGE)}Z" fill="{LIGHT}"/>
<path d="M{points(snowcap(RANGE[1], RANGE[0], RANGE[2], 12))}Z" fill="{CREAM}"/>
<path d="M{points(snowcap(RANGE[5], RANGE[4], RANGE[6], 11))}Z" fill="{CREAM}"/>
""")


# --- Waves -------------------------------------------------------------------
# One wave breaking at the left end: a round crest curling over towards the
# words, the hollow under its lip open at the front, and the sea running on
# under the words.
write("waves.svg", W, H, f"""
<path fill="{LIGHT}" d="M-6 64V54C14 52 38 46 38 30A22 22 0 1 1 78 42.6A3 3 0 0 1 73 39.3A11 11 0 1 0 57.7 42C64.3 46.6 74 51 88 51.5C140 53 200 50 250 51S320 46 346 47V64Z"/>
""")


# --- Dunes -------------------------------------------------------------------
# Two dunes, each a long sunlit slope up to a sharp crest with the steep side
# beyond it in shade. The second one's slope runs under the words.
write("dunes.svg", W, H, f"""
<path d="M96 64C150 60 204 54 244 48C262 45 274 34 286 26C302 32 326 41 348 45V64Z" fill="{LIGHT}"/>
<path d="M286 26C290 38 300 48 302 64H348V45C326 41 302 32 286 26Z" fill="{SOFT}"/>
<path d="M-6 64V58C18 54 40 40 60 31C74 36 90 48 102 64Z" fill="{LIGHT}"/>
<path d="M60 31C64 42 74 50 76 64H102C90 48 74 36 60 31Z" fill="{SOFT}"/>
""")


# --- Trees -------------------------------------------------------------------
# A tree at the left end and two together at the right, the nearer one paler.
write("trees.svg", W, H, tree(44, 64, 52, 32, LIGHT) + tree(280, 64, 52, 30, LIGHT) + tree(305, 64, 38, 24, PALE))


# --- Leaves ------------------------------------------------------------------
# Two broad leaves on their stalks, one growing up at each end and leaning
# outwards.
def leaf(x, y, angle, length, width, fill, vein, stalk):
    """A leaf whose stalk meets the blade at (x, y), tipped `angle` degrees
    clockwise from straight up."""
    w, n = width / 2, length
    blade = (f'M0 0C{f(-w * 1.15)} {f(-n * .18)} {f(-w * .95)} {f(-n * .72)} 0 {f(-n)}'
             f'C{f(w * .95)} {f(-n * .72)} {f(w * 1.15)} {f(-n * .18)} 0 0Z')
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(angle)})">'
            f'<path d="M0 0L0 {f(stalk)}" stroke="{fill}" stroke-width="2.6" stroke-linecap="round"/>'
            f'<path d="{blade}" fill="{fill}"/>'
            f'<path d="M0 {f(-n * .06)}L0 {f(-n * .84)}" stroke="{vein}" stroke-width="1.3" stroke-linecap="round"/></g>')


write("leaves.svg", W, H, leaf(46, 52, -28, 46, 28, LIGHT, PALE, 20) + leaf(294, 54, 30, 42, 26, LIGHT, PALE, 18))


# --- Clouds ------------------------------------------------------------------
# Three soft clouds, flat underneath: a large one at the left, a small one
# high on the right and a little one low under the words.
def cloud(x, base, puffs, fill):
    """One outline round a row of puffs that all sit on the same flat base."""
    circles = [(x + dx, base - r, r) for dx, r in puffs]

    def upper_meeting(c1, c2):
        (x1, y1, r1), (x2, y2, r2) = c1, c2
        dx, dy = x2 - x1, y2 - y1
        d = math.hypot(dx, dy)
        a = (r1 * r1 - r2 * r2 + d * d) / (2 * d)
        h = math.sqrt(max(r1 * r1 - a * a, 0))
        mx, my = x1 + a * dx / d, y1 + a * dy / d
        p, q = (mx + h * dy / d, my - h * dx / d), (mx - h * dy / d, my + h * dx / d)
        return p if p[1] < q[1] else q

    path = f"M{f(circles[0][0])} {f(base)}H{f(circles[-1][0])}"
    here = (circles[-1][0], base)
    for i in range(len(circles) - 1, -1, -1):
        cx, cy, r = circles[i]
        there = upper_meeting(circles[i], circles[i - 1]) if i else (cx, base)
        turn = (math.atan2(here[1] - cy, here[0] - cx) - math.atan2(there[1] - cy, there[0] - cx)) % (2 * math.pi)
        path += f"A{f(r)} {f(r)} 0 {1 if turn > math.pi else 0} 0 {f(there[0])} {f(there[1])}"
        here = there
    return f'<path d="{path}Z" fill="{fill}"/>'


write("clouds.svg", W, H, cloud(46, 52, [(-30, 8), (-12, 13), (8, 11), (24, 7)], PALE)
      + cloud(290, 30, [(-20, 7), (-4, 11), (14, 8)], CREAM)
      + cloud(196, 63, [(-12, 5), (0, 8), (12, 6)], LIGHT))


# --- Blossom -----------------------------------------------------------------
# Round 10's blossom, with almost all of it taken away: four flowers and two
# loose petals across the whole button.
def blossom(x, y, r, turn, petal, middle):
    petals = "".join(f'<ellipse cx="{f(x)}" cy="{f(y - r * .52)}" rx="{f(r * .36)}" ry="{f(r * .5)}" '
                     f'transform="rotate({f(turn + k * 72)} {f(x)} {f(y)})"/>' for k in range(5))
    return f'<g fill="{petal}">{petals}</g><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .22)}" fill="{middle}"/>'


def petal(x, y, size, angle, fill):
    return (f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(size * .4)}" ry="{f(size * .62)}" fill="{fill}" '
            f'transform="rotate({f(angle)} {f(x)} {f(y)})"/>')


write("blossom.svg", W, H, blossom(30, 40, 15, 10, CREAM, MIDDLE) + blossom(62, 14, 8, 40, PALE, MIDDLE)
      + blossom(306, 24, 12, 25, CREAM, MIDDLE) + blossom(232, 55, 6.5, 60, PALE, MIDDLE)
      + petal(112, 12, 6, 30, PALE) + petal(272, 50, 5.5, -40, PALE))
