# Builder brief: 2026-12-25-nine-angles-smallest-top

Question id: `amc_practice_amc10_mixed_template:c1-901` (AMC 10, level 4)

Prompt: The nine interior angles of a convex polygon are all whole numbers of degrees and all different. What is the smallest possible value of the largest angle?

Choices A 136°, B 140°, C 144°, D 148°, E 152°. **Answer 144° (C)**: angles 136° to 144° (sum 1260), turns 36° to 44° (sum 360).
Core trick: exterior angles sum to 360, so nine different whole turns have smallest at most 36 (36..44), and the largest interior angle is at least 144.
Variant: EIGHT different whole angles → **139°** (turns 41, 42, 43, 44, 45, 46, 47, 52; interior 139, 138, 137, 136, 135, 134, 133, 128).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below (`--coords` prints the figures, `--captions` the captions). Hook pattern: **guess first** (as assigned).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Captions: `caption_digits` is on, with overrides under `captions`; if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Nearest videos (related, not duplicates): `2026-11-30-angles-under-170` (cap on the angles, asks for the most sides; here the sides are fixed and we squeeze the largest angle),
`2026-12-25-angles-in-a-row-26` (consecutive angles, most sides), `2026-12-24-angles-climb-by-four` (step 4, counts side counts).

## Title + thumb hook
1. **"9 Angles, All Different: How Tight? | AMC 10 Polygon Angles" + "Shrink the Biggest!"** (chosen)
2. "How Small Can the Largest Angle Be? | AMC 10 Polygons" + "Not 140°!"
3. "Nine Angles Squeeze Together | AMC 10 Polygon Angles" + "How Tight?"
4. "No Two Angles Alike in a 9-Gon | AMC 10 Geometry" + "Biggest One?"
5. "Shrink a 9-Gon's Largest Angle | AMC 10 Geometry" + "All Different!"
Pair 1 beats the runner-up (2): the title gives the condition without ruling out a choice, and the thumb gives the goal in three words.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: interior angle purple `#7b61ff`, turn orange `#f59e0b`, moved / leftover degrees teal, answer green `#21c45d`, red `#ef4343` only for ✗ and traps.
- The plain choice row is fine from the start, but **never single out 144 before `sol1-spread[3]`** (there it is a candidate: "largest: 144°, works"), and
  **never light choice C or call 144 the answer before `sol1-proof[5]`**. `sol1-proof[4]` ends on "largest angle = ?".
- No angle values on the 9-gon before `sol1-spread[3]`; no turn values before `sol2-squeeze`.
- **Never show 139, 41 or the 8-gon's values for the variant early**: 41 at `variant-answer[3]`, 52 at [4], 180 − 41 at [5], 139 at [6].
- Never draw a polygon labelled with a list that doesn't add up (135 to 143, turns 37 to 45, 140 to 148, turns 42 to 49 or 41 to 48): no such shape exists. Those lists live in tiles only.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures (px offsets from the centre, y DOWN, corners in clockwise order; checked: exact turns, convex, closed)
**9-gon** (corner: turn / interior), corners P0 to P8: (80.3, -257.1) 36/144, (227.7, -150.1) 42/138, (265.6, 28.6) 38/142, (185.1, 193.8) 44/136, (11.0, 257.1) 37/143,
(-167.0, 202.7) 41/139, (-265.6, 44.9) 39/141, (-243.1, -139.0) 43/137, (-102.3, -257.1) 40/140.
It looks almost regular and it is NOT. While it is unlabelled show a pill "all different" beside it; never add equal-side or equal-angle marks.
The angles are out of order around the shape on purpose (order doesn't matter, only the sum).

**Spread-out 9-gon** (trap E): (58.0, -233.3) 28/152, (208.2, -153.4) 46/134, (254.1, 6.7) 34/146, (202.4, 165.7) 49/131, (43.3, 233.3) 31/149,
(-132.6, 208.6) 43/137, (-247.7, 66.5) 37/143, (-254.1, -117.5) 52/128, (-116.2, -233.3) 40/140.

**8-gon** (variant answer): (91.7, -253.7) 41/139, (245.6, -119.9) 46/134, (256.5, 89.2) 43/137, (118.5, 253.7) 52/128, (-98.4, 246.1) 42/138,
(-252.9, 96.9) 45/135, (-256.5, -112.2) 47/133, (-110.0, -253.7) 44/136.

Scale uniformly; never nudge one corner. Interior labels sit inside at radius ≈ 200, turn labels outside at radius ≈ 350; centre the figure at Y ≈ 450.
**Turn wedge**: extend the arriving side a little past the corner; the turn is the angle between that extension and the next side. Interior + turn = the straight line.

**Level tiles** (sol1-sum[3] to sol1-proof): nine columns, pitch 130 px, on a dashed line labelled "140°". Draw only the DIFFERENCE from 140, as unit blocks (36 px each,
"1 block = 1°") above or below the line, with the angle's value printed under its column (fixed row, clear of the lowest block). Don't draw full-height bars: a cut axis would mislead.

**Turn tiles** (sol2-squeeze, variant-answer): one row of rounded tiles holding the turn values, sum on the right.

## Scenes
**intro** (≤ 8 s). Frame 0: the 9-gon, big, unlabelled, pill "all different".
- line 0: the nine corners pulse one after another. line 1: one corner's wedge glows with "?" and the text "biggest angle: how small?".

**question**: the FULL question card and choice row A to E up from line 0; 9-gon beside it, no values.
- line 0 highlights "nine", "convex", "whole numbers", "all different". line 1 underlines "smallest possible value of the largest angle". line 2 sweeps the choices, all five equally. line 3 nothing new.

**asked**
- line 0: small dented shape with a red ✗, "every angle < 180°". line 1: two unlabelled 9-gons side by side (the spread-out one and the tight one), the largest corner (P0 in both)
  marked "largest", no values. The difference is only 8°, so let the marker carry it, not the shape. line 2: goal pill "largest angle → as small as possible".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-sum** (chapter): 9-gon left, rows right.
- line 0: "angle sum = ?". line 1: six diagonals fan out from P0 to P2, P3, P4, P5, P6, P7; the triangles fill and count 1 to 7.
- line 2: 7 × 180° = 1260°. line 3: 1260° ÷ 9 = 140° ; the nine level tiles appear, all on the 140 line.
- line 4: red "all equal ✗" on the row; one column dips by a block while another rises by one (then both return).

**sol1-spread**: level tiles full width, "sum = 1260°" fixed on top. The middle column stays at 140.
- line 0: middle column locks (small pin). line 1: one block travels from column 4 to column 6: 139 and 141, "sum = 1260° ✓".
- line 2: two blocks from column 3 to 7 (138, 142), three from 2 to 8 (137, 143), four from 1 to 9 (136, 144), one move per phrase; then "4 down" and "4 up" brackets.
- line 3: row 136, 137, 138, 139, 140, 141, 142, 143, 144 ; tag "largest: 144°, works" ; the labelled 9-gon draws itself at the right (tiles shrink to make room).

**sol1-proof**: two aligned rows of nine tiles.
- line 0: pill "largest = 143°?". line 1: lower row fills from the right: 143, 142, … 135, tag "biggest we can use".
- line 2: upper row = winning list 144, 143, … 136 in the same column order; a −1 arrow in every column.
- line 3: 1260° − 9° = 1251° ; "9° short ✗" ; red ✗ on 143. (Every tile is already at its maximum, so nothing can be raised.)
- line 4: "142, 141, … ✗ even shorter" ; "smallest possible largest angle = ?". line 5: chip **144° · C**, light confetti, chime at the END.

**sol2-turn** (chapter): 9-gon.
- line 0: an arrow walks clockwise along the sides and turns at each corner, leaving orange wedges. line 1: zoom on one corner: interior + turn = 180°.
- line 2: the nine wedges slide together into one full circle: "turns add to 360°".
- line 3: two corner sketches side by side: wide angle with a small turn, narrower angle with a big turn; "largest angle ↔ smallest turn" (= 180° − smallest turn). line 4: goal pill "smallest turn → as big as possible".

**sol2-squeeze**: turn tiles.
- line 0: 360° ÷ 9 = 40° ; "all 40 ✗, not different" ; pill "smallest turn = 37?". line 1: tiles 37, 38, …, 45, tag "at least". line 2: 41 glows ; 9 × 41 = 369 > 360 ✗ ; "38, 39, … ✗ even more".
- line 3: tiles 36, 37, …, 44 ; 40 glows ; 9 × 40 = 360 ✓. line 4: "smallest turn ≤ 36°" ; 180° − 36° = 144° ✓, chime at the END; the 9-gon with its turn labels.
- line 5: tip card "many sides → use the turns: always 360°".

**traps** (chapter): choice row on top, C green. One card at a time.
- line 0, A 136: 180 − 44 = 136 ✗. line 1 (same card): 9-gon corner P3 (turn 44, angle 136, "smallest angle") and corner P0 (turn 36, angle 144, "largest angle").
- line 2, B 140: 1260 ÷ 9 = 140, nine equal tiles, "all different?" ✗.
- line 3, D 148: 140, 141, …, 148, only up arrows. line 4 (same card): sum 1296 = 1260 + 36 ✗ ("36° too big").
- line 5, E 152: 128, 131, 134, 137, 140, 143, 146, 149, 152 with +3 hops, sum 1260 ✓, the spread-out 9-gon. line 6 (same card): "152 > 144" ; +1 hops in 136 … 144 under it.

**variant** (chapter): new card "The eight interior angles of a convex polygon are all whole numbers of degrees and all different. What is the smallest possible value of the largest angle?"
Unlabelled 8-gon beside it, pill "8 angles, all different". No values.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: turn tiles.
- line 0: 360° ÷ 8 = 45° ; "smallest turn < 45°". line 1: 42, 43, …, 49 ; arcs join 42 and 49, 43 and 48, 44 and 47, 45 and 46: "4 pairs of 91".
- line 2: 4 × 91 = 364 > 360 ✗ ; "43, 44, … ✗ even more". line 3: 41, 42, …, 48 ; 41 + 48 = 89 ; 4 × 89 = 356 ; "4° short".
- line 4: the last tile stretches 48 → 52 with four teal blocks ; 41 + 42 + 43 + 44 + 45 + 46 + 47 + 52 = 360 ✓. line 5: "smallest turn = 41°" ; 180° − 41° = ?.
- line 6: chip **139°**, chime at the END, the 8-gon with its interior labels. No choice letter.

**recap** (chapter)
- line 0: replay the level tiles: all flat at 140, then the ±1 to ±4 spread. line 1: "143 ✗ 9° short | 144 ✓ exact". line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Shrink the **Biggest!**" ("Biggest!" in red, 96 px).
Figure, big: the 9-gon, thick outline, corner P0's angle wedge in orange with one large "?", two small arrows pushing the wedge closed. No 144, no other values, no choice row.

Query test: "AMC 10 polygon angles problem", "smallest possible value of the largest angle convex polygon", "nine interior angles all different whole numbers": covered by the title and the first description lines.
