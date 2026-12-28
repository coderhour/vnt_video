# Build brief: 2026-12-28-legs-6-8-do-circles-touch

Question `amc_practice_amc10_mixed_template:c4-078` (level 4). Answer **C = 2√2** (index 2). Variant (legs 9 and 12) answer **3√2**.
Parent: `2026-11-30-altitude-twin-incircles` (radii 6 and 8 given). Its Composition.tsx has the flat figure, squares and diagonals to adapt.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.

Prompt (verbatim): "In right triangle \(ABC\), \(\angle C = 90^\circ\), \(AC = 6\) and \(BC = 8\). Point \(D\) is the foot of the altitude from \(C\) to \(\overline{AB}\), as shown. What is the distance between the centers of the inscribed circles of triangles \(ACD\) and \(BCD\)?"
Choices: A \(2\), B \(\frac{14}{5}\), C \(2\sqrt{2}\), D \(3\), E \(2\sqrt{3}\). Use `\dfrac` for every fraction.

## What differs from the parent (check for leftovers)
- **6 and 8 are the LEGS here, not the radii.** The radii are 6/5 and 8/5 and must be found: `sol1-big` and `sol1-scale` are new. Never tag a circle "6" or "8".
- The bank figure is already flat (A left, B right, C on top). **No rotation**: the parent's figure 1 is not used at all.
- Gaps are 14/5 and 2/5, answer choice C. The parent's 14, 200 as a final square, 10√2 and radius 10 are all gone (here 200 is divided by 25).
- The circle inside the whole triangle has radius 2 and is part of solution 1, not only a trap.
- New hook and trap: do the two circles touch? New trap stories for B, D, E. Variant is by legs (9, 12), not radii 5 and 12.

## Figure (exactly to scale, 80 px per unit; `verify.py` prints it)
The triangle has the parent's shape, so the parent's figure 2 pixel coordinates are all correct here. Only the labels change.
| point | px | | px |
|---|---|---|---|
| A | (100, 700) | I1, small (ACD), r 96 px, green `#0cc281` | (292, 604) |
| B | (900, 700) | I2, big (BCD), r 128 px, purple `#7b61ff` | (516, 572) |
| C | (388, 316) | I, whole triangle, r 160 px, dashed amber | (420, 540) |
| D | (388, 700) | | |

Real lengths: AB 10, CD 4.8, AD 3.6, BD 6.4. Labels: A left, B right, C above, D under AB. Tags 6 on AC (left slope), 8 on BC (right slope). Right-angle marks at C and at D.
Small square: D, (292,700), I1, (388,604). Big square: D, (516,700), I2, (388,572). Whole circle touches AB at (420,700), AC at (292,444), BC at (516,412).
**The gap between the two circles is only 2.3 px**, from (387.0, 590.4) to (389.3, 590.1), and CD (x = 388) runs through it. That is true to scale: never move the circles to
widen it. Thick strokes make them look like they touch (that is the hook); only the zoom in `traps` L2 settles it. Equation rows on a right panel, x 1000 to 1880.

## Not on screen too early
- Pre-pause scenes: no radii, squares, hypotenuse 10, whole-triangle circle, 6/5, 8/5 or 2/5, and no zoom on the gap. 14/5 and 2√2 only in the choice row.
- sol1-big: AB = 10 not before L1, r = 2 not before L4. sol1-scale: 6/5 not before L3, 8/5 not before L4.
- sol1-dist: 200 not before L5, 8 (the sum of squares) not before L6, 2√2 and the tick on C not before L7.
- sol2: the long side stays "?" until L5; 2√2 not before L6.
- variant / try2: tags 9, 12 and "?" only. 3√2 not before variant-answer L5.

## Scenes
- **intro**: figure from frame 0 with 6, 8, both circles; the place where they meet CD pulses with a "?". No verdict.
- **question**: card with prompt and choices on the right by L0. L1 mark at C. L2 tags 6 and 8, then CD and its mark at D. L3 circle in ACD (green wash), then in BCD (purple wash). L4 center dots and the dashed gap line with "?". L5-L6 choices as read.
- **asked**: L0 the two small triangles tint. L1 circles pulse, then "distance = ?".
- **try1**: countdown, card and figure visible.
- **sol1-big**: L0 small circles and CD fade out, whole circle draws in, a radius tagged r. L1 `6 = 2 × 3`, `8 = 2 × 4`, `AB = 2 × 5 = 10`, tag 10 under AB. L2 lines from I to A, B, C, three tinted triangles; heights r to (292,444), (516,412), (420,700).
  L3 each triangle lights with its base 6, 8, 10; `½ · 6r + ½ · 8r + ½ · 10r = ½ · 24r = 12r`. L4 `½ · 6 · 8 = 24`, `12r = 24`, `r = 2`.
- **sol1-scale**: small circles and CD return, whole circle faint. L0 angle mark at A shared by ACD and ABC, marks at D and C. L1 the same at B for BCD and ABC. L2 AB glows "10", then AC "6" (it is ACD's hypotenuse, opposite D).
  L3 `6/10 = 3/5`, `3/5 × 2 = 6/5`, radius tag 6/5 on the small circle. L4 BC glows "8", `8/10 = 4/5`, `4/5 × 2 = 8/5`, radius tag 8/5.
- **sol1-squares**: whole circle gone. L0 both right-angle marks at D. L1 DA and DC glow, radii from I1 to (292,700) and (388,604) with right-angle marks. L2 small square fills in, side 6/5; then the big square, side 8/5.
- **sol1-dist**: L0 dot at D, "home base". L1 arrows under AB: D to x 292 "6/5 left", D to x 516 "8/5 right". L2 `6/5 + 8/5 = 14/5`. L3 height tags 6/5 and 8/5, `8/5 − 6/5 = 2/5`. L4 right triangle I1 (292,604), (516,604), I2 (516,572): legs 14/5 and 2/5.
  L5 `14² + 2² = 196 + 4 = 200` (label it "tops only"). L6 `(14/5)² + (2/5)² = 200/25 = 8`. L7 `√8 = √4 · √2 = 2√2`, C ticks.
- **sol2**: clear that triangle. L0 squares pulse. L1 diagonals D-I1 and D-I2, 45° tags. L2 `45° + 45° = 90°`, right-angle mark at D. L3 a plain square, side s, diagonal `s√2`. L4 `6/5 · √2 = 6 × √2/5` on D-I1, `8/5 · √2 = 8 × √2/5` on D-I2; triangle D, I1, I2 fills.
  L5 side card: 6-8-10, each side `× √2/5`, the long side `10 × √2/5`. L6 `10/5 = 2`, `2√2`, C ticks. L7 tip chip "two diagonals, one right angle".
- **traps** (one card per choice): L0 B, `6/5 + 8/5 = 14/5`, the two radii drawn along the line of centers. L1 touching points on CD, (388,604) and (388,572), tagged with heights 6/5 and 8/5.
  L2 round lens over (388, 590), about ×20: redraw the arcs at that scale with thin strokes (do not scale the bitmap or the strokes), so the gap is about 46 px wide with CD running down it; `(14/5)² = 196/25 < 200/25`. This answers the intro.
  L3 A, whole circle dashed red, r = 2. L4 D, `√8 < √9 = 3`. L5 E, `6/5 · √3`, `8/5 · √3` → `2√3` crossed, beside a square with diagonal `side × √2`.
- **variant**: the same figure (legs 9 and 12 give the same shape, now 53.3 px per unit) with tags 9 and 12 and "?". **try2**: countdown.
- **variant-answer**: L0 `9 = 3 × 3`, `12 = 3 × 4`, `AB = 3 × 5 = 15`. L1 `½ · 9 · 12 = 54`, `½ · (9 + 12 + 15) · r = ½ · 36r = 18r`, `r = 3`. L2 `9/15 = 3/5`, `12/15 = 4/5`, `3/5 × 3 = 9/5`, `4/5 × 3 = 12/5`.
  L3 `9/5 + 12/5 = 21/5`, `12/5 − 9/5 = 3/5`. L4 `21² + 3² = 441 + 9 = 450`. L5 `450/25 = 18`, `√18 = √9 · √2 = 3√2`.
- **recap**: L0 small circle's two radii. L1 the square lights up at D. L2 `<SignOff start={at(recap, 2, 0.6)} text="Keep that pencil moving!" />` (after "the rest is Pythagoras").

## Traps in one line each
A 2: inradius of the whole triangle · B 14/5: the two radii added, as if the circles touched · D 3: √8 rounded up, but 3 = √9 · E 2√3 = √12: diagonals with √3 in place of √2.

## Thumb
Chip "AMC 10 Practice", hook **"Dot to Dot?"** (last word red). Figure: the flat figure with 6, 8, both circles, center dots and the dashed line with "?". No squares, no radii, no zoom.

## As built (differences from the plan above)
- Thumb: tags 6 and 8 on the legs (not on the circles), hook "Dot to Dot?".
- traps: the zoom lens sits right of the figure (centre (800,360), r 120) with a dashed leader to the gap, not over it; it ends with card B.
- sol1-dist: the 2/5 bracket is at x = 664 with its label under it; sol2: the 6-8-10 side card is top right (x 1500+).
- Choices row sits at x 1000, y 690 so the two-line captions never cover it.
- After review: sol1-scale keeps a "whole circle: r = 2" card; sol1-big keeps the 12r rows; sol1-dist has the sum of squares on one row; variant-answer tags 9/5 and 12/5 sit under AB.
