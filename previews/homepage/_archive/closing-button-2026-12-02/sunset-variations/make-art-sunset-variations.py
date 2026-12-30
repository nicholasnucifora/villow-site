"""Source of the closing-button artwork. Run it to rewrite the SVGs here.

The sunset scenes reuse the footer's own hills: the two curves in
`../p-meadow-simple.svg`, cropped to the band they occupy and stretched along
the floor of the button. Same shapes, same quiet, so the button and the
footer read as one landscape. Only the colours change, by mood.

Files stretched by CSS carry preserveAspectRatio="none".
"""
import pathlib

# Writes next to this script, so the drawings and their source stay together.
OUT = pathlib.Path(__file__).resolve().parent

APRICOT_DEEP = "#e8935f"
APRICOT_LIGHT = "#ffc48f"
APRICOT_PALE = "#ffd9ae"
CREAM = "#fff7ec"


def write(name, w, h, body, stretch=False, box=None):
    ratio = ' preserveAspectRatio="none"' if stretch else ""
    view = box or f"0 0 {w} {h}"
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="{view}"{ratio}>\n{body.strip()}\n</svg>\n', encoding="utf-8")
    print("wrote", name)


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


# The footer's two hills, exactly as drawn in p-meadow-simple.svg, cropped to
# the band they sit in.
FOOTER_BACK = "M0 653C187 594 322 616 511 661S840 700 1044 651s360-56 556-11v260H0Z"
FOOTER_FRONT = "M0 713c221 38 402-8 608-25s376 37 551 24 304-25 441 8v180H0Z"
FOOTER_BAND = "0 590 1600 210"

HILL_MOODS = {
    # The footer's own sage, unchanged.
    "scene-hills.svg": ("#e0e5d3", "#c7cfb7"),
    # Morning: the same hills a little fresher and greener.
    "scene-hills-dawn.svg": ("#e2ebd0", "#cadbb3"),
    # Evening: the same hills greyed as the light goes.
    "scene-hills-dusk.svg": ("#d8dbc8", "#c0c7b1"),
}
for name, (back, front) in HILL_MOODS.items():
    write(name, 1600, 210,
          f'<path d="{FOOTER_BACK}" fill="{back}"/><path d="{FOOTER_FRONT}" fill="{front}"/>',
          stretch=True, box=FOOTER_BAND)


# Drift: three single hills in the footer's manner, far to near, each wider
# than the button so it can slide without showing an edge.
DRIFT = {
    "scene-far.svg": ("#e8e9d6", "M0 120C160 40 330 30 520 70S880 120 1080 60 1420 20 1600 70V210H0Z"),
    "scene-mid.svg": ("#d7ddc5", "M0 150C200 110 380 96 600 128S960 168 1180 130 1480 100 1600 118V210H0Z"),
    "scene-near.svg": ("#c4cdb1", "M0 178C240 150 460 156 700 170S1100 190 1320 168 1520 152 1600 160V210H0Z"),
}
for name, (fill, d) in DRIFT.items():
    write(name, 1600, 210, f'<path d="{d}" fill="{fill}"/>', stretch=True)
