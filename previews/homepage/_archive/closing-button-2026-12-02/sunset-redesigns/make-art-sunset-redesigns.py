"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

Style follows the app's Tree Sunset logo: flat fills, soft tonal layering,
rounded forms, no outlines.

The sunset round keeps to one family of apricot: a pale sky (the button), a
deeper sun, and a deeper ground. No greens — the first Sunset had too many
colours, and its label fought them. Files stretched by CSS carry
preserveAspectRatio="none".
"""
import math, pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
CREAM = "#fff7ec"

SUN = "#f6a46e"
SUN_SOFT = "#ffbd85"
SUN_INNER = "#ffca96"
RAYS = "#ffd3a6"
GROUND = "#eda06e"
GROUND_DEEP = "#e48f5d"


def write(name, w, h, body, stretch=False):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


def f(n):
    return f"{n:.2f}".rstrip("0").rstrip(".")


# Wildflower II's butterfly: two wings, each carrying half the body.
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


# The first Sunset's hills, kept so it can be compared against.
write("sunset-hills.svg", 260, 18, """
<path d="M0 18V9C40 3 82 2 122 6S212 4 260 7V18Z" fill="#a3d18f"/>
<path d="M0 18V12.5C46 8.5 96 11.5 140 10.4S228 11.6 260 11V18Z" fill="#79b36b"/>
""", stretch=True)


# Hillside: one low hill rising to the right, with the logo's tree on its
# crest, both in the ground apricot. The sun is a separate layer behind it.
write("hillside.svg", 190, 40, f"""
<path d="M0 40C36 40 70 27 118 24S176 25 190 29V40Z" fill="{GROUND}"/>
<path d="M130.4 25.4 131.1 15.4H133L133.7 25.4Z" fill="{GROUND_DEEP}"/>
<circle cx="128.3" cy="13.6" r="5.3" fill="{GROUND_DEEP}"/>
<circle cx="135.8" cy="13.8" r="5.1" fill="{GROUND_DEEP}"/>
<circle cx="131.9" cy="9.2" r="6.3" fill="{GROUND_DEEP}"/>
""")


# Behind: a sun and its rays, set behind the top edge of the button so the
# button is the land it rises over. The rays are their own layer so they can
# open out on their own.
write("behind-sun.svg", 40, 40, f"""
<circle cx="20" cy="20" r="18" fill="{SUN_SOFT}"/>
<circle cx="20" cy="20" r="13" fill="{SUN_INNER}"/>
""")


def rays(n=14, inner=24, outer=38, half=4.2, cx=42, cy=42):
    parts = []
    for i in range(n):
        a = math.radians(i * 360 / n)
        da = math.radians(half)
        p1 = (cx + inner * math.cos(a - da), cy + inner * math.sin(a - da))
        p2 = (cx + outer * math.cos(a), cy + outer * math.sin(a))
        p3 = (cx + inner * math.cos(a + da), cy + inner * math.sin(a + da))
        parts.append(f"M{f(p1[0])} {f(p1[1])}L{f(p2[0])} {f(p2[1])}L{f(p3[0])} {f(p3[1])}Z")
    return "".join(parts)


write("behind-rays.svg", 84, 84,
      f'<path d="{rays()}" fill="{RAYS}" stroke="{RAYS}" stroke-width="2.2" stroke-linejoin="round"/>')
