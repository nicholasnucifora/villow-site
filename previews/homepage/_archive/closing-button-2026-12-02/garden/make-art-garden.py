"""Source of the closing-button nature accents. Run it to rewrite the SVGs here.

Style follows the app's Tree Sunset logo: flat fills, soft tonal layering (a
deeper shape under a lighter one), rounded organic forms, no outlines.
Palette: Tree Sunset apricots, leaf greens, Wildflower's butter and berry.
"""
import math, pathlib, random

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

# Palette ---------------------------------------------------------------
LEAF_DEEP = "#5f9a5a"
LEAF = "#72ad65"
LEAF_LIGHT = "#90c57e"
LEAF_TIP = "#a9d595"
STEM = "#669c5b"
APRICOT_DEEP = "#e8935f"
APRICOT = "#f0aa78"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
BUTTER = "#ffe19b"
BUTTER_DEEP = "#f4c45e"
BERRY = "#a44559"
INK = "#3a2920"
CREAM = "#fff7ec"


def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
            f'viewBox="0 0 {w} {h}">\n{body.strip()}\n</svg>\n')


def write(name, w, h, body):
    (OUT / name).write_text(svg(w, h, body), encoding="utf-8")
    print("wrote", name)


def f(n):
    return f"{n:.2f}".rstrip("0").rstrip(".")


def leaf(x, y, angle, length, width, deep=LEAF, light=LEAF_LIGHT):
    """An almond leaf from (x, y) pointing along `angle`, two-tone along its midrib."""
    L, W = length, width
    full = (f"M0 0C{f(L*.25)} {f(-W)} {f(L*.72)} {f(-W)} {f(L)} 0"
            f"C{f(L*.72)} {f(W)} {f(L*.25)} {f(W)} 0 0Z")
    upper = (f"M0 0C{f(L*.25)} {f(-W)} {f(L*.72)} {f(-W)} {f(L)} 0"
             f"C{f(L*.6)} {f(-W*.18)} {f(L*.3)} {f(-W*.12)} 0 0Z")
    t = f'transform="translate({f(x)} {f(y)}) rotate({f(angle)})"'
    return (f'<g {t}><path d="{full}" fill="{deep}"/>'
            f'<path d="{upper}" fill="{light}"/></g>')


# 1. Sprout: a seedling with two leaves opening in a V -------------------
write("sprout.svg", 40, 48, f"""
<path d="M20 48c0-8-.6-15 0-23" fill="none" stroke="{STEM}" stroke-width="3" stroke-linecap="round"/>
{leaf(20, 25, -152, 19, 6.6, LEAF, LEAF_LIGHT)}
{leaf(20, 25, -28, 19, 6.6, LEAF, LEAF_LIGHT)}
<path d="M20 23.4c-2.6-2.8-2.6-6.6 0-9.6 2.6 3 2.6 6.8 0 9.6Z" fill="{LEAF_TIP}"/>
""")


# 2. Butterfly: two wings, each carrying half the body -------------------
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


# 3. Bloom: a closed bud, and the flower it opens into --------------------
STEM_AND_LEAF = f"""
<path d="M20 46c0-6 .4-11 0-18" fill="none" stroke="{STEM}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M20 38c-4.6-.4-8.4-3.4-9.4-7.8 4.6-.4 8.4 2.6 9.4 7.8Z" fill="{LEAF}"/>
<path d="M20 38c-3.6-1.6-6.6-4.2-9.4-7.8 4.6-.4 8.4 2.6 9.4 7.8Z" fill="{LEAF_LIGHT}"/>
"""
write("bloom-bud.svg", 40, 46, f"""
{STEM_AND_LEAF}
<path d="M20 6.5c6.6 5.6 8.6 14.6 3.7 21-2 2.5-5.4 2.5-7.4 0-4.9-6.4-2.9-15.4 3.7-21Z" fill="#ee9670"/>
<path d="M20 6.5c-6.6 5.6-8.6 14.6-3.7 21 1 1.25 2.35 1.85 3.7 1.85-2.5-8-2.3-16.6 0-22.85Z" fill="#f8b58f"/>
<path d="M20 29.6c-3.3 0-6-1.7-7.2-4.8 3.3-.6 5.8.9 7.2 4.8Zm0 0c3.3 0 6-1.7 7.2-4.8-3.3-.6-5.8.9-7.2 4.8Z" fill="{LEAF_DEEP}"/>
""")
# The flower is a head only. It opens over the bud's head and covers it, so
# the one stem stays put and nothing is drawn twice while it changes.
petals = "".join(
    f'<g transform="rotate({a})"><ellipse cy="-8.2" rx="6.8" ry="8.6" fill="{APRICOT_LIGHT}"/>'
    f'<ellipse cy="-9" rx="3.9" ry="5.6" fill="{APRICOT_PALE}"/></g>'
    for a in (0, 72, 144, 216, 288))
write("bloom-flower.svg", 36, 36, f"""
<g transform="translate(18 18.6)">
{petals}
<circle r="5.8" fill="{APRICOT_DEEP}"/>
<circle cx="-1.6" cy="-1.6" r="2.2" fill="#f6b083"/>
<circle cx="1.8" cy="1.3" r=".85" fill="#b86a42"/><circle cx="-.6" cy="2.6" r=".75" fill="#b86a42"/><circle cx="2.6" cy="-1.3" r=".75" fill="#b86a42"/>
</g>
""")


# 4. Robin: a round songbird with the apricot breast ----------------------
# Body and head are separate layers in one coordinate system, so the head can
# tilt on its neck while the bird stays perched.
write("robin-body.svg", 42, 37, f"""
<path d="M19 31.6v4.4M23.4 31.6v4.4" stroke="#6b4a3a" stroke-width="1.5" stroke-linecap="round"/>
<path d="M17.4 36h3.2M21.8 36H25" stroke="#6b4a3a" stroke-width="1.2" stroke-linecap="round"/>
<path d="M10 21.4 1.2 15.6l2.6 10.4Z" fill="#6f5443"/>
<ellipse cx="20" cy="21" rx="13.6" ry="11.2" fill="#8c6d58"/>
<path d="M33.6 19.4c0 7.4-5.7 12.6-12.6 12.6-4.1 0-6.8-1.4-8.6-3.5 4.7.4 9-1.8 11-5.8 2-3.9 1.4-7.8 3.5-10.4 3.7-.4 6.7 2.4 6.7 7.1Z" fill="{APRICOT}"/>
<ellipse cx="22.4" cy="28.8" rx="7.2" ry="3.2" fill="#fff0de"/>
<path d="M8.6 17.8c5.2-3.5 13-3.1 16.9 1.7-4.3 4.5-12.6 4.7-16.9-1.7Z" fill="#735846"/>
""")
write("robin-head.svg", 42, 37, f"""
<circle cx="29" cy="11.4" r="7.7" fill="#8c6d58"/>
<path d="M36.6 12.4c-.2 4.1-3.5 7-7.4 7-2.1 0-3.9-.8-5.1-2.1 2.9-.6 4.5-2.7 5.1-5.3 2.5.2 5.1-.4 7.4.4Z" fill="{APRICOT}"/>
<circle cx="31.1" cy="10.1" r="1.75" fill="#2b1f18"/>
<circle cx="31.65" cy="9.55" r=".6" fill="#fff"/>
<path d="M36.2 10.4 41.4 11.6l-5.2 1.5Z" fill="#c8874e"/>
""")


# 5. Meadow: soft grass and two small flowers ------------------------------
# Blades are wide at the root and bend over at the tip, and each clump rises to
# a soft mound, so it reads as a tuft of grass rather than a row of spikes.
def blades(spec, colour, base):
    parts = []
    for x, h, lean in spec:
        w = 2.9
        parts.append(
            f'<path d="M{f(x-w)} {base}C{f(x-w*.7)} {f(base-h*.5)} {f(x+lean*.4)} {f(base-h*.85)} {f(x+lean)} {f(base-h)}'
            f'C{f(x+lean*.15+1.1)} {f(base-h*.7)} {f(x+w*.8)} {f(base-h*.4)} {f(x+w)} {base}Z" fill="{colour}"/>')
    return "".join(parts)


def mound(n, left, right, peak, low, seed, base):
    rng = random.Random(seed)
    out = []
    for i in range(n):
        t = i / (n - 1)
        x = left + (right - left) * t
        height = low + (peak - low) * math.sin(math.pi * t) ** .8
        out.append((x + rng.uniform(-.8, .8), height * rng.uniform(.82, 1.05),
                    rng.choice([-1, 1]) * rng.uniform(2.2, 4.2)))
    return out


daisy = "".join(
    f'<ellipse cx="0" cy="-3.4" rx="1.7" ry="3.1" fill="#fffdf8" stroke="#eadccb" stroke-width=".45" transform="rotate({a})"/>'
    for a in range(0, 360, 40))
cup = "".join(
    f'<circle cx="0" cy="-2.9" r="2.9" fill="#ffd36a" transform="rotate({a})"/>'
    for a in range(0, 360, 72))
write("meadow.svg", 96, 32, f"""
{blades(mound(15, 4, 92, 23, 9, 7, 32), LEAF_DEEP, 32)}
{blades(mound(13, 9, 88, 17, 7, 11, 32), LEAF, 32)}
<path d="M31 32C30.8 26 31.4 21 32.4 15.5" fill="none" stroke="{STEM}" stroke-width="1.5" stroke-linecap="round"/>
<g transform="translate(32.6 12.6)">{daisy}<circle r="2.1" fill="{BUTTER_DEEP}"/></g>
<path d="M64 32C64.2 27 63.6 22.6 62.6 18.6" fill="none" stroke="{STEM}" stroke-width="1.5" stroke-linecap="round"/>
<g transform="translate(62.4 15.6)">{cup}<circle r="1.7" fill="#e9a03a"/></g>
{blades(mound(11, 14, 84, 11, 5, 3, 32), LEAF_LIGHT, 32)}
""")
write("meadow-small.svg", 36, 24, f"""
{blades(mound(7, 4, 32, 17, 7, 5, 24), LEAF_DEEP, 24)}
{blades(mound(6, 7, 29, 12, 5, 9, 24), LEAF, 24)}
{blades(mound(5, 10, 26, 8, 4, 2, 24), LEAF_LIGHT, 24)}
""")


# 6. Dandelion: a seed head, and the three seeds that will blow away -------
CX, CY, R = 22, 20, 11.5
loose = {-75, -45, -15}


# A real seed head is white on white, which disappears on this page, so the
# clock sits on a soft warm-grey sphere and the filaments are drawn darker.
def seed(angle, inner=3.8):
    a = math.radians(angle)
    x1, y1 = CX + inner * math.cos(a), CY + inner * math.sin(a)
    x2, y2 = CX + R * math.cos(a), CY + R * math.sin(a)
    tuft = "".join(
        f'<path d="M{f(x2)} {f(y2)}l{f(3.1*math.cos(a+math.radians(d)))} {f(3.1*math.sin(a+math.radians(d)))}" '
        f'stroke="#b8a38b" stroke-width=".8" stroke-linecap="round"/>'
        for d in (-40, -13, 13, 40))
    return (f'<path d="M{f(x1)} {f(y1)}L{f(x2)} {f(y2)}" stroke="#a89176" stroke-width=".95" stroke-linecap="round"/>'
            f'{tuft}<circle cx="{f(x2)}" cy="{f(y2)}" r="1.25" fill="#fffdf8" stroke="#b8a38b" stroke-width=".5"/>')


head = "".join(seed(a) for a in range(-180, 180, 30) if a not in loose)
write("dandelion.svg", 44, 58, f"""
<path d="M22 58C22 47 20.6 36 22 25" fill="none" stroke="{STEM}" stroke-width="2.1" stroke-linecap="round"/>
<path d="M21.6 46c-4.2-1.9-7-5.4-7.4-10 4.2 1.1 7 5 7.4 10Z" fill="{LEAF}"/>
<path d="M21.6 46c-3-2.6-5.4-5.8-7.4-10 4.2 1.1 7 5 7.4 10Z" fill="{LEAF_LIGHT}"/>
<circle cx="{CX}" cy="{CY}" r="{R+3}" fill="#f1e5d6"/>
<circle cx="{CX-2}" cy="{CY-2.4}" r="{R-1}" fill="#f8f0e6"/>
{head}
<circle cx="{CX}" cy="{CY}" r="3.5" fill="#b98f66"/>
<circle cx="{CX-1}" cy="{CY-1}" r="1.3" fill="#d4ad85"/>
""")
write("dandelion-seeds.svg", 44, 58, "".join(seed(a) for a in sorted(loose)))


# 7. Sprig: a leafy stem with two apricot berries --------------------------
write("sprig.svg", 60, 40, f"""
<path d="M58 38C45 30 27 17 7 7" fill="none" stroke="#6d9f62" stroke-width="2.3" stroke-linecap="round"/>
{leaf(48, 31.6, -112, 15, 5.4)}
{leaf(42, 27.6, 132, 14.5, 5.2)}
{leaf(34, 22.4, -116, 15, 5.4)}
{leaf(27.4, 18.2, 128, 14, 5)}
{leaf(19.4, 13.6, -120, 13.5, 4.9)}
{leaf(13.2, 10.2, 132, 12.5, 4.6)}
{leaf(7.4, 7.2, -158, 12.5, 4.6)}
<circle cx="52.4" cy="35" r="3.6" fill="{APRICOT}"/>
<circle cx="51.3" cy="33.9" r="1.2" fill="#ffd3ad"/>
<circle cx="56.4" cy="30.6" r="3" fill="{APRICOT_DEEP}"/>
<circle cx="55.6" cy="29.8" r="1" fill="#ffc9a1"/>
""")


# 8. Ladybird, seen from above, facing right -------------------------------
write("ladybird.svg", 26, 20, f"""
<path d="M6.2 3.8 4.6 1.4M11.2 3.1 10.6.8M16.2 3.8l1.4-2.4M6.2 16.2l-1.6 2.4M11.2 16.9l-.6 2.3M16.2 16.2l1.4 2.4" stroke="{INK}" stroke-width="1.15" stroke-linecap="round"/>
<circle cx="20.6" cy="10" r="4.5" fill="{INK}"/>
<circle cx="22.7" cy="8.3" r=".85" fill="#fff"/><circle cx="22.7" cy="11.7" r=".85" fill="#fff"/>
<ellipse cx="11.6" cy="10" rx="9.1" ry="7.7" fill="#e27f6a"/>
<ellipse cx="9.4" cy="6.4" rx="4.6" ry="2" fill="#f2a08b" opacity=".85"/>
<path d="M2.6 10h17.8" stroke="#b65e4d" stroke-width=".9"/>
<circle cx="7.4" cy="6.2" r="1.55" fill="{INK}"/><circle cx="13.6" cy="5.4" r="1.3" fill="{INK}"/>
<circle cx="7.4" cy="13.8" r="1.55" fill="{INK}"/><circle cx="13.6" cy="14.6" r="1.3" fill="{INK}"/>
<circle cx="17.4" cy="7.4" r=".95" fill="{INK}"/><circle cx="17.4" cy="12.6" r=".95" fill="{INK}"/>
""")


# 9. Clover: three leaves on the front, four on the back -------------------
HEART = ("M18 18C13 15 9.4 9.6 11 6.2 12.4 3.4 16.2 3.6 18 6.6 "
         "19.8 3.6 23.6 3.4 25 6.2 26.6 9.6 23 15 18 18Z")
HEART_IN = ("M18 15.2C15.2 13.3 13.1 10 14 8 14.9 6.3 17 6.5 18 8.3 "
            "19 6.5 21.1 6.3 22 8 22.9 10 20.8 13.3 18 15.2Z")


def clover(angles, deep, light):
    leaves = "".join(
        f'<g transform="rotate({a} 18 18)"><path d="{HEART}" fill="{deep}"/>'
        f'<path d="{HEART_IN}" fill="{light}"/></g>' for a in angles)
    return (f'<path d="M18 19c1.2 8 2.2 15 3.8 23" fill="none" stroke="{STEM}" '
            f'stroke-width="2.4" stroke-linecap="round"/>{leaves}'
            f'<circle cx="18" cy="18" r="1.6" fill="{LEAF_DEEP}"/>')


write("clover-three.svg", 36, 42, clover((0, 120, 240), LEAF, LEAF_LIGHT))
write("clover-four.svg", 36, 42, clover((45, 135, 225, 315), "#62ad5e", "#8fd07c") +
      f'<path d="M30.2 2.4l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1Z" fill="{BUTTER}"/>'
      f'<path d="M4.6 30.4l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7Z" fill="{BUTTER}"/>')
