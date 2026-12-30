"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 15 changes what the button is made of rather than drawing things onto
it. The only new drawings are the leaf shadows for Dappled light: two layers
of soft, out-of-focus leaves, drawn in the same simple way as the supporter
notes' Honey light (assets/supporter-nature/leaf-shadows.svg). They are used
as masks, so only their shape matters; the stylesheet gives them their
colour. What else remains here is the art of the looks kept for comparison:
Wildflower II's butterfly and Old sunset's hills. Earlier rounds' drawings
and their sources are in `_archive/closing-button-2026-12-02/`.
"""
import math
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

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


# --- Dappled light: leaf shadows ------------------------------------------
# Both layers are 340 x 120: the button (258 x 64) sits in the middle of them,
# from (41, 28) to (299, 92), with room all round for them to sway without an
# edge ever showing. The words sit roughly from (95, 46) to (245, 74), and the
# leaves are placed to leave that clear.
DAPPLE_W, DAPPLE_H = 340, 120


def leaf(x, y, angle, length, width):
    """A willow leaf from its base at (x, y), pointing along `angle` degrees
    (0 is to the right, 90 straight down)."""
    a = math.radians(angle)
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux

    def at(along, across):
        return (f"{x + ux * length * along + nx * width / 2 * across:.1f} "
                f"{y + uy * length * along + ny * width / 2 * across:.1f}")

    return (f"M{at(0, 0)}C{at(.22, 1.3)} {at(.7, .95)} {at(1, 0)}"
            f"C{at(.7, -.95)} {at(.22, -1.3)} {at(0, 0)}Z")


def bezier(p, t):
    m = 1 - t
    return tuple(m ** 3 * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t ** 3 * p[3][i]
                 for i in (0, 1))


def heading(p, t):
    m = 1 - t
    d = [3 * m * m * (p[1][i] - p[0][i]) + 6 * m * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i])
         for i in (0, 1)]
    return math.degrees(math.atan2(d[1], d[0]))


def twig(points, leaves, stem, droop=.35):
    """A twig along a cubic curve, with leaves at fractions `t` of the way
    along it. Each leaf turns `spread` degrees off the twig to one side, then
    hangs a little towards the ground by `droop`."""
    path = "M" + " ".join(f"{x:.1f} {y:.1f}" for x, y in points[:1])
    path += "C" + " ".join(f"{x:.1f} {y:.1f}" for x, y in points[1:])
    shapes = [f'<path d="{path}" fill="none" stroke="#000" stroke-width="{stem}" stroke-linecap="round"/>']
    for t, spread, length, width in leaves:
        x, y = bezier(points, t)
        angle = heading(points, t) + spread
        angle = (angle + 180) % 360 - 180
        angle += ((90 - angle + 180) % 360 - 180) * droop
        shapes.append(f'<path d="{leaf(x, y, angle, length, width)}"/>')
    return "\n".join(shapes)


def blurred(blur, body):
    return (f'<filter id="soft" x="-20%" y="-20%" width="140%" height="140%">'
            f'<feGaussianBlur stdDeviation="{blur}"/></filter>\n'
            f'<g filter="url(#soft)">\n{body}\n</g>')


near = "\n".join([
    # Across the right-hand end, coming in from the right.
    twig([(354, 24), (322, 34), (294, 50), (262, 68)], [
        (.04, 60, 21, 8), (.14, -54, 20, 7.5), (.26, 62, 22, 8), (.38, -52, 20, 7.5),
        (.5, 58, 21, 8), (.62, -50, 19, 7), (.75, 54, 20, 7.5), (.87, -48, 18, 6.5),
        (1, 0, 17, 6)], 1.5, droop=.25),
    # Hanging into the top-left corner, short of the words.
    twig([(-16, 16), (14, 22), (46, 28), (84, 34)], [
        (.1, 62, 19, 7), (.24, -56, 17, 6), (.38, 62, 20, 7), (.53, -52, 16, 6),
        (.68, 58, 18, 6.5), (.84, -48, 15, 5.5), (1, 0, 14, 5)], 1.3),
    # Rising into the bottom-left corner.
    twig([(-16, 130), (8, 114), (32, 102), (66, 92)], [
        (.15, 56, 19, 7), (.31, -52, 17, 6), (.48, 56, 19, 6.5), (.65, -50, 16, 6),
        (.83, 50, 15, 5.5), (1, 0, 13, 5)], 1.2, droop=.1),
    # A few leaves rising under the right-hand end.
    twig([(354, 126), (330, 112), (310, 104), (284, 98)], [
        (.2, -54, 18, 6.5), (.42, 52, 17, 6), (.64, -50, 16, 6), (1, 0, 14, 5)], 1.2, droop=.1),
])
write("dapple-near.svg", DAPPLE_W, DAPPLE_H, blurred(1.2, near))

far = "\n".join(f'<path d="{leaf(*shape)}"/>' for shape in [
    # Big, soft leaves higher in the tree: a band across the top, round the
    # ends and under the words, never over them.
    (150, 6, 96, 40, 16), (186, 2, 82, 44, 17), (222, 10, 104, 34, 14),
    (120, 128, -86, 40, 16), (160, 132, -98, 44, 17), (262, 130, -72, 48, 18),
    (-4, 60, -4, 64, 22), (356, 62, 184, 72, 22),
])
write("dapple-far.svg", DAPPLE_W, DAPPLE_H, blurred(3.4, far))
