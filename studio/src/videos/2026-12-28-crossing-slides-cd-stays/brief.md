# Builder brief: 2026-12-28-crossing-slides-cd-stays

Question `amc_practice_amc10_mock_test_template:c4-097` (AMC 10, level 4). Prompt (verbatim): "Quadrilateral \(ABCD\) is inscribed in a circle of radius \(5\).
Its diagonals \(\overline{AC}\) and \(\overline{BD}\) are perpendicular, and \(AB=6\). What is \(CD\)?"
Choices A 4, B 6, C 7, D 8, E 10. Answer **8 (D)**. Variant (AB 7, BC 15, CD 24, find DA) answer **20**. The bank has no figure.
Parent: `2026-12-24-perpendicular-diagonals-slide-arc` (radius 13, CD = 10, find AB). Copy its Composition.tsx and adapt.
`narration.json` and `verify.py` are the contract. App only (`"mp4": "pending"`): scenes + Thumb, no video.mp4 render.
Badge "AMC 10-style · Level 4". Lines are 0-based (L0 = first line). 1920x1080, stage above y ~ 860, maths >= 48 px, `caption_digits` + `captions` map.
In meta.json replace the line `CHAPTERS` with the chapter lines from tts.py. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## What differs from the parent
- The KNOWN side is now AB = 6 (it stays put); the UNKNOWN side is CD, and CD is the one that slides / folds. So the moving chord carries "?", never a number.
- Correct pill is D (parent: C). E is the diameter (parent: D). Every trap card is new or renumbered; choices B and C are new stories.
- Intro is a moving figure (parent: a trap chip). Solution 2 finds EB = 8 first, then CD = EB.
- The variant gives three sides and no radius, and uses both pairs of opposite arcs (parent: two sides, find the radius).
- The figure has new angles. Do not keep any parent coordinate except the centre and R.

## Main figure (screen px, y DOWN)
Circle O (500, 455), R = 320 (64 px per unit). Maths angles (y up): A 220°, B 293.74°, C 68.74°, D 175°, E 40°. Compute points from the angles
(`aB = 220 + 2 asin(3/5)`, `aC = aB + 135 - 360`, `aD = aC + 2 asin(4/5)` = 175).
- A (254.9, 660.7), B (628.8, 747.9), C (616.0, 156.8), D (181.2, 427.1); diagonals cross at P (340.5, 541.3).
- E (745.1, 249.3) = far end of the diameter from A. M (398.6, 291.9) = midpoint of CD (trap A only).
- To scale: CD passes 192 px above O, AB 256 px below it, AC misses O by about 80 px. Never draw CD or a diagonal through O. Keep the O dot visible when "diameter" is said.
- BC, DA and the diagonals have no given length: no labels or tick marks on them.
- Arcs: AB 73.74° (220 -> 293.74, bottom), CD 106.26° (68.74 -> 175, top left). Never print these decimals.
- Colors: AB and its arc purple `#7b61ff` (given); CD and its arc green `#0cc281` (wanted); diagonals grey; diameter AE dark `#333`; traps `#ef4343`.
- Vertex labels >= 48 px outside the circle; O below-right of its dot; P left of its dot. C (616, 157) and E (745, 249) are 158 px apart: push each label out along its own radius.
  Radius label 5 on a dashed segment from O to the rim at 340°; drop it once AE appears. Equations panel x 960-1880.

## Not on screen too early
- 8 as CD's length, or a tick on choice D: not before `sol1-finish` L4. (The neutral choice row may show 8.) No live length readout on CD, ever.
- 64 not before `sol1-finish` L3. In `sol1-finish` the slid chord BE is labelled "CD", not a number.
- P label not before `sol1-angles` L0. The right-angle mark at the crossing is there from the start (it is given).
- E not before `sol1-slide` L3; AE and "2 x 5 = 10" not before L5. In Solution 2, E and AE come at `sol2-diameter` L0.
- `sol2-fold`: EB has no length before L4 (8 is known from Solution 1, but this scene finds it again).
- Variant: no E, F or diameter before `variant-answer`; 25 not before L2, 400 not before L4, 20 not before L5.
- Chimes at the END of `sol1-finish` L4 and `variant-answer` L5.

## Scenes
**intro** (<= 8 s): figure complete from frame 0: circle, O, ABCD, diagonals, right-angle mark, "6" on AB, "?" on CD. L0: C and D slide along the rim together and come back:
D 175° -> 125° -> 175°, always C = D - 106.26° (A and B stay fixed). Recompute the crossing and its right-angle mark each frame; interpolate the ANGLE, never the points.
L1: motion ends in the main figure; CD glows with "?".

**question**: question card (KaTeX) by about 8 s, right panel. L0 circle and radius 5 pulse, four corner dots pop. L1 AC then BD draw in, right-angle mark pops.
L2 AB glows with "6", then CD with "?". L3-L4 choice pills pop as spoken. L5 name line, hold.

**asked**: L0 chips "radius 5", "AB = 6", "90° crossing" light up with their part of the figure. L1 AB and CD both glow with a "?" link; nothing else.

**try1**: pause card, `<Countdown seconds={5}>`; question, figure and choices visible.

**sol1-angles**: L0 label P, triangle APD shaded light amber, rest dims. L1 90° at P, x at A (angle PAD, between AC and AD), y at D (angle ADP, between DA and DB), row "x + y = 90°".
L2 a wedge from A along AD and AC onto arc CD (green); a wedge from D along DA and DB onto arc AB (purple).
L3 rule card "angle on the circle = ½ × its arc", x = ½ arc CD, y = ½ arc AB. L4 "½ arc AB + ½ arc CD = 90°". L5 "arc AB + arc CD = 180°", both arcs thick, "half the circle".

**sol1-slide** (the main motion beat): L0 the two thick arcs pulse in place. L1 a copy of arc CD with its chord (and faint radii OC, OD) starts to slide CLOCKWISE; leave a faint ghost.
L2 the "?" label travels with the chord. L3 the rotation ends at exactly **135°** clockwise: C lands on B, D lands on E; label E now. Rotate about O, never tween endpoints in straight lines.
L4 purple + green arcs glow as one arc from A through B to E. L5 draw AE through O, "2 × 5 = 10".

**sol1-finish**: L0 triangle ABE shaded, corner B pulses. L1 right-angle mark at B; AB = 6, BE = CD, AE = 10. L2 "6² + CD² = 10²". L3 "CD² = 100 − 36 = 64".
L4 "CD = √64 = 8", choice D turns green, chime, small confetti.

**sol2-diameter**: reset to the original figure (no slid arc). L0 draw AE from A through O to E. L1 rule chip "diameter + third corner on the circle = 90°".
L2 draw CE with a right-angle mark at C (between CA and CE), then BE with one at B (between BA and BE). BE has NO length yet.

**sol2-parallel**: L0 AC highlighted, right-angle marks at C and P. L1 CE and BD get matching parallel arrows, row "CE ∥ BD".

**sol2-fold**: L0 dashed fold line through O from (686.4, 194.9) to (313.6, 715.1) (54.37°, perpendicular to CE and BD), extended 30 px past the rim.
L1 right-angle marks and equal halves on CE and BD at the fold line; small arrows C → E and D → B. L2 a copy of chord CD flips across the line onto EB
(true reflection: signed distance to the line goes +d → −d, C and D move perpendicular to it); row "CD = EB". L3 triangle ABE shades: AB = 6, AE = 10, right angle at B.
L4 "EB² = 100 − 36 = 64", "EB = 8", "CD = 8". L5 two small icons: slide / fold.

**traps**: one card at a time, choice pill red with ✗, figure on the left.
- L0-L1 E 10: AE drawn beside CD; the slid green arc BE and the purple arc AB together fill the half circle.
- L2-L3 B 6: a separate small circle with a square inside (four quarter arcs), sides equal. "√(5² + 5²) = √50 ≈ 7.07", "not 6".
- L4 C 7: same small circle, "each side ≈ 7.07"; beside it the real figure with AB = 6 and its shorter arc, "arcs not equal".
- L5 A 4: half-size triangle D-M-O: OM = 3, MD = 4, OD = 5, right angle at M; "3² + 4² = 5²", then "CD = 2 × 4" (OM = 3 is half of AB, no need to say so).

**variant**: new figure, same centre, R = 320 (25.6 px per unit). Angles A 215°, B 247.52°, C 321.26°, D 108.74°:
A (237.9, 638.5), B (377.6, 750.7), C (749.6, 655.3), D (397.2, 152.0), P (381.2, 643.2). L0 diagonals + right-angle mark. L1 "AB = 7", "BC = 15", "CD = 24" as spoken.
L2 "radius: not given", "DA = ?" glows. AB is short and P sits close above it: put "7" outside the circle side of AB and leave P unlabelled.
**try2**: pause card, `<Countdown seconds={5}>`, variant figure + question.
**variant-answer**: L0 slide arc CD clockwise 73.74° (C → B, D → E at 35°, (762.1, 271.5)). L1 triangle ABE, right angle at B, legs 7 and 24, AE = "diameter".
L2 "49 + 576 = 625", then "diameter = 25". L3 clear that triangle; arcs BC and DA glow; slide arc BC clockwise 32.52° (B → A, C → F at 288.74°, (602.8, 758.0));
triangle DAF with the right angle at A, legs AF = 15 and DA = ?, DF through O = 25. L4 "DA² = 625 − 225 = 400" (small "15² = 225"). L5 "DA = 20" green badge, chime.

**recap**: L0 main figure, both arcs glow, "arc AB + arc CD = half the circle". L1 triangle ABE with "AB² + CD² = diameter²". L2 SignOff.

## Traps in one line each
A 4: half-size (3, 4, 5) triangle · B 6: CD = AB · C 7: about the quarter-arc side, √50 ≈ 7.07 · E 10: the diameter.
B, C and A are worded as "what you'd get" stories; don't claim that anyone does this.

## Title / Thumb
Title "The Side That Never Changes: Find CD | AMC 10 Geometry". `ThumbFrame`, chip "AMC 10 Practice", hook **"How Long Is It?"** at 96 px, last word red.
Main figure big on the right: circle, O dot, ABCD, diagonals, right-angle mark, purple "6" on AB, CD thick green with a big "?", small curved arrows along the rim at C and D.
No E, no diameter, no 8, no choices. Check at 0.25 scale.

## As built (differences from the plan above)
- Radius "5" label sits at 80% of the dashed radius (beyond side BC); it fades when the slide starts. Variant: D's letter nudged left of the dot, CD label outside the chord.
- sol1-angles: x, y and the sum are written "half of arc ..." (no stacked fractions, which overlap at this panel height); question card top at y 90 (clear of the badge).
- Traps: B and C share one small circle-with-square on the panel; A shows triangle D-M-O on the main figure. Thumb hook "How Long / Is It?".
- Review: before each pause the figure is off scale (`GQ` arcs 85 + 95, `GVQ`), marked "not to scale"; the solutions use the true one. The true variant figure starts at A = 185° (not 215°).
- Review: question card and choices enter in the intro; choices are one row; AB's label sits inside the chord.
