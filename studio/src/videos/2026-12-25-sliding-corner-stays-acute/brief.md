# Builder brief: 2026-12-25-sliding-corner-stays-acute

Question `amc_practice_amc10_geometry_template:c2-005` (AMC 10, level 4): Points A(−13, 0) and B(13, 0) are in the coordinate plane. How many points P with integer coordinates make triangle ABP have area 156 and all three angles acute?
Choices: A 14, B 24, **C 28** (correct), D 32, E 36. Variant answer **12**. `verify.py` asserts every number below.
Core trick: y = ±12; P outside the circle with diameter AB and strictly between the vertical lines through A and B; count lattice points.
Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (one corner slides along a straight line; acute, obtuse, acute again).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

Title + thumb pairs considered:
1. **"Area 156: How Many Acute Triangles? | AMC 10 Geometry" + "Where's P?"** (chosen)
2. "Slide the Corner: Is It Still Acute? | AMC 10 Geometry" + "Where's P?"
3. "One Base, One Area: Count the Acute Triangles | AMC 10" + "Spot Every P"
4. "How Many Points Keep This Triangle Acute? | AMC 10" + "Slide the Top"
5. "It Looks Easy: Count the Acute Triangles | AMC 10 Geometry" + "Where's P?"
#1 beats #2 because it asks the real question, opens with a number from the problem and holds the searched words "acute triangles".

## Global rules
- Before `sol1-height[1]`: never show the height 12, a y-label, or the lines y = ±12 (the intro's sliding track is unlabelled).
- Before `sol1-circle[5]`: no full circle. In `sol1-circle[1]` M P = 13 is only a length label.
- Before `sol1-count[1]`: no x-value 5 or 6 on the figure. Before `sol1-answer[0]`: never show 28 or highlight C. In `intro` show no coordinates, tick numbers or x readout.
- Never show the variant's height 8 before `variant-sol[0]`, or 7, 8, 9 before `variant-sol[2]`.
- Right angles do NOT count: draw points on the circle or on a wall as hollow red rings; points that work are filled green dots.
- Colours: triangle/base ink; red-angle pair `#ef4343` (at A and its half at P), blue-angle pair a clear blue (at B and its half at P); circle secondary `#7b61ff`; walls grey dashed; good points `#21c45d`. In `traps`, red is for traps.
- Maths in KaTeX, ≥ 48 px, `\dfrac`. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (y up; ONE helper in every scene, equal scales)
- P(x, y) = (460 + 26x, 480 − 26y). A = (122, 480), B = (798, 480), M = (460, 480). x-axis from −14.5 to 14.5 (screen 83…837). Only a faint y-axis.
- Lines y = 12 and y = −12: screen y 168 and 792. Walls x = ±13: screen x 122 and 798, drawn y 135…825. Circle: centre M, radius 338 (screen y 142…818).
- Lattice points: draw only those on y = ±12 (26 px apart: dots r ≈ 8). Do not draw the full grid.
- Integer x on y = 12: |x| ≤ 4 inside the circle (obtuse at P), |x| = 5 on it (right), 6…12 good, 13 on a wall (right at A or B), 14 past the wall (obtuse).
- Name the middle point **M** (never O). Right panel x 930…1880.
- The chapter pill is top left (y 44 to about 115): keep figure labels off it.

## Scenes
- **intro**: frame 0 has base AB (letters only) and a triangle with its top at x = −9 on a faint dotted track at height 12, no numbers. Chip near the top corner: "acute". [0] the top starts moving right. [1] it glides to x = 0 (chip "obtuse", red) on "obtuse", then to x = 9 (chip "acute", green) on "acute again". Compute the chip from x (acute if 5 < |x| < 13) so it is never false mid-slide.
- **question**: full question card and choices A–E on the right from the scene's first frame; axes, A and B on the left. [0] name line, no wordmark. [1] coordinate labels A(−13, 0), B(13, 0), sweep them. [2] sweep "integer coordinates"; small chips "(2, 5) ✓", "(−3, 4) ✓", "(1.5, 2) ✗" (examples of coordinates only: label them "integer?"). [3] sweep "area 156" and "all three angles acute". [4] sweep "How many points P".
- **asked**: [0] three small angles "acute < 90°", "right = 90° ✗", and an obtuse one ✗. [1] three-item checklist: "area 156", "integer coordinates", "angles A, B, P acute". Keep this checklist (small, top right) through solution 1 and tick items as they are used.
- **try1**: pause card, question and base still visible.
- **sol1-height**: [0] bracket under the base, "26". [1] rows "½ · 26 · h = 156", "13h = 156", "h = 12"; a height arrow above the base. [2] both lines y = 12 and y = −12 draw in, with a sample P on each, "same area".
- **sol1-walls**: [0] both walls draw in. [1] P at (−13, 12), right-angle mark at A. [2] P steps to (−14, 12), the angle at A marked obtuse; then mirrored at B with (14, 12). [3] strip between the walls tinted, row "−13 < x < 13"; tick "angles A, B".
- **sol1-circle** (hide the lines y = ±12 and the walls; use this P, which is NOT on y = 12): P = 13(cos 50°, sin 50°) = (8.36, 9.96). Angles: A 25°, B 65°, halves at P 25° and 65°. Do not print these degrees.
  [0] M pops, segment MP draws. [1] labels "13" on MA and MB, then "13" on MP. [2] triangle AMP tinted, tick marks on MA and MP, red arcs at A and at P (between PA and PM); then BMP, blue arcs at B and at P (between PB and PM). Panel: "isosceles = two equal sides → two equal angles". [3] row "angle P = red + blue = angle A + angle B". [4] rows "(red + blue) + (red + blue) = 180°", "red + blue = 90°"; right-angle mark at P. [5] full circle draws; P steps to 3 or 4 other places on it (e.g. 80°, 120°, 155°), right-angle mark each time; hollow rings at A and B, "not a triangle".
- **sol1-outside**: circle stays. [0] P slides out along the same ray to 16(cos 50°, sin 50°) = (10.28, 12.26); "MP > 13". [1] triangle AMP alone: highlight side MP and the red arc at A it faces; then side MA (13) and the red arc at P it faces. [2] rows "red at P < red at A", "blue at P < blue at B" (true sizes: 22° < 28°, 53° < 78°; from here the arcs in a pair are no longer equal, so drop the equal-tick marks). [3] row "angle P < angle A + angle B → angle P < 90°", chip "acute". [4] P goes in to 9(cos 50°, sin 50°) = (5.79, 6.89), chip "obtuse" (it is 116°); the two "<" flip to ">". [5] tint only the region between the walls and outside the circle (above and below).
- **sol1-count**: walls, circle and lines y = ±12 back. [0] zoom or highlight the top-right crossing; right triangle M, (5, 0), (5, 12) with legs 5 and 12. [1] hyp "13"; hollow red ring at (5, 12), "right angle ✗". [2] dot at (6, 12) and at (12, 12); hollow ring at (13, 12), "on the wall ✗". [3] the seven dots light one per number, with x labels 6…12 in the panel (26 px spacing is too tight for labels on the figure), "7 points". [4] mirror to −6…−12, "7 + 7 = 14".
- **sol1-answer**: [0] bottom row lights, "14 × 2 = 28", badge C, chime at the end of the line.
- **sol2** (figure left without the circle; triangle with P labelled (x, 12), drawn at x = 8): [0] chip "no circle". [1] panel: small triangle, angle at P marked, "PA² + PB² > AB² → angle P acute". [2] two rows "PA² = (x + 13)² + 12²", "PB² = (x − 13)² + 12²", with the drop line from P splitting the base into x + 13 and 13 − x (same square as x − 13: show it). [3] expanded rows "x² + 26x + 169 + 144" and "x² − 26x + 169 + 144"; strike +26x and −26x; sum "2x² + 626". [4] "2x² + 626 > 676", "AB² = 26² = 676". [5] "2x² > 50", "x² > 25", so "x > 5 or x < −5". [6] "at A: PA² + 26² > PB² → x > −13", "at B: PB² + 26² > PA² → x < 13". [7] number line with open circles at ±5 and ±13, dots at 6…12 and −6…−12, "7 · 2 · 2 = 28 ✓" (the last ×2 = above and below). [8] two pills "see it → circle", "check it → squares".
- **traps** (figure left, one card at a time on the right): [0] A: only the top row lit, "7 + 7 = 14", bottom row pulses "?". [1] D: "5 to 12 is 8 points, 8 × 4 = 32", hollow rings at (±5, ±12). [2] E: "5 to 13 is 9 points, 9 × 4 = 36", hollow rings also at (±13, ±12); right-angle mark at B for (13, 12). [3] B: "12 − 6 = 6, 6 × 4 = 24", then count 6, 7, 8, 9, 10, 11, 12 = 7.
- **variant**: card "A(−10, 0), B(10, 0), area 80, integer coordinates, all three angles acute. How many points P?" plus base only. New helper with the same centre: (460 + 33x, 480 − 33y): A (130, 480), B (790, 480).
- **try2**: pause card, card + base visible.
- **variant-sol**: [0] "10h = 80, h = 8", lines y = ±8 (screen y 216, 744). [1] circle radius 10 (330 px), triangle 6-8-10, hollow ring at (6, 8). [2] walls, dots 7, 8, 9, hollow ring at (10, 8). [3] dots in all four corners, "3 × 4 = 12", answer badge, chime at the end of the line.
- **recap**: main figure with circle, walls and all 28 dots. [0] three sample P's: on (right), inside (obtuse), outside (acute). [1] walls pulse, then the bottom row pulses. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Where's **P?**" (96 px, "P?" in red). Big figure on the right: base AB with labels −13 and 13, a bold triangle with its top at (8, 12), and two faint ghost triangles with tops at (−10, 12) and (−2, 12), a "?" at each top. No circle, no walls, no 12, no count.
