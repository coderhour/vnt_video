# Build brief: 2026-11-30-altitude-twin-incircles

AMC 10-style explainer, question `amc_practice_amc10_geometry_template:c5-058` (difficulty 5). Answer **10√2** (choice D,
index 3). Variant (radii 5 and 12) answer **13√2**. App-first: `meta.json` has `"mp4": "pending"` (description has a
`CHAPTERS` placeholder line: replace it with the tts.py chapter list).
`narration.json` (55 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860. Figure in the left half (x 60-940), equation rows
on a right panel (x 980-1880). Radicals in KaTeX (`10\\sqrt{2}`), >= 48 px.

Bank prompt (verbatim on the question card): "In right triangle \(ABC\), the right angle is at \(C\), and \(\overline{CD}\) is the
altitude to the hypotenuse. The circles inscribed in triangles \(ACD\) and \(BCD\) have radii \(6\) and \(8\). What is the
distance between the centers of these two circles?"
Choices A-E: 2√2, 10, 14, 10√2, 14√2.

Hook pattern: **trap-first** (assigned; fits: 14 = 6 + 8 is the most tempting wrong choice). Sign-off "You have got this!" ->
`<SignOff start={at(recap, 2, 0.1)} text="You have got this!" />`. Thumb hook: **"Think It's 14?"** (title: "Incircles 6 and 8:
How Far Apart? | AMC 10 Geometry"; no shared words).

## The actual triangle (verify.py)
AC = 30, BC = 40, AB = 50, CD = 24, AD = 18, BD = 32. Incircle of ACD r = 6, of BCD r = 8. Incircle of ABC r = 10.
So every figure below is exactly to scale: nothing misleads (the vertical gap of 2 between the centers really is small).

## Figure 1: bank orientation (intro, question, asked, try1)
Bank SVG scaled x2.6 and shifted +(200,170) (14.3 px per unit):
A (629, 742), B (200, 170), C (200, 742), D (474.6, 536.1). Right-angle mark at C (square 23 px) and at D on CD/AB.
Circle r6: centre (457.4, 656.2), radius 85.8 px. Circle r8: centre (314.4, 513.2), radius 114.4 px. Centre dots r = 5 px.
Labels: A (665, 780), B (200, 130), C (165, 780), D (505, 515). Radius tags: "6" (dashed radius from the r6 centre straight
down to AC at (457.4, 742); tag at (430, 715)), "8" (dashed radius from the r8 centre left to BC at (200, 513.2); tag at (250, 545)).
Distance between centres: dashed dark line between the two centre dots with "?" tag at (360, 560) offset so it doesn't
sit on a circle outline.
Colours: triangle `#333`; altitude CD `#333`; circle r6 primary `#0cc281`; circle r8 secondary `#7b61ff`; centre-gap line dark,
dashed; traps `#ef4343`; correct `#21c45d`.

## Figure 2: flat orientation (sol1, sol2, traps, recap)
D at origin, AB horizontal, C on top, **A on the LEFT, B on the RIGHT** (this is a rigid rotation of figure 1, no flip:
rotate by 126.87 deg clockwise on screen and scale x1.1189 (14.3 -> 16 px/unit); every in-between frame is a valid figure).
16 px per unit, D at (388, 700):
A (100, 700), B (900, 700), C (388, 316), D (388, 700).
Small circle (ACD, r 6): centre I1 (292, 604), radius 96 px, primary green. Big circle (BCD, r 8): centre I2 (516, 572),
radius 128 px, purple.
Labels: A (65, 715), B (930, 715), C (388, 280), D (388, 750) (below AB). Right-angle mark at D (both sides of CD), 22 px.
Squares: 6x6 square D (388,700), (292,700), (292,604), (388,604); 8x8 square D (388,700), (516,700), (516,572), (388,572).
Note both squares share the side along DC: the 6-square's top-right corner (388,604) and the 8-square's top-left (388,572)
are on CD. Draw the 6-square filled light green (opacity ~0.18) and the 8-square light purple, outlines solid.
Big incircle of ABC (traps only): centre (420, 540), radius 160 px, dashed red.
Panel rows on the right (x >= 980). Longest rows: `14^2 + 2^2 = 196 + 4 = 200` and `\sqrt{200} = \sqrt{100 \cdot 2} = 10\sqrt{2}`;
check they end before x 1880 at 56 px.

## Global rules
- No 10√2, √200, 200 or the 14-by-2 triangle before sol1-dist (200 first on L6, √200 on L7, boxed `10\sqrt{2}` on L8 with a
  check on choice D; chime at END of L8). sol2 shows `10\sqrt{2}` again on L9 (chime at END of L9). Only the choice row shows
  10√2 earlier.
- Pre-pause scenes (intro, question, asked, try1) must not show the squares, 45 deg, the gaps 14 / 2, or the centre coordinates.
  The "14" on the intro is ONLY the struck-out trap tag.
- Variant: never show 13√2, 338, 17 or 7 before variant-answer. variant / try2 show the variant figure with "5", "12" and the
  gap line "?" only.
- Point labels (A-D) and length tags >= 48 px.

## Scenes
**intro** (chapter "The question"): figure 1 on screen from frame 0, both circles and the dashed gap line. On L1, a red tag
`6 + 8 = 14\,?` next to the gap line (at about (560, 420), clear of the circles); struck through in red near the end of L1 ("It's wrong").

**question**: question card (prompt + choice row) on the right panel by L1 ("Hi, I'm Vantee.", ~5-8 s). L2 pulse triangle ABC
and the right-angle mark at C. L3 draw-pulse CD and its right-angle mark at D. L4 pulse triangle ACD (light green wash) with circle
r6 + tag "6", then triangle BCD (light purple wash) with circle r8 + tag "8". L5 pulse both centre dots and the gap line with "?".
L6 / L7 pulse choices as read (A, B, C on L6; D, E on L7).

**asked**: L1 two small triangles washed in their colours, a small right-angle mark at D in each (both sides of CD). L2 the
circles pulse (touching points not needed), then the gap line with a "distance = ?" tag.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + figure 1 stay visible.

**sol1-squares** (chapter "Solution 1: corner squares and Pythagoras"):
L1 rigid rotate + scale figure 1 into figure 2 (no flip). Question card shrinks/fades from the right panel.
L2 right-angle marks at D on both sides of CD pulse ("Both have it at D").
L3 highlight circle r6 and sides DA (from D left to A) and DC; mark the two touching points (292, 700) on DA and (388, 604) on DC.
L4 draw the two radii from I1 to those touching points (green), with small right-angle marks where they meet the sides.
L5 tags "6" on the vertical radius (I1 down to DA) and "6" on the horizontal radius (I1 right to DC); row `I_1`: "6 above DA,
6 from DC".
L6 fill the 6x6 square (D, (292,700), I1, (388,604)) and show tag "6 x 6 square".
L7 same for the big circle: radii from I2 (516,572) down to (516,700) and left to (388,572), tags "8", fill the 8x8 square.

**sol1-dist**: L1 dot at D labelled "home base". L2 horizontal arrows on a line just below AB (y ~ 760): from D left to x 292 tagged
"6 left", from D right to x 516 tagged "8 right". L3 row `6 + 8 = 14` (across). L4 vertical tags: I1 height "6", I2 height "8";
show the small vertical gap between y 604 and y 572 as a dark bracket at x ~ 530 labelled "8 - 6 = 2"; row `8 - 6 = 2` (up).
L5 draw the right triangle I1 (292,604) -> (516,604) -> I2 (516,572): horizontal leg labelled 14 (below it), vertical leg 2 (right of
it), right-angle mark at (516,604), hypotenuse = the I1-I2 segment (bold). L6 row `14^2 + 2^2 = 196 + 4 = 200`. L7 rows `\sqrt{200}`
and `200 = 100 \times 2`. L8 row `\sqrt{100}\cdot\sqrt{2} = 10\sqrt{2}` boxed in green; choice D pill ticks; chime at END of L8.

**sol2** (chapter "Solution 2: a hidden 6-8-10 triangle"): figure 2 with both squares, clear the sol1 triangle.
L1 squares pulse. L2 draw diagonals D->I1 (to the upper-left) and D->I2 (to the upper-right), bold. L3 tag "45 deg" in each half of
the 6-square's corner at D (between DA and DI1, and between DI1 and DC); same for the 8-square (between DC and DI2, DI2 and DB).
L4 arc between DI1 and DI2 at D labelled `45^\circ + 45^\circ = 90^\circ`, then a right-angle mark at D between the two diagonals.
L5 row `\sqrt{6^2+6^2} = \sqrt{72} = 6\sqrt{2}` and tag "6√2" on D-I1. L6 tag "8√2" on D-I2, row `8\sqrt{2}`.
L7 highlight triangle D, I1, I2 (light fill), legs tagged. L8 side card: a plain 6-8-10 triangle, then each side gets "x √2"
(`6\sqrt2,\ 8\sqrt2,\ 10\sqrt2`) -- the 10√2 appears here on the card and on the hypotenuse I1-I2 at L8/L9 (allowed: after sol1's reveal).
L9 boxed `10\sqrt{2}`, choice D ticks, chime at END of L9. L10 tip card: "Both centres on diagonals from one right angle -> look for
the right angle between them".

**traps** (chapter "Common traps"): figure 2 left, a trap card per choice on the right (red header with the value; the working below).
L1 card C: `6 + 8 = 14`; on the figure only the horizontal leg (14) of the sol1 triangle in red; the vertical "2" flashes as "forgotten".
L2 card A: `2\sqrt{2}`; ghost a second r6 square on the B side of CD (D, (484,700), (484,604), (388,604)) with its centre ghost at
(484, 604) in red, showing both centres on the same side of CD (ghost centres (6,6) and (8,8)).
L3 card A working: `\Delta = 2,\ 2`, `\sqrt{2^2+2^2} = \sqrt{8} = 2\sqrt{2}`; a tiny red segment from (484,604) to I2 (516,572).
L4 card E: `6\sqrt{2} + 8\sqrt{2} = 14\sqrt{2}`; the two diagonals in red.
L5 animate the 6√2 diagonal swinging to lie on the straight continuation of D-I2 (ghost, dashed red), then snap back and pulse the
right-angle mark at D: "90 deg, not a straight line".
L6 card B: `\sqrt{6^2+8^2} = 10`, then "forgot × √2" in red.
L7 dashed red big incircle of ABC: centre (420, 540), radius 160 px, tag "r = 10" (at about (600, 400), clear of the other circles).

**variant** (chapter "Your turn: radii 5 and 12"): variant figure, flat orientation (9.5 px per unit, D at (238, 700)):
A (119.2, 700), B (922, 700), C (238, 415). Circle ACD r5: centre (190.5, 652.5), radius 47.5 px (green). Circle BCD r12:
centre (352, 586), radius 114 px (purple). Tags "5", "12". Gap line with "?". Card on the right: "Radii 5 and 12. Distance = ?".
(Real triangle: AC 32.5, BC 78, AB 84.5, CD 30, AD 12.5, BD 72.)

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant figure + card visible.

**variant-answer** (chapter "Radii 5 and 12: the answer"):
L1 5x5 square D (238,700), (190.5,700), (190.5,652.5), (238,652.5); 12x12 square D, (352,700), (352,586), (238,586).
L2 rows `5 + 12 = 17` (across), `12 - 5 = 7` (up); the 17-by-7 right triangle I1 -> (352, 652.5) -> I2.
L3 row `17^2 + 7^2 = 289 + 49`. L4 `= 338 = 169 \times 2`. L5 boxed `\sqrt{169}\cdot\sqrt{2} = 13\sqrt{2}`, chime at END of L5.
L6 diagonals D->I1 (5√2), D->I2 (12√2), right-angle mark at D; side card "5-12-13 × √2".

**recap** (chapter "Recap"): figure 2 small on the left with one square highlighted.
L1 key card: "Right triangle: the incircle's centre is one radius from each leg." Show the two radii of the r6 circle with tags "r".
L2 the r x r square at the right angle lights up; card line "-> far corner of an r × r square at the right angle".
L3 card line "then Pythagoras". SignOff at `at(recap, 2, 0.1)` with text "You have got this!".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's 14?" at 96 px, "14?" in red `#ef4343`. Figure: figure 2 (flat triangle, C on top) big
on the right half: green circle r6, purple circle r8, tags "6" and "8", centre dots, and the dashed gap line between the centres
with a big "?" . No squares, no 10√2, no choice row, no captions.
