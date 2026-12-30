# Closing-button study — rejected round, 2 December 2026

Private source only. Nothing active links to this folder.

**The study is closed.** After fifteen rounds the owner chose Wildflower III
and asked for every other design to be removed (see "The decision" at the
end). It is now the closing button's own style in `closing-button.css`;
nothing in this folder is to be brought back without the owner asking.

The owner rejected seven of the nine looks in the first round outright
("absolutely atrocious") and kept Apricot Glaze and Wildflower only as
something to compare against. Removed from the active study:

- Orange Peel, Sunrise Gate, Pull Tab, Flip Sign, Orange Bloom,
  Arcade Press, Feed Window.

**The single reason they failed, worth keeping:** every one of them drew a
*picture of an object* — a peeled orange, a swinging shop sign on screws, a
flower sticker, an arcade cabinet button, a window with traffic-light dots.
They read as craft-fair clipart sitting at the end of a calm, confident
product page, and no amount of refinement fixes the category error. The two
survivors are plain pills; their only crime was being muted and quiet.

Do not reintroduce object metaphors, novelty silhouettes, or hover sequences
that act one out. The replacement set puts the work into the resting state —
colour, material, depth, type and structure — and keeps hover to one instant
or small reversible response, per `AGENTS.md` on the hero button.

## Second rejected round, same day

Ten raised amber-to-red designs (Ember, Marigold, Compass, One Minute, Keycap,
Citrus, Outline, Horizon, Spotlight, Headline) were built and rejected too.
They failed for one reason: **they were raised.** Ledges, drop shadows,
gradients and inner highlights on a site that is flat everywhere else, so the
button read as a foreign object no matter how good the colour was. The colour
was also wrong — it drifted into red rather than staying amber.

Their source is not kept: the whole approach is void, and the flat set replaced
every line of it. What is worth keeping is the rule, which now lives at the top
of `closing-button-study.css`: no ledge, no drop shadow, no gradient, no inner
highlight. Amber, never red, with the site's own deep green as the lettering.

## Third rejected round, same day: the flat amber set

Block, Wipe, Swallow, Split, Twin, Ring, Lens, Corner, Dot and Rise, kept here
as `closing-button-study-flat.css`. Rejected for two reasons the owner gave
directly:

- **Too flat to the point of being jarring.** Removing all depth overcorrected.
  The site is soft, not dead flat — its art (and the app's Tree Sunset logo) uses
  gentle tonal layering, which is depth without a ledge.
- **The gestures were all one idea.** Wipe, Rise, Split, Corner and Lens are the
  same fill sweep pointed in different directions; "instead of going from the
  bottom to the top, it should go from the left to the right" is not a new idea.
  Block and Wipe were also simply a block and a rounded block at rest.

Also: amber `#ffa51f` was "way too ... deep orange". The colour wanted is the
app's light apricot, Tree Sunset (`disconnect/src/utils/themeColors.ts`).

What the owner does like, for the next round: Wildflower. A touch of nature,
fun, a flower that twirls, a soft glow and a small lift on hover — "less is
more".

## Fourth round, same day: the garden accents (in `garden/`)

Sprout, Butterfly, Bloom, Robin, Meadow, Dandelion, Sprig, Ladybird, Clover:
Wildflower's apricot button with a different piece of nature on each. The
owner's verdict: "instead of giving me a bunch of new designs of the button,
you've basically just given me a bunch of different things you put on top of
the same button." The accent animations were also judged worse than
Wildflower's twirl.

What survived: Wildflower II (the apricot colour and the softer 3px lip were
"a bit more aligned"), and the butterfly, which the owner asked to have on
Wildflower II alongside the flower. The art and its generator are kept here.

## Fifth round, same day: interpretations (in `interpretations/`)

Disc, Tile, Sunset, Rings, Leaf, Pebble, Hill and Sketch — the button itself
reinterpreted rather than decorated. The owner picked **Sunset** as "really
cool" and asked for a round of sunset redesigns, because as built it was
"terrible": the colours too strong, too many of them (apricot sky, cream sun,
two greens, a green lip), the label hard to read with the sun glowing behind
it, and a hover that was not cool. "Way more simpler", and nothing in the way
of "Set up your feed" — possibly off-centre. The others were not taken up.

## Sixth round, same day: sunset redesigns (in `sunset-redesigns/`)

Sunrise, Horizon, Full stop, Hillside, Behind and Glow. Rejected: they reduced
the sunset to a mark beside the words — "an orange line, an orange dot" —
when what the owner liked about Old Sunset was the whole scene inside the
button and its "vibe" of slightly different colours. Moving the words off
centre to make room "doesn't make sense", and Behind put the effect outside
the button.

What the owner asked for next, in their words: a cool visualisation *behind*
the text that never obstructs it, real minimal, as subtle as the footer's two
hills; words centred; the sun off-centre so it is not jarring; hills in a
subtle, pastel green rather than two bright ones, so the focus is the orange
sky; any hover effect (the sun rising, a glow) inside the button.

## Seventh round, same day: variations on Old sunset (in `sunset-variations/`)

Meadow, Dawn, Dusk, Glow, Drift, Rings and Haze: Old sunset's scene with the
footer's pastel hills, the sun off to one side and the words centred, each with
a hover inside the button. Rejected: they "look jarring", "just looks like SVG
art", and the background made the words something "you don't really want to
read". "Extremely pastel-y"; the footer's hills, borrowed for subtlety, were
"doing too little". Above all, none of them looked "foundationally ...
clickable". Old sunset remains the favourite "because it looks like a button
that pops out more than the other ones", though "it's really not readable".

What the owner asked for next: a button first, fun and popping, built around
"Set up your feed" in the centre with nature in the button itself, not
necessarily hills, in the orange the app and site use for the hero cat
(`assets/i-cinema-cat-clip.webp`), which complements the green. Refine the
resting state now and leave hover for later; iterate quickly.

## Eighth round, same day: a button first (in `button-first/`)

Cushion, Sun badge, Valley, Grass, Sunrise, Daisy, Sprig and Golden hour, in
the hero cat's orange with a lip and the words on plain orange. (Tabby was
tried and dropped before review.) The owner was "still not a fan":

- Cushion: "I don't know what that is doing."
- Sun badge: "a sun on a hill"; the button itself boring, the badge "just a
  thing on the side".
- Grass: "spikes at the bottom that are green".
- Sunrise: "jarring", "just a circle bottom left".
- Daisy: takes attention from the button, "too much in the corner".
- Sprig: "2 pieces of grass ... floating there", too small to see.
- Golden hour: "isn't doing anything".
- Valley came closest: "I like the idea of Valley. It's subtle." But two
  shades of hill stacked on each other were jarring, the colours (mint
  against the orange) jarred, and the art style looked weird.
- The words looked "slightly higher than it needs to be", although the box
  was centred: the lip and shadow under the face weigh the button down.

What the owner asked for next: nature that is subtle and part of the
button's design, going around the words in the middle.

## Ninth round, same day: nature around the words (in `nature-around/`)

Treeline, Silhouette, Ridge, Dusk, Hilltop, Clouds and Landscape: the hero's
own landscape manner (its trees, ground and clouds) gathered at both ends of an
orange sky, the words 2px below the middle. (Canopy was tried and dropped
before review.) The owner did not like how they looked:

- Dusk was "probably the best" and "feels pretty seamless", but its colours,
  "an orange and then a dark orange", do not fit Villow's theme.
- Clouds was "interesting", but read as "small clouds in the corner".
- The hero's style ("the top style of the YouTube with a stopping point") is
  not wanted here: "This button needs to be something unique."
- Not grass or ground along the bottom.

What the owner asked for next: "nice patterns on the side", some nature that
fills the open space left and right of the words, "super subtle", not taking
attention away, and feeling like part of the button.

## Tenth round, same day: a pattern either side (in `side-patterns/`)

Contours, Waves, Leaves, Sage leaves, Blossom, Laurel and Sunburst: patterns
in tints a little lighter than the cat's orange, filling both ends of the
button and fading out in an oval before the words. (A print of small clouds,
Billows and Wildflowers were tried and dropped before review.) The owner said
"now we're getting somewhere":

- Contours: "an interesting idea", but "a bit too futuristic", and it was odd
  that it "doesn't actually go under the name".
- Waves "doesn't look like waves"; Leaves and Sage leaves do not look like
  leaves either, just "some weird pattern".
- Laurel and Sunburst: not a fan of either.
- Blossom "is definitely the most interesting one here", though the plain
  space behind "Set up your feed" looked odd.
- The orange of the button itself was not liked: Wildflower II's colour is
  preferred.

What the owner asked for next: "a bunch of different interpretations" in
Blossom's vibe, with the pattern throughout the whole button, as long as the
words can still clearly be made out and nothing takes away from them ("That's
the key"), on Wildflower II's colour.

## Eleventh round, same day: blossom across the whole button (in `blossom-all-over/`)

Blossom, Cherry blossom, Little flowers, Big blooms, Blossom branch, Meadow,
Daisies and Blossom print: flowers covering the whole button in Wildflower
II's apricot, quietened behind the words. All rejected: "way too busy now.
All of them." The owner had asked for interpretations of Blossom's vibe and
got eight flower patterns instead: "you really just said, oh, the blossom
went well, let's just do a bunch of flower ones."

What the owner asked for next: genuinely different interpretations, of how a
sun, a hill, a mountain, plants, trees, waves, sand or anything else in
nature could be put in the button, each with far less going on: "Less is
more." Wildflower II's colour stays.

## Twelfth round, same day: one piece of nature each (in `nature-scenes/`)

Sun, Hill, Mountains, Waves, Dunes, Trees, Leaves, Clouds and Blossom: one
subject per button in a few pale shapes on Wildflower II's apricot, on a
340px pill. All rejected: "Really not a fan of any of these." They were
"extremely basic" and did not feel in keeping with the style of the site.
Blossom came closest, but "it takes your attention away from set up your
feed. Like, that's what we need to be the focus." The 340px pill was also
"way longer than it needs to be": "Wildflower 2 is honestly the perfect size
and everything."

What the owner asked for next: Wildflower III, which is Wildflower II without
the butterfly ("probably the best... it's just super simple"), keeping
Wildflower II's size, and perhaps something small added: "spice it up just a
tiny bit more than it currently is".

## Thirteenth round, same day: Wildflower III and a little more (in `wildflower-touches/`)

Wildflower III (Wildflower II without the butterfly), With leaves, With a
bud, Two flowers, Painted flower and Sunlit, all at Wildflower II's size.
"Wildflower 3 is definitely the best." The owner's reminder: "we're trying to
keep it simple and flat". The Painted flower "is just adding a lot of detail",
which is out of keeping with the site's style. Nothing is to be added to the
flower itself; of the leaves: "I don't want you to add anything to that
flower." Two flowers: "that's just weird having it bottom left, you can't even
really see it, and also it's just not creative or interesting in any way."

What the owner asked for next: "something interesting", that "doesn't take
too much attention away, but has something cool to add", as "a bunch of
different takes", still simple and flat, with the flower left as it is.

## Fourteenth round, same day: something for Wildflower III to do (in `wildflower-behaviours/`)

Follows you, In the breeze, Opens as you arrive, Pinned, Out of register and
Sage shadow: Wildflower III exactly, with the flower turning to the pointer,
spun by the pointer or the scroll, or opening as the button scrolled in, or
the button pinned askew, printed off register, or lying on a sage card. The
script in this folder ran the first two. All rejected: "none of these are
really any good." Wildflower III is "still the best one, but like even I
don't even necessarily like that... it's not doing too much for me."
The hero's "Get started", which is what the closing button used to be, is
fine at the top of the page but at the bottom "it just feels extremely
boring". The verdict on the whole study so far: "Everything you've tried is
pretty boring."

**The lesson:** thirteen rounds of small, careful changes to one pale apricot
pill have all read as the same button. Small touches (a flower that tilts, an
outline a few pixels off) don't show. The owner asked to "just keep
trying more stuff", so the next round should change what the button is made
of (light, colour, motion, how it answers the reader), not decorate it.

## Fifteenth round, same day: what the button is made of (in `made-of/`)

Golden hour, Dappled light, Sunlit by you, Comes to meet you, Breathing glow,
Lit words (cocoa and green) and Marigold: bolder looks that changed the
button's light, colour, motion or answer to the pointer rather than
decorating it, all at Wildflower II's size. Honey wash was built and dropped
before review: it read as a plate, not paint. The script in that folder ran
the preset picker and the two pointer looks; `closing-button-picker.html` is
the picker's markup as it stood under the button. The stylesheet there also
holds the last versions of Apricot Glaze, Wildflower II and Old sunset, and
the drawings beside it are the last of `assets/closing-button/`.

## The decision, same day: Wildflower III

The owner's answer to round 15: "lets just go forward with wildflower III and
remove all the other presets of butons". Wildflower III (Wildflower II
without the butterfly) is now the closing button's own style in
`closing-button.css`: the 258 x 64 apricot pill with its lip and lettering,
and the four-petal flower over its top-right corner that turns on hover. The
preset picker, its script, the study stylesheet and every other look are
gone from the page, and the `?closing-button=` preview links no longer do
anything.
