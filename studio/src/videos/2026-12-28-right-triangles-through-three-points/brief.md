# Build brief: 2026-12-28-right-triangles-through-three-points

Question `amc_practice_amc10_mock_test_template:c1-219` (AMC 10, level 4). Answer **C = 60** (index 2). Variant (circle through (0,0), (8,0), (0,14)) answer **112**.
Parent: `2026-12-15-right-triangles-on-65-circle` (x² + y² = 4225, answer 612). Reuse its circle, dots, diameter stepping and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many right triangles have all three vertices at points with integer coordinates on the circle through \((0, 0)\), \((10, 0)\) and \((0, 24)\)?"
Choices: A \(36\), B \(48\), C \(60\), D \(120\), E \(220\).

## What differs from the parent
- The circle is given by three points, not an equation, so there is a new scene `sol1-circle` (find centre and radius). The centre is (5, 12), NOT the origin:
  opposite point of (x, y) is (10 - x, 24 - y), and "quarters" are quarters around the centre.
- The backwards half of `sol1-thales` uses a second diameter and a rectangle, not the angles a and b.
- 12 points / 6 diameters / 10 third corners / 5 per corner (parent: 36 / 18 / 34 / 17). No prime shortcut anywhere; solution 2 opens with halfway lines.
- Traps B and A have new stories. Variant: sixteen points and none straight across or up from the centre.
- No 65-circle numbers may survive from the parent. (65 appears only in the variant, as the radius SQUARED.)

## Figure
Maths plane, y UP. **Main circle**: 22 px/unit, X = 450 + 22x, Y = 714 - 22y. Centre (5,12) at (560, 450), radius 13 = 286 px (x 274..846, y 164..736).
Axes go through (0,0), so they are off-centre: x axis at Y = 714, y axis at X = 450. Right panel x 1000..1880.
Given points: (0,0) at (450, 714), (10,0) at (670, 714), (0,24) at (450, 186). Labels outside the circle.
The 12 points: (18,12) (17,17) (10,24) (5,25) (0,24) (-7,17) (-8,12) (-7,7) (0,0) (5,-1) (10,0) (17,7). Dots r = 9.
Demo triangle for `sol1-thales` (plain circle, NO axes, no coordinates): A = (17,17) at (824, 340), B = (-7,7) at (296, 560), right angle at C = (5,25) at (560, 164),
fourth corner D = (5,-1) at (560, 736). The rectangle is not a square and its diagonals are not perpendicular.
**Variant circle**: 36 px/unit, X = 416 + 36x, Y = 702 - 36y. Centre (4,7) at (560, 450), radius √65 = 290 px. Given points at (416, 702), (704, 702), (416, 198).

## Not on screen too early
- Before `sol1-circle`: no right-angle square at (0,0), no line from (10,0) to (0,24), no centre dot, no radius. That is the key insight; intro to try1 show only the circle, the axes and the three given dots.
- 13 and 169 not before sol1-circle L2-L3. Other grid dots not before sol1-points L3. 12 (as the point count) not before sol1-points L5. 6 diameters not before sol1-count L1.
- 60 only as a plain choice chip until sol1-count L5 (L4 shows `6 x 10 = ?`). No highlight on choice C before that.
- Variant: no centre, no extra dots and no 65 before variant-answer; 16 not before L2, 112 not before the end of L4.
- The third corner and the diameters step from dot to dot, never a smooth slide along the arc.

## Scenes
- **intro**: frame 0 the three given dots with coordinates; L0 the circle draws itself through them. L1 a "?" pill "right triangles". No triangle drawn.
- **question**: L0 name line. L1 each given point pulses as it is read. L2 full prompt card. L3 choice row, plain.
- **asked**: L0 pulse dot (10,0) for "grid point"; pill "integer coordinates: ..., -2, -1, 0, 1, 2, ...". Do not mark a new point on the circle. L1 goal card "Count right triangles, corners on grid points on the circle".
- **try1**: question card, choices, circle with three dots.
- **sol1-thales** (demo A B C D): L0 triangle ABC, right-angle square at C. L1 D and the rectangle A C B D, diagonals AB and CD. L2 equal ticks on the four half-diagonals; the crossing becomes the centre dot.
  L3 AB green, label "diameter". L4 clear the rectangle, keep AB and C. L5 draw CD through the centre, label both "diameter", equal ticks, then the rectangle sides. L6 four right-angle squares, C flashes; pill "diameter + third point = right triangle".
- **sol1-circle** (back to the main plane): L0 triangle of the three given points, right-angle square at (0,0) along the axes. L1 side (10,0)-(0,24) green, "diameter", then the centre dot at its middle, `(5, 12)`.
  L2 legs 5 and 12 from the centre to (0,0), `5^2 + 12^2 = 25 + 144 = 169`. L3 `169 = 13^2`, radius 13.
- **sol1-points**: L0 title "Make a list". L1 arrows from the centre: a across, b up. L2 `a^2 + b^2 = 169` and cells a = 1..12, a highlight steps through them.
  L3 cells 5 and 12 turn green; points (10,24) and (17,17) drop on with step arrows 5, 12 and 12, 5. L4 rotate the pair by quarter turns about the centre, counter 2, 4, 6, 8 (three landings are the given points).
  L5 (18,12) (5,25) (-8,12) (5,-1) pop in purple with "13"; `8 + 4 = 12`.
- **sol1-count**: L0 diameters join opposite dots one by one. L1 `12 / 2 = 6`. L2 keep (17,17)-(-7,7); third corner steps through the other ten dots, counter 1..10. L3 card "1 triangle, 1 long side, 1 diameter". L4 `6 x 10 = ?`. L5 `= 60`, choice C green.
- **sol2-circle**: only the three given dots and the circle. L1 segment (0,0)-(10,0), its halfway line x = 5 (dashed), equal ticks 5 and 5. L2 segment (0,0)-(0,24), halfway line y = 12, ticks 12 and 12; crossing `(5, 12)`.
- **sol2-corner**: L0 P = (-7,17) at (296, 340), big. L1 a diameter that misses P with its triangle, right-angle square at P. L2 the diameter P-(17,7) red and crossed; `6 - 1 = 5`; step through the five triangles.
  L3 card "1 triangle, 1 right angle". L4 `12 x 5 = 60`. L5 a tilted three-dot triangle without a right angle and two halfway lines crossing (generic, no numbers).
- **traps**: L0 card D `12 x 10 = 120`. L1 same diameter with arrows "from this end" and "from that end", the same triangle twice. L2 card E `220`, "pick any 3 of 12", a triangle with no right angle: (0,0), (10,0), (5,25).
  L3 card B `48`: diameter (17,17)-(-7,7) with third corners (0,24) and (10,0), equal ticks on the two short sides. L4 `10 - 2 = 8`, `6 x 8 = 48`. L5 card A `6 x 6 = 36`, "10 third corners, not 6".
- **variant**: L0 variant circle and three dots, labels as read. L1 question card. **try2**: same, no more dots.
- **variant-answer**: L0 right-angle square at (0,0), diameter (8,0)-(0,14), centre `(4, 7)`. L1 `4^2 + 7^2 = 16 + 49 = 65`, `a^2 + b^2 = 65`. L2 list `1, 8` `4, 7` `7, 4` `8, 1`; points (5,15) (8,14) (11,11) (12,8); quarter turns to `4 x 4 = 16`.
  L3 dashed cross through the centre, no dots on it, `8^2 = 64, 9^2 = 81`. L4 `16 / 2 = 8`, `16 - 2 = 14`, `8 x 14 = 112`.
- **recap**: L0 card with the demo triangle, "long side = diameter". L1 three chips "center", "grid points", "diameters x third corners". L2 `<SignOff text="Keep exploring!" />`.

## Traps in one line each
A 36: `6 x 6`, six third corners instead of ten · B 48: skips the two equal-sided right triangles on each diameter, `6 x 8` · D 120: each diameter from both ends, `12 x 10` · E 220: any 3 of the 12 points.
The bank gives stories for D and E only; A and B are ours, so keep "what you'd get".

## Thumb
Chip "AMC 10 Practice", hook **"Only Three Clues?"** ("Clues?" red; shares no key word with the title). Figure: the circle, axes and the three given dots with coordinates.
No right-angle square, no diameter, no centre, no other dots.

## As built
Labels "AB = diameter" / "CD = diameter" are panel tags (not on the figure); sol1-points L4 counts 2/4/6/8 as the quarter turns land; sol2-corner L5 uses a generic acute triangle with two halfway lines; trap cards strike only the choice value (never the true equation beside it).
After review: the variant card shows from variant L0; variant-answer clears the centre work at L3 and the red cross at L4; sol1-points a / b arrows end on the circle with a dashed radius 13; trap E shows how 220 is counted.
