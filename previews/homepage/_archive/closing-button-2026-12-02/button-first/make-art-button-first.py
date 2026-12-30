"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

The palette is the hero cat's (`../i-cinema-cat-clip.webp`): its orange, the
darker orange of its stripes, its cream chest and the mint cushion it sleeps
on. That orange beside that green is the pairing the owner wants the button
to carry.

Files stretched by CSS carry preserveAspectRatio="none".
"""
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

# The cat. The button's face, lip and lettering in the stylesheet use these.
ORANGE = "#e88656"
STRIPE = "#cf6e45"
CREAM = "#fce8ca"
# Greens for nature drawn on the orange: the cushion's mint, a step deeper so
# it holds its own beside the orange.
MINT_LIGHT = "#c3e5cf"
MINT = "#a6d4b7"
LEAF = "#7fbb95"
LEAF_DEEP = "#5e9e79"
SUN = "#fbb062"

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


# Badge: a round window at the start of the button, the way the hero button
# carries its icon in a mint disc. Inside, a sun going down behind two hills.
write("badge-sunset.svg", 44, 44, f"""
<defs><clipPath id="disc"><circle cx="22" cy="22" r="22"/></clipPath></defs>
<g clip-path="url(#disc)">
<rect width="44" height="44" fill="#fff3df"/>
<circle cx="26" cy="25" r="12" fill="#ffe3b8"/>
<circle cx="26" cy="25" r="8" fill="{SUN}"/>
<path d="M-2 29C8 23.5 17 23.5 25 27.5S39 31 46 26.5V46H-2Z" fill="{MINT}"/>
<path d="M-2 35.5C9 30.5 21 32 29 34.5S41 35.5 46 33V46H-2Z" fill="{LEAF}"/>
</g>
""")


# Valley: Old sunset's hills moved out to the two ends of the button and
# dipping away under the words, so the middle is clear sky. Drawn in pixels
# for a 272px button; CSS stretches it to the actual width.
write("valley.svg", 272, 26, f"""
<path d="M0 1C22 0 42 7 64 17S104 26 126 26H0Z" fill="{MINT}"/>
<path d="M0 10C17 9 34 14 50 20S80 26 94 26H0Z" fill="{LEAF}"/>
<path d="M272 0C250 0 231 7 211 16S174 26 152 26H272Z" fill="{MINT}"/>
<path d="M272 9C255 8 238 13 222 19S194 26 180 26H272Z" fill="{LEAF}"/>
""", stretch=True)


# Grass: clumps of uneven blades with bare ground between, and two small
# flowers per button width, so it reads as a verge rather than a comb.
def blade(x, h, lean, w, fill, b=14):
    return (f'<path d="M{x} {b}C{x + .2} {b - h * .55} {x + lean * .55} {b - h * .88} '
            f'{x + lean + w / 2} {b - h}C{x + w - .3 + lean * .35} {b - h * .6} {x + w} '
            f'{b - h * .3} {x + w} {b}Z" fill="{fill}"/>')


def flower(x, h, b=14):
    top = b - h
    return (f'<path d="M{x} {b}C{x + .4} {b - h * .5} {x - .3} {top + 3} {x + .2} {top + 1.5}" '
            f'fill="none" stroke="{LEAF_DEEP}" stroke-width=".9" stroke-linecap="round"/>'
            + "".join(f'<circle cx="{x + .2 + dx}" cy="{top + dy}" r="1.25" fill="#fff6e6"/>'
                      for dx, dy in ((0, -1.3), (1.25, -.4), (.8, 1.1), (-.8, 1.1), (-1.25, -.4)))
            + f'<circle cx="{x + .2}" cy="{top}" r=".9" fill="{SUN}"/>')


TUFTS = [
    # back blades, deep green
    (3, 9, -1.6, 3.2, LEAF_DEEP), (8, 12.5, .6, 3.4, LEAF_DEEP), (30, 7, -1, 3, LEAF_DEEP),
    (46, 11, -1.8, 3.4, LEAF_DEEP), (51, 13, .4, 3.4, LEAF_DEEP), (76, 8, 1.2, 3, LEAF_DEEP),
    (98, 10, -1.4, 3.2, LEAF_DEEP), (103, 12, 1.2, 3.4, LEAF_DEEP), (124, 7.5, -1, 3, LEAF_DEEP),
    # front blades, lighter
    (5.5, 7, 1.8, 3, LEAF), (11, 8, 2, 3, LEAF), (18, 4, .6, 2.8, LEAF), (24, 3.5, -.6, 2.8, LEAF),
    (33, 4.5, .8, 2.8, LEAF), (48.5, 8, 1.6, 3, LEAF), (54, 6.5, 2.2, 3, LEAF), (62, 4, -.5, 2.8, LEAF),
    (68, 3.5, .6, 2.8, LEAF), (79, 5, -.8, 2.8, LEAF), (88, 4, .5, 2.8, LEAF), (100.5, 7.5, 1.8, 3, LEAF),
    (106, 6, -1.4, 3, LEAF), (114, 4, .6, 2.8, LEAF), (127, 4.5, .8, 2.8, LEAF), (132, 3.5, -.5, 2.6, LEAF),
]
write("grass.svg", 136, 14,
      flower(38, 11) + "".join(blade(*g) for g in TUFTS) + flower(92, 9.5))


# Daisy: a cream daisy and a leaf tucked into the right-hand end of the
# button, drawn in button pixels (62 high) and clear of the words.
def petal(cx, cy, angle, fill):
    return (f'<ellipse cx="{cx}" cy="{cy - 7.6}" rx="3.3" ry="6.4" fill="{fill}" '
            f'transform="rotate({angle} {cx} {cy})"/>')


DX, DY = 44, 37
write("daisy.svg", 64, 62,
      f'<path d="M40 62C32 58 25 50 23 41C31 44 38 51 40 62Z" fill="{MINT_LIGHT}"/>'
      f'<path d="M40 62C35 54 29 47 23 41C32 42 39 50 40 62Z" fill="{MINT}"/>'
      + "".join(petal(DX, DY, a, "#fff4e4" if i % 2 else "#fde6c8")
                for i, a in enumerate(range(8, 368, 36)))
      + f'<circle cx="{DX}" cy="{DY}" r="4.6" fill="#f3a443"/>'
      + f'<circle cx="{DX - 1.1}" cy="{DY - 1.2}" r="2" fill="#f9c46a"/>')


# Sprig: a stem of leaves either side of the words. Each leaf is two halves in
# two greens, the way the site's illustrations shade.
def leaf(x, y, angle, scale=1.0):
    return (f'<g transform="translate({x} {y}) rotate({angle}) scale({scale})">'
            f'<path d="M0 0C-4.2-3-4.4-9 0-12.5Z" fill="{MINT_LIGHT}"/>'
            f'<path d="M0 0C4.2-3 4.4-9 0-12.5Z" fill="{MINT}"/></g>')


SPRIG = (f'<path d="M14 33C13.4 24 12 14 10.4 5" fill="none" stroke="{LEAF}" '
         f'stroke-width="1.7" stroke-linecap="round"/>'
         + leaf(10.4, 6, -6, .95) + leaf(11.6, 15.5, -58) + leaf(12.6, 22.5, 54, .95)
         + leaf(13.5, 29, -66, .78))
write("sprig-left.svg", 24, 34, SPRIG)
write("sprig-right.svg", 24, 34, mirrored(24, SPRIG))
