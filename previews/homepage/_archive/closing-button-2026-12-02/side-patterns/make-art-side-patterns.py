"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 10 draws patterns, not pictures: a piece of nature that fills the open
space either side of the words, the way a print fills cloth. Each pattern is
drawn once for the left-hand end of the button (150 x 64, in button pixels)
and turned or mirrored for the right-hand end. The stylesheet clears an oval
round the words, so each pattern fades out before it reaches them.

The colours stay in Villow's own family: tints a little lighter than the
button's orange, towards the light apricot at the top of the Tree Sunset logo
(#ffc18c), so the pattern reads as light on the button rather than shade; and
the footer's sage for the one green pattern.
"""
import math
import pathlib
import random
import sys

sys.setrecursionlimit(10000)

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

W, H = 150, 64

# Lighter tints of the button's orange, from faint to clear.
TINT_1 = "#f19a69"
TINT_2 = "#f5a877"
TINT_3 = "#f8b688"
TINT_4 = "#fbc59a"
# The footer's sage, lifted a little so it reads on the orange.
SAGE_1 = "#c5d3bb"
SAGE_2 = "#d6e0cc"
# The button's own face, for patterns that must cover what is under them.
FACE_TOP, FACE_FOOT = "#ee9262", "#e6834f"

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


def turned(body):
    return f'<g transform="rotate(180 {W / 2:g} {H / 2:g})">{body}</g>'


def pair(name, body, right=mirrored):
    """The left-hand end as drawn, and the right-hand end turned to face it."""
    write(f"{name}-left.svg", W, H, body)
    write(f"{name}-right.svg", W, H, right(W, body) if right is mirrored else right(body))


def f(n):
    return f"{n:.1f}".rstrip("0").rstrip(".")


def leaf(x, y, angle, length, width, fill):
    """An almond leaf growing from (x, y) in the direction of angle (degrees)."""
    w = width / 2
    return (f'<path transform="translate({f(x)} {f(y)}) rotate({f(angle - 90)})" '
            f'd="M0 0C{f(-w)} {f(length * .3)} {f(-w * .8)} {f(length * .72)} 0 {f(length)}'
            f'C{f(w * .8)} {f(length * .72)} {f(w)} {f(length * .3)} 0 0Z" fill="{fill}"/>')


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


# Wildflower II's butterfly: two wings, each carrying half the body.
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

# Old sunset's hills, kept so it can be compared against.
write("sunset-hills.svg", 260, 18, """
<path d="M0 18V9C40 3 82 2 122 6S212 4 260 7V18Z" fill="#a3d18f"/>
<path d="M0 18V12.5C46 8.5 96 11.5 140 10.4S228 11.6 260 11V18Z" fill="#79b36b"/>
""", stretch=True)


# --- Contours --------------------------------------------------------------
# Hills seen from above, as a map draws them: a summit just past the end of
# the button, a small one standing clear inside it and a third over its foot,
# their rings of height wavering and running into each other the way real
# contours do. The hills join at heights of about .34 and .37, so no line is
# drawn near those: a line drawn close to where two hills join is pinched
# into a point.
SUMMITS = [(-8, 32, 24, 22, 1.0), (50, 14, 12, 10, .62), (40, 66, 14, 9, .55)]
LEVELS = [.1, .2, .3, .42, .53, .64, .76, .88]


def height(x, y):
    hills = sum(a * math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / 2) for cx, cy, sx, sy, a in SUMMITS)
    return hills + .028 * math.sin(x / 6.5 + 1.3 * math.sin(y / 9)) + .021 * math.sin(y / 5.5 + x / 14)


def contour_lines(level, x0=-2, y0=-2, x1=W + 2, y1=H + 2, step=1.0):
    nx, ny = int((x1 - x0) / step) + 1, int((y1 - y0) / step) + 1
    v = [[height(x0 + i * step, y0 + j * step) for j in range(ny)] for i in range(nx)]

    def point(key):
        kind, i, j = key
        if kind == "h":
            a, b = v[i][j], v[i + 1][j]
            return x0 + (i + (level - a) / (b - a)) * step, y0 + j * step
        a, b = v[i][j], v[i][j + 1]
        return x0 + i * step, y0 + (j + (level - a) / (b - a)) * step

    links = {}

    def link(p, q):
        links.setdefault(p, []).append(q)
        links.setdefault(q, []).append(p)

    for i in range(nx - 1):
        for j in range(ny - 1):
            tl, tr = v[i][j] > level, v[i + 1][j] > level
            br, bl = v[i + 1][j + 1] > level, v[i][j + 1] > level
            top, right, bottom, left = ("h", i, j), ("v", i + 1, j), ("h", i, j + 1), ("v", i, j)
            crossed = [e for e, cut in ((top, tl != tr), (right, tr != br), (bottom, br != bl), (left, bl != tl)) if cut]
            if len(crossed) == 2:
                link(*crossed)
            elif len(crossed) == 4:
                middle = (v[i][j] + v[i + 1][j] + v[i + 1][j + 1] + v[i][j + 1]) / 4 > level
                if middle == tl:
                    link(top, right)
                    link(bottom, left)
                else:
                    link(top, left)
                    link(bottom, right)

    seen = set()

    def walk(start):
        chain, previous, current = [start], None, start
        seen.add(start)
        while True:
            ahead = [n for n in links[current] if n != previous and n not in seen]
            if not ahead:
                if len(chain) > 2 and start in links[current]:
                    chain.append(start)
                return [point(k) for k in chain]
            previous, current = current, ahead[0]
            chain.append(current)
            seen.add(current)

    lines = [walk(k) for k, n in links.items() if len(n) == 1 and k not in seen]
    lines += [walk(k) for k in list(links) if k not in seen]
    return lines


def simplify(points, eps=.2):
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy)
    worst, index = 0, 0
    for i in range(1, len(points) - 1):
        px, py = points[i]
        d = math.hypot(px - x1, py - y1) if norm == 0 else abs(dy * px - dx * py + x2 * y1 - y2 * x1) / norm
        if d > worst:
            worst, index = d, i
    if worst > eps:
        return simplify(points[:index + 1], eps)[:-1] + simplify(points[index:], eps)
    return [points[0], points[-1]]


def smooth(points):
    """A smooth curve through the points (Catmull-Rom, as cubic Beziers)."""
    closed = len(points) > 3 and points[0] == points[-1]
    if closed:
        points = points[:-1]
    n = len(points)

    def p(i):
        return points[i % n] if closed else points[min(max(i, 0), n - 1)]

    d = f"M{f(points[0][0])} {f(points[0][1])}"
    for i in range(n if closed else n - 1):
        p0, p1, p2, p3 = p(i - 1), p(i), p(i + 1), p(i + 2)
        d += (f"C{f(p1[0] + (p2[0] - p0[0]) / 6)} {f(p1[1] + (p2[1] - p0[1]) / 6)} "
              f"{f(p2[0] - (p3[0] - p1[0]) / 6)} {f(p2[1] - (p3[1] - p1[1]) / 6)} {f(p2[0])} {f(p2[1])}")
    return d + ("Z" if closed else "")


contour_paths = "".join(smooth(simplify(line)) for level in LEVELS for line in contour_lines(level) if len(line) > 3)
pair("contours", f'<path d="{contour_paths}" fill="none" stroke="{TINT_3}" stroke-width="1.15" '
                 f'stroke-linecap="round" stroke-linejoin="round"/>', right=turned)


# --- Waves -----------------------------------------------------------------
# Seigaiha, the old pattern of the sea: rows of fanned waves, each row
# overlapping the one behind it. Each fan is filled with the button's own face
# so it hides the row behind, and its rings are drawn in a light tint.
def waves():
    r, dx, dy = 12, 24, 6
    rings = "".join(f'<circle r="{f(ring)}"/>' for ring in (r - .6, r * .72, r * .44, r * .18))
    out = [f'<defs><linearGradient id="face" x1="0" y1="0" x2="0" y2="{H}" gradientUnits="userSpaceOnUse">'
           f'<stop offset="0" stop-color="{FACE_TOP}"/><stop offset="1" stop-color="{FACE_FOOT}"/>'
           f'</linearGradient><g id="rings" fill="none" stroke="{TINT_3}" stroke-width="1.1">{rings}</g></defs>']
    row, y = 0, -dy
    while y <= H + r:
        x = -r if row % 2 else 0
        while x <= W + r:
            out.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#face)"/><use href="#rings" x="{x}" y="{y}"/>')
            x += dx
        y += dy
        row += 1
    return "".join(out)


pair("waves", waves())


# --- Leaves ----------------------------------------------------------------
# A leaf print: small almond leaves set evenly but not in rows, all leaning
# the same way like leaves in a breeze, the lean drifting across the print.
def leaf_print(colours, seed=7):
    rnd = random.Random(seed)
    out = []
    for x, y in poisson(W + 16, H + 16, 12, seed):
        x, y = x - 8, y - 8
        length = rnd.uniform(9.5, 12.5)
        angle = -40 + 26 * math.sin(x / 23 + y / 17) + rnd.uniform(-15, 15)
        a = math.radians(angle)
        out.append(leaf(x - math.cos(a) * length / 2, y - math.sin(a) * length / 2, angle, length,
                        length * .46, rnd.choice(colours)))
    return "".join(out)


pair("leaves", leaf_print((TINT_2, TINT_3)))
pair("sage-leaves", leaf_print((SAGE_1, SAGE_2)))


# --- Laurel ----------------------------------------------------------------
# A leafy branch following the curve of each end of the button, from the
# bottom round to the top, so the words sit between two branches.
def laurel(colours, stem_colour):
    cx, cy, r, t0, t1 = 46, 34, 23, 70, 290
    arc = [(cx + r * math.cos(math.radians(t0 + (t1 - t0) * k / 40)),
            cy + r * math.sin(math.radians(t0 + (t1 - t0) * k / 40))) for k in range(41)]
    out = [f'<path d="{smooth(arc)}" fill="none" stroke="{stem_colour}" stroke-width="1.5" stroke-linecap="round"/>']
    n = 9
    for k in range(n):
        t = t0 + 10 + (t1 - t0 - 26) * k / (n - 1)
        x, y = cx + r * math.cos(math.radians(t)), cy + r * math.sin(math.radians(t))
        size = 12.5 - 4 * k / (n - 1)
        out.append(leaf(x, y, t + 38, size, size * .5, colours[k % len(colours)]))
        out.append(leaf(x, y, t + 142, size * .92, size * .46, colours[(k + 1) % len(colours)]))
    out.append(leaf(arc[-1][0], arc[-1][1], t1 + 90, 9, 4.6, colours[0]))
    return "".join(out)


pair("laurel", laurel((TINT_3, TINT_2), TINT_2))


# --- Blossom ---------------------------------------------------------------
# Five-petalled blossom heaped at the end and thinning towards the words, with
# a few loose petals going ahead of it.
def blossom(cx, cy, r, turn, petal, middle):
    petals = "".join(
        f'<ellipse cx="{f(cx)}" cy="{f(cy - r * .52)}" rx="{f(r * .36)}" ry="{f(r * .5)}" fill="{petal}" '
        f'transform="rotate({f(turn + k * 72)} {f(cx)} {f(cy)})"/>' for k in range(5))
    return petals + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * .22)}" fill="{middle}"/>'


def loose_petal(x, y, angle, size, fill):
    return (f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(size * .4)}" ry="{f(size * .62)}" fill="{fill}" '
            f'transform="rotate({f(angle)} {f(x)} {f(y)})"/>')


# Whole flowers stay where the pattern is at full strength; only loose petals
# go on into the fade, so no flower is ever seen half-faded.
BLOOMS = [(6, 12, 13, 10), (22, 46, 14, 32), (-4, 40, 10, 50), (40, 16, 9, 20), (12, 64, 8, 4),
          (46, 52, 8, 40), (28, 26, 5.5, 70), (58, 2, 6, 50)]
blossom_body = ("".join(blossom(x, y, r, a, TINT_3 if i % 3 else TINT_4, TINT_1)
                        for i, (x, y, r, a) in enumerate(BLOOMS))
                + loose_petal(60, 26, 30, 6, TINT_3) + loose_petal(66, 44, -20, 5, TINT_2)
                + loose_petal(70, 62, 70, 4.5, TINT_2) + loose_petal(74, 12, -50, 4.5, TINT_2))
pair("blossom", blossom_body, right=turned)


# --- Sunburst --------------------------------------------------------------
# The low sun's rays fanning in from the end, alternate rays a shade lighter.
def sunburst():
    cx, cy, n = -8, 32, 22
    out = []
    for k in range(0, n, 2):
        a0 = math.radians(-90 + 180 * k / n)
        a1 = math.radians(-90 + 180 * (k + 1) / n)
        out.append(f'<path d="M{cx} {cy}L{f(cx + 240 * math.cos(a0))} {f(cy + 240 * math.sin(a0))}'
                   f'L{f(cx + 240 * math.cos(a1))} {f(cy + 240 * math.sin(a1))}Z" fill="{TINT_2}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="17" fill="{TINT_3}"/>')
    return "".join(out)


pair("sunburst", sunburst())
