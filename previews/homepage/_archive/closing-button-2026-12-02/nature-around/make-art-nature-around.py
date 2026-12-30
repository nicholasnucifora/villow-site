"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Round 9 draws in the site's own landscape manner, sampled from the hero
(`../31-original-landscape/trees.webp`, `../31-original-landscape/foreground.webp`,
`../supplied-landscape/backdrop.webp`): bullet-shaped conifers and round
bushes in dark sage, a sage ground whose crest catches the light, cream
clouds with flat bottoms, and the sun only as a glow. As in the hero, nature
gathers at the two ends and leaves the middle open, here for the words.

Everything is drawn in button pixels: the face is 300 x 64. End pieces keep
their size and are pinned to their end; the long pieces along the floor are
stretched to the button's width, so they carry preserveAspectRatio="none".
"""
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

# The hero's trees and ground.
TREE_TOP, TREE_FOOT = "#557a66", "#3f5f50"
BUSH_TOP, BUSH_FOOT = "#6b8d74", "#50705e"
GROUND_CREST, GROUND_FOOT = "#93a874", "#668667"
# Sunset silhouettes in the cat's own oranges.
EMBER_TOP, EMBER_FOOT = "#d9744a", "#c25f37"
EMBER_BUSH_TOP, EMBER_BUSH_FOOT = "#df7d52", "#c9663d"
# The hero's clouds.
CLOUD, CLOUD_SHADE = "#ffefdd", "#f5c9a5"

# Wildflower II's butterfly keeps its own apricots.
APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
WING_CREAM = "#fff7ec"


def write(name, w, h, body, stretch=False, box=None):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    view = box or f"0 0 {w} {h}"
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="{view}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


def mirrored(w, body):
    return f'<g transform="translate({w} 0) scale(-1 1)">{body}</g>'


def gradient(gid, top, foot, y1=0, y2=64):
    return (f'<linearGradient id="{gid}" x1="0" y1="{y1}" x2="0" y2="{y2}" gradientUnits="userSpaceOnUse">'
            f'<stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{foot}"/></linearGradient>')


def conifer(cx, base, h, w, fill):
    l, r, t = cx - w / 2, cx + w / 2, base - h
    # The hero's conifers: full at the foot, drawing in to a soft point.
    return (f'<path d="M{l:g} {base:g}C{l:g} {base - h * .5:g} {cx - w * .1:g} {t + h * .06:g} {cx:g} {t:g}'
            f'C{cx + w * .1:g} {t + h * .06:g} {r:g} {base - h * .5:g} {r:g} {base:g}Z" fill="{fill}"/>')


def bush(cx, base, h, w, fill):
    l, r = cx - w / 2, cx + w / 2
    return (f'<path d="M{l:g} {base:g}C{l:g} {base - h * 1.33:g} {r:g} {base - h * 1.33:g} {r:g} {base:g}Z" '
            f'fill="{fill}"/>')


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


# --- Treeline and Silhouette -------------------------------------------------
# The hero's two stands of trees, one at each end: the taller stand on the
# left, as in the hero, stepping down towards the words.
LEFT_STAND = [
    ("conifer", 6, 56, 22, 10), ("conifer", 17, 58, 35, 13), ("conifer", 29, 57, 27, 11),
    ("bush", 40, 58, 15, 17), ("bush", 51, 59, 11, 14), ("bush", 59, 60, 7, 10),
]
RIGHT_STAND = [
    ("bush", 26, 60, 7, 10), ("bush", 35, 59, 11, 14), ("conifer", 46, 58, 22, 11),
    ("conifer", 58, 57, 30, 12), ("conifer", 69, 56, 21, 10),
]


def stand(trees, prefix, top, foot, bush_top, bush_foot):
    defs = (f'<defs>{gradient(prefix + "t", top, foot, 22, 60)}'
            f'{gradient(prefix + "b", bush_top, bush_foot, 44, 60)}</defs>')
    body = "".join(
        conifer(x, b, h, w, f"url(#{prefix}t)") if kind == "conifer" else bush(x, b, h, w, f"url(#{prefix}b)")
        for kind, x, b, h, w in trees)
    return defs + body


# The ground they stand on: higher at the ends, a few pixels under the words.
GROUND = "M0 50C28 48 58 52 92 57S160 63 206 59 272 49 300 48V64H0Z"

write("trees-left.svg", 80, 64, stand(LEFT_STAND, "l", TREE_TOP, TREE_FOOT, BUSH_TOP, BUSH_FOOT))
write("trees-right.svg", 80, 64, stand(RIGHT_STAND, "r", TREE_TOP, TREE_FOOT, BUSH_TOP, BUSH_FOOT))
write("ground.svg", 300, 64,
      f'<defs>{gradient("g", GROUND_CREST, GROUND_FOOT, 47, 64)}</defs><path d="{GROUND}" fill="url(#g)"/>',
      stretch=True)

write("ember-left.svg", 80, 64, stand(LEFT_STAND, "l", EMBER_TOP, EMBER_FOOT, EMBER_BUSH_TOP, EMBER_BUSH_FOOT))
write("ember-right.svg", 80, 64, stand(RIGHT_STAND, "r", EMBER_TOP, EMBER_FOOT, EMBER_BUSH_TOP, EMBER_BUSH_FOOT))
write("ember-ground.svg", 300, 64,
      f'<defs>{gradient("g", "#d06c43", "#bd5b34", 47, 64)}</defs><path d="{GROUND}" fill="url(#g)"/>',
      stretch=True)


# --- Ridge and Dusk -----------------------------------------------------------
# One hill, the footer's single sweep turned up at both ends so it holds the
# words between them. Its crest catches the light the way the hero's does.
RIDGE = "M0 39C26 38 54 45 88 54S152 63 208 58 274 41 300 39V64H0Z"
write("ridge.svg", 300, 64,
      f'<defs><linearGradient id="h" x1="0" y1="38" x2="0" y2="64" gradientUnits="userSpaceOnUse">'
      f'<stop offset="0" stop-color="#bcc78c"/><stop offset=".45" stop-color="#93ad80"/>'
      f'<stop offset="1" stop-color="#76987a"/></linearGradient></defs><path d="{RIDGE}" fill="url(#h)"/>',
      stretch=True)
write("ridge-dusk.svg", 300, 64,
      f'<defs><linearGradient id="h" x1="0" y1="38" x2="0" y2="64" gradientUnits="userSpaceOnUse">'
      f'<stop offset="0" stop-color="#e4895b"/><stop offset=".5" stop-color="#d3714a"/>'
      f'<stop offset="1" stop-color="#c3603a"/></linearGradient></defs><path d="{RIDGE}" fill="url(#h)"/>',
      stretch=True)


# --- Cloud bank ---------------------------------------------------------------
# The cloud the hero's viewer sits on: puffs heaped up at each end on a low
# bank that runs the whole width, so the button rests on cloud.
def cloud(puffs):
    shade = "".join(f'<circle cx="{x + 1.2:g}" cy="{y + 2.2:g}" r="{r:g}" fill="{CLOUD_SHADE}"/>' for x, y, r in puffs)
    body = "".join(f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{CLOUD}"/>' for x, y, r in puffs)
    return shade + body


write("cloud-left.svg", 90, 64, cloud([(5, 48, 13), (20, 44, 12.5), (35, 50, 10), (48, 55, 7.5), (58, 58.5, 5)]))
write("cloud-right.svg", 90, 64, cloud([(32, 58.5, 5), (43, 55, 8), (57, 48, 12), (73, 45, 12.5), (87, 50, 10.5)]))
write("cloud-floor.svg", 300, 64,
      f'<path d="M0 64V58.6C30 57.6 58 60.2 90 59.4S150 60.4 196 59.6 262 57.8 300 58.6V64Z" fill="{CLOUD_SHADE}"/>'
      f'<path d="M0 64V57.4C30 56.4 58 59 90 58.2S150 59.2 196 58.4 262 56.6 300 57.4V64Z" fill="{CLOUD}"/>',
      stretch=True)


# --- Hilltop -----------------------------------------------------------------
# Ridge with one tree standing on each end of it, a round one on the left and
# a conifer on the right, the way a single tree stands out on a skyline. The
# ridge is laid over them, so their feet go into the hill wherever it is.
def round_tree(cx, ground, crown, trunk, fill, trunk_fill):
    return (f'<rect x="{cx - 1.3:g}" y="{ground - trunk:g}" width="2.6" height="{trunk + 2:g}" rx="1.3" '
            f'fill="{trunk_fill}"/><circle cx="{cx:g}" cy="{ground - trunk - crown * .8:g}" r="{crown:g}" fill="{fill}"/>')


write("hilltop-left.svg", 60, 64,
      f'<defs>{gradient("c", BUSH_TOP, TREE_FOOT, 18, 38)}</defs>'
      + round_tree(31, 44, 8.5, 6.5, "url(#c)", "#56705c"))
write("hilltop-right.svg", 60, 64,
      f'<defs>{gradient("c", TREE_TOP, TREE_FOOT, 18, 44)}</defs>'
      + conifer(36, 51, 21, 9, "url(#c)") + conifer(27, 50, 27, 11, "url(#c)"))


# --- Landscape ----------------------------------------------------------------
# Treeline with the hero's two small clouds in the top corners, so the land is
# under the words and the sky above them: the whole hero, framing the middle.
def sky_cloud(w, h):
    r = h * .62
    return (f'<path d="M{r:g} {h:g}H{w - r * .7:g}A{r * .7:g} {r * .7:g} 0 0 0 {w - r * 1.2:g} {h - r * 1.05:g}'
            f'A{r * 1.15:g} {r * 1.15:g} 0 0 0 {w * .38:g} {h - r * 1.25:g}A{r:g} {r:g} 0 0 0 {r:g} {h:g}Z" '
            f'fill="{CLOUD}"/>')


write("sky-cloud.svg", 28, 11, sky_cloud(28, 11))
