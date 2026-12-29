# 2026-12-24-hexagon-center-dot (NEAR; dots and flat-group art as in 2026-11-18-hexagon-midpoint-triangles)
Question `amc_practice_amc8_counting_template:c1-552`. Answer **32** (C, index 2). Variant answer **80**.
Prompt: "The figure shows the 6 corners of a regular hexagon and its center. How many triangles have all three vertices among these 7 points?"
Choices: 20, 29, 32, 34, 35.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, edge or blocked marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Bank SVG: regular hexagon, radius 330 px, center px (500, 440), corners at 0, 60, ..., 300 degrees, 6 corner dots + center dot, outline drawn. Truly regular (no labelled lengths). Right panel x >= 960.
**Before the pause: no line through the center, no example triangle that is flat.** Must not show before sol1-total L2: 32, a tick on C; nor "3 flat" before sol1-flat L3.

## Scenes
- intro: figure at frame 0, dots pop. question L2: corners glow, then the center. L3: "7 points".
- asked L1: three dots join into a triangle (two corners 60 degrees apart + center is fine). L2: a same-shape copy elsewhere, "different".
- sol1-pick L1: plan card. L2: slots 7 x 6 x 5 = 210. L3: one triangle's 6 orders, 3 x 2 x 1 = 6. L4: 210 / 6 = 35.
- sol1-flat L1: a flat trio squashes to a line. L2: opposite corners + center, red line. L3: all three red lines, "3 flat". L4: a line sliding over the hexagon meets at most 2 corners. L5: center + a non-opposite pair bends into a real triangle; the three lines stay.
- sol1-total L1: 35 - 3 (no result). L2: = 32, C ticks.
- sol2, two columns "without center" / "with center". L1: headings. L2: 6 x 5 x 4 = 120. L3: 120 / 6 = 20. L4: 6 x 5 / 2 = 15 pairs. L5: 15 - 3 = 12. L6: 20 + 12 = 32. L7: pill.
- traps: L1 E 35 = flat groups kept. L2 D 34 = only one line removed. L3 A 20 = outer corners only. L4-5 B 29 = 35 - 6, each line removed from both ends.
- variant: regular octagon, 8 corners + center, no lines through the center.
- variant-answer L1: 9 x 8 x 7 = 504. L2: 504 / 6 = 84. L3: 4 red lines, "4 flat". L4: 84 - 4 (no result). L5: = 80.
- recap L1: all groups minus flat ones. L2: center dot with its lines. L3 SignOff "Have fun!" with 7 coins.

## Thumb
Hook "Connect Any Three?". The 7 dots and outline; one small ordinary triangle at most, no line through the center, no 32.

## As built (differs from the plan above)
- Figure center (500, 450), so rings clear the chapter pill; octagon R 305, flat side up. Own Composition: only the look comes from the parent.
- asked: the two same-shape triangles are corners 1-2-3 and 4-5-6 (without the center): two center triangles on opposite sides would draw a line through the center before the pause.
- sol1-flat L0-L1: the squashing trio is a free demo on the right, then labelled corner / center / corner. L4: the real (green) triangle runs from "center" to "must".
- sol2 columns are headed "not used" / "used". Choice row stays on the traps; card and picture switch with the highlighted chip.
- Fixed cue offsets: question L3 (choices) 0, 34, 78, 122, 169 = speech-segment starts (157 is "or"), because words.json puts "twenty-nine" and "thirty-two" late.
- Eight `captions` overrides (digits and x signs only); nothing re-voiced.
