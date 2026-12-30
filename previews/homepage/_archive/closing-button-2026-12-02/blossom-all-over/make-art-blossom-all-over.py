"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 11 takes Blossom, the one look of round 10 the owner liked, and carries
it across the whole button instead of only its ends: eight readings of
flowers in blossom, each one drawing the button's own size (340 x 64) that
covers the face, words included. Flowers under the words are kept small and
few, and the stylesheet quietens the pattern there, so the words stay clear.

The colours sit on Wildflower II's apricot (#ffb37f to #ffcda0): cream and
blush petals lighter than the face, with small deeper middles.
"""
import math
import pathlib
import random

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

W, H = 340, 64
CX, CY = 170, 34  # the middle of the words

CREAM = "#fff3e5"
CREAM_2 = "#ffe6cc"
WHITE = "#fffaf4"
BLUSH = "#ffded6"
BLUSH_2 = "#ffd0c4"
BUTTER = "#fff0bf"
GOLD = "#f6b45a"
CENTRE = "#f29b67"
ROSE = "#ec9c90"
SAGE = "#bfd0ad"
BARK = "#d29a7a"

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


def edge(x):
    """0 under the middle of the words, 1 at either end of the button."""
    return min(1.0, abs(x - CX) / CX)


def pack(rnd, passes, gap, taken=(), bounds=(-6, -6, W + 6, H + 6), tries=400):
    """Place round things without overlapping. Each pass is (count, size), where
    size(x, y) gives the radius wanted at a point (0 for none there) and
    gap(x, y) the space to keep round it."""
    placed, out = list(taken), []
    for count, size in passes:
        for _ in range(count):
            for _ in range(tries):
                x, y = rnd.uniform(bounds[0], bounds[2]), rnd.uniform(bounds[1], bounds[3])
                r = size(x, y)
                if r <= 0:
                    continue
                g = gap(x, y)
                if all(math.hypot(x - px, y - py) >= r + pr + g for px, py, pr in placed):
                    placed.append((x, y, r))
                    out.append((x, y, r))
                    break
    return out


def poisson(w, h, r, seed, k=30):
    """Points no closer than r, spread evenly but not in rows (Bridson's method)."""
    rnd = random.Random(seed)
    cell = r / math.sqrt(2)
    gw, gh = int(math.ceil(w / cell)), int(math.ceil(h / cell))
    grid = [[None] * gh for _ in range(gw)]
    points, active = [], []

    def add(p):
        points.append(p)
        active.append(p)
        grid[int(p[0] / cell)][int(p[1] / cell)] = p

    add((rnd.uniform(0, w), rnd.uniform(0, h)))
    while active:
        i = rnd.randrange(len(active))
        px, py = active[i]
        for _ in range(k):
            a = rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(r, 2 * r)
            qx, qy = px + d * math.cos(a), py + d * math.sin(a)
            if not (0 <= qx < w and 0 <= qy < h):
                continue
            gx, gy = int(qx / cell), int(qy / cell)
            if all(grid[ix][iy] is None or (grid[ix][iy][0] - qx) ** 2 + (grid[ix][iy][1] - qy) ** 2 >= r * r
                   for ix in range(max(gx - 2, 0), min(gx + 3, gw))
                   for iy in range(max(gy - 2, 0), min(gy + 3, gh))):
                add((qx, qy))
                break
        else:
            active.pop(i)
    return points


# --- Flowers -----------------------------------------------------------------
def ring(x, y, r, turn, n=5):
    return [(x + r * math.cos(math.radians(turn + k * 360 / n)), y + r * math.sin(math.radians(turn + k * 360 / n)))
            for k in range(n)]


def blossom(x, y, r, turn, petal, middle, middle_size=.22):
    """Round 10's blossom: five oval petals and a small round middle."""
    petals = "".join(f'<ellipse cx="{f(x)}" cy="{f(y - r * .52)}" rx="{f(r * .36)}" ry="{f(r * .5)}" '
                     f'transform="rotate({f(turn + k * 72)} {f(x)} {f(y)})"/>' for k in range(5))
    return f'<g fill="{petal}">{petals}</g><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * middle_size)}" fill="{middle}"/>'


def cherry_petal(r):
    """A cherry-blossom petal pointing up from (0, 0), notched at its tip."""
    return (f"M0 {f(-r * .1)}C{f(-r * .44)} {f(-r * .28)} {f(-r * .54)} {f(-r * .8)} {f(-r * .22)} {f(-r * .99)}"
            f"L0 {f(-r * .84)}L{f(r * .22)} {f(-r * .99)}C{f(r * .54)} {f(-r * .8)} {f(r * .44)} {f(-r * .28)} 0 {f(-r * .1)}Z")


def cherry(x, y, r, turn, petal, middle):
    d = cherry_petal(r)
    petals = "".join(f'<path transform="translate({f(x)} {f(y)}) rotate({f(turn + k * 72)})" d="{d}"/>' for k in range(5))
    stamens = "".join(f'<circle cx="{f(sx)}" cy="{f(sy)}" r="{f(r * .045 + .25)}"/>'
                      for sx, sy in ring(x, y, r * .3, turn - 54))
    return (f'<g fill="{petal}">{petals}</g><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .15)}" fill="{middle}"/>'
            f'<g fill="{middle}">{stamens}</g>')


def falling_petal(x, y, size, angle, fill):
    """A single petal on the air: narrower than the petals of a whole flower
    and only lightly notched, so that small it reads as a petal, not a heart."""
    s = size
    d = (f"M0 0C{f(-s * .46)} {f(-s * .2)} {f(-s * .46)} {f(-s * .84)} {f(-s * .14)} {f(-s)}"
         f"L0 {f(-s * .93)}L{f(s * .14)} {f(-s)}C{f(s * .46)} {f(-s * .84)} {f(s * .46)} {f(-s * .2)} 0 0Z")
    return (f'<path transform="translate({f(x)} {f(y)}) rotate({f(angle)}) translate(0 {f(s * .5)}) scale(.82 1)" '
            f'd="{d}" fill="{fill}"/>')


def daisy(x, y, r, turn, petal, middle, n=13):
    petals = "".join(f'<ellipse cx="{f(x)}" cy="{f(y - r * .56)}" rx="{f(r * .15)}" ry="{f(r * .44)}" '
                     f'transform="rotate({f(turn + k * 360 / n)} {f(x)} {f(y)})"/>' for k in range(n))
    return f'<g fill="{petal}">{petals}</g><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .28)}" fill="{middle}"/>'


def little(x, y, r, turn, petal, middle):
    """A small flower of five round petals, as printed on cotton."""
    petals = "".join(f'<circle cx="{f(px)}" cy="{f(py)}" r="{f(r * .42)}"/>' for px, py in ring(x, y, r * .55, turn))
    return f'<g fill="{petal}">{petals}</g><circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .26)}" fill="{middle}"/>'


def big_bloom(x, y, r, turn, petal, middle, stamens=True):
    """Blossom at a large size: the same five petals, a small middle and a fine
    ring of stamens round it."""
    dots = "".join(f'<circle cx="{f(sx)}" cy="{f(sy)}" r=".9"/>' for sx, sy in ring(x, y, r * .25, turn - 54, 8))
    return blossom(x, y, r, turn, petal, middle, middle_size=.12) + (f'<g fill="{middle}">{dots}</g>' if stamens else "")


def bud(x, y, r, angle, fill):
    return (f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r * .74)}" ry="{f(r)}" fill="{fill}" '
            f'transform="rotate({f(angle)} {f(x)} {f(y)})"/>')


def leaf(x, y, angle, length, width, fill):
    """An almond leaf growing from (x, y) in the direction of angle (degrees)."""
    w = width / 2
    return (f'<path transform="translate({f(x)} {f(y)}) rotate({f(angle - 90)})" '
            f'd="M0 0C{f(-w)} {f(length * .3)} {f(-w * .8)} {f(length * .72)} 0 {f(length)}'
            f'C{f(w * .8)} {f(length * .72)} {f(w)} {f(length * .3)} 0 0Z" fill="{fill}"/>')


def bough(p0, p1, p2, p3, w0, w1, colour, n=14):
    """A branch along one cubic curve, thinning from w0 to w1."""
    def at(t):
        u = 1 - t
        return (u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
                u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1])
    pts = [at(i / n) for i in range(n + 1)]
    strokes = "".join(f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}" stroke-width="{f(w0 + (w1 - w0) * (i + .5) / n)}"/>'
                      for i, (a, b) in enumerate(zip(pts, pts[1:])))
    return f'<g fill="none" stroke="{colour}" stroke-linecap="round">{strokes}</g>'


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


# --- Blossom -----------------------------------------------------------------
# Round 10's blossom carried right across: heaped and large at the ends, small
# and spaced out under the words, a few loose petals between.
def blossom_look():
    rnd = random.Random(11)

    def size(x, y):
        return (4.6 + 8.6 * edge(x) ** 1.4) * rnd.uniform(.84, 1.1)

    flowers = pack(rnd, [(16, size), (34, lambda x, y: size(x, y) * .62)], lambda x, y: 9 - 7.5 * edge(x))
    petals = pack(rnd, [(16, lambda x, y: rnd.uniform(2.4, 3.4))], lambda x, y: 3, taken=flowers)
    return ("".join(blossom(x, y, r, rnd.uniform(0, 72), CREAM if rnd.random() < .6 else CREAM_2, CENTRE)
                    for x, y, r in flowers)
            + "".join(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r * .62)}" ry="{f(r)}" fill="{CREAM_2}" '
                      f'transform="rotate({f(rnd.uniform(0, 180))} {f(x)} {f(y)})"/>' for x, y, r in petals))


write("blossom.svg", W, H, blossom_look())


# --- Cherry blossom ----------------------------------------------------------
# Cherry blossom in blush, clustered towards the ends as if the branches were
# just out of sight, and petals carried across the button on the air.
def cherry_look():
    rnd = random.Random(23)

    def big(x, y):
        return (8.6 + 3.4 * edge(x)) * rnd.uniform(.86, 1.08) if edge(x) > .56 else 0

    def small(x, y):
        return (4.4 + 3.4 * edge(x)) * rnd.uniform(.86, 1.08) if edge(x) > .3 else 0

    flowers = pack(rnd, [(10, big), (14, small)], lambda x, y: 2.5)
    petals = pack(rnd, [(30, lambda x, y: rnd.uniform(2.6, 3.8))], lambda x, y: 5 + 5 * (1 - edge(x)), taken=flowers)
    return ("".join(cherry(x, y, r, rnd.uniform(0, 72), BLUSH if rnd.random() < .6 else BLUSH_2, ROSE)
                    for x, y, r in flowers)
            + "".join(falling_petal(x, y, r * 1.7, rnd.uniform(-80, 40), BLUSH if rnd.random() < .5 else BLUSH_2)
                      for x, y, r in petals))


write("cherry-blossom.svg", W, H, cherry_look())


# --- Little flowers ----------------------------------------------------------
# A small-flower print, like a cotton dress: the same small flowers, evenly
# spread but not in rows, over the whole button.
def little_look():
    rnd = random.Random(5)
    out = []
    for x, y in poisson(W + 12, H + 12, 12.5, 5):
        x, y = x - 6, y - 6
        if rnd.random() < .8:
            out.append(little(x, y, rnd.uniform(3.7, 4.7), rnd.uniform(0, 72), CREAM if rnd.random() < .55 else BLUSH, GOLD))
        else:
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(1.3, 1.8))}" fill="{CREAM_2}"/>')
    return "".join(out)


write("little-flowers.svg", W, H, little_look())


# --- Big blooms --------------------------------------------------------------
# A few blossoms nearly as large as the button is tall, one at each end and one
# behind the words in a tint barely off the face, with small ones between.
def big_look():
    return (big_bloom(172, 34, 33, 0, "#ffdcbd", "#ffd0a8", stamens=False)
            + big_bloom(24, 38, 27, 10, CREAM_2, CENTRE)
            + big_bloom(318, 24, 26, 40, CREAM_2, CENTRE)
            + "".join(blossom(x, y, r, t, CREAM, CENTRE) for x, y, r, t in
                      ((84, 8, 8.5, 20), (64, 56, 6, 50), (254, 56, 8, 8), (272, 8, 6, 30), (118, 58, 5, 60),
                       (226, 8, 5, 12))))


write("big-blooms.svg", W, H, big_look())


# --- Blossom branch ----------------------------------------------------------
# Two flowering branches, one reaching in along the top from the left and one
# along the foot from the right, so the words sit between them.
def branch_look():
    out = [bough((-8, 18), (40, 0), (96, 2), (150, 10), 2.6, 1.5, BARK),
           bough((150, 10), (176, 14), (196, 8), (216, 3), 1.5, .8, BARK),
           bough((58, 4), (60, -1), (64, -4), (70, -7), 1.2, .7, BARK),
           bough((112, 7), (116, 11), (120, 13), (126, 14), 1.1, .7, BARK),
           bough((348, 46), (300, 64), (244, 62), (190, 54), 2.6, 1.5, BARK),
           bough((190, 54), (164, 50), (144, 56), (124, 60), 1.5, .8, BARK),
           bough((282, 61), (278, 65), (274, 68), (268, 71), 1.2, .7, BARK),
           bough((234, 58), (230, 54), (226, 51), (220, 49), 1.1, .7, BARK)]
    flowers = [(14, 10, 8, 5), (38, 13, 6, 30), (88, 5, 7, 12), (154, 4, 5.5, 50), (186, 14, 4.5, 20),
               (326, 54, 8, 15), (300, 51, 6, 40), (252, 58, 7, 8), (190, 61, 5.5, 60), (156, 52, 4.5, 25)]
    buds = [(70, -6, 2.6, 30), (128, 15, 2.2, 60), (216, 3, 2, 70), (64, 8, 2, -20),
            (268, 70, 2.6, 210), (220, 48, 2.2, 240), (124, 60, 2, 250), (276, 53, 2, 160)]
    out += [blossom(x, y, r, t, CREAM if i % 3 else WHITE, CENTRE) for i, (x, y, r, t) in enumerate(flowers)]
    out += [bud(x, y, r, a, BLUSH_2) for x, y, r, a in buds]
    # A few petals let go, drifting across between the branches.
    out += [falling_petal(x, y, s, a, CREAM if i % 2 else BLUSH) for i, (x, y, s, a) in enumerate(
        ((104, 27, 4.2, -30), (134, 45, 3.8, 20), (160, 23, 3.6, -60), (198, 42, 4, 40), (228, 27, 4.2, -10),
         (250, 40, 3.6, 70), (62, 30, 4, 10), (290, 30, 4, -40)))]
    return "".join(out)


write("blossom-branch.svg", W, H, branch_look())


# --- Meadow ------------------------------------------------------------------
# Many kinds of small flower together, as in a meadow in spring: blossom,
# daisies, little blush flowers and buds, with a few sage leaves among them.
def meadow_look():
    rnd = random.Random(31)

    def big(x, y):
        return (5.6 + 3 * edge(x)) * rnd.uniform(.88, 1.1)

    def small(x, y):
        return rnd.uniform(3.2, 4.4)

    spots = pack(rnd, [(14, big), (30, small), (20, lambda x, y: rnd.uniform(1.8, 2.4))], lambda x, y: 7 - 5 * edge(x))
    leaves, flowers = [], []
    for x, y, r in spots:
        turn = rnd.uniform(0, 72)
        if r > 5:
            flowers.append(daisy(x, y, r, turn, WHITE, GOLD) if rnd.random() < .45 else blossom(x, y, r, turn, CREAM, CENTRE))
            if rnd.random() < .6:
                a = rnd.uniform(0, 360)
                leaves.append(leaf(x, y, a, r * 1.9, r * .8, SAGE))
        elif r > 3:
            flowers.append(little(x, y, r, turn, BLUSH if rnd.random() < .6 else BUTTER, CENTRE))
        else:
            flowers.append(bud(x, y, r, rnd.uniform(0, 180), BUTTER if rnd.random() < .5 else BLUSH_2))
    return "".join(leaves + flowers)


write("meadow.svg", W, H, meadow_look())


# --- Daisies -----------------------------------------------------------------
def daisies_look():
    rnd = random.Random(47)

    def size(x, y):
        return (5 + 6.6 * edge(x) ** 1.3) * rnd.uniform(.86, 1.1)

    spots = pack(rnd, [(14, size), (28, lambda x, y: size(x, y) * .66)], lambda x, y: 8 - 6 * edge(x))
    return "".join(daisy(x, y, r, rnd.uniform(0, 30), WHITE if rnd.random() < .6 else CREAM, GOLD) for x, y, r in spots)


write("daisies.svg", W, H, daisies_look())


# --- Blossom print -----------------------------------------------------------
# Blossom repeated in even rows, each row half a step along from the last, the
# way flowers repeat on printed fabric.
def print_look():
    out = []
    for row, y in enumerate(range(-2, H + 14, 22)):
        for col, x in enumerate(range(-10 + (17 if row % 2 else 0), W + 20, 34)):
            out.append(blossom(x, y, 7.2, 14 * (col + row), CREAM if (col + row) % 2 else BLUSH, CENTRE))
            out.append(f'<circle cx="{f(x + 17)}" cy="{f(y + 11)}" r="1.6" fill="{CREAM_2}"/>')
    return "".join(out)


write("blossom-print.svg", W, H, print_look())
