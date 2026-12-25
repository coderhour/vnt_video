# Builder brief: 2026-12-25-tower-three-roads

Question id: `amc_practice_amc10_geometry_template:c1-289` (AMC 10, level 4)
Prompt: A triangle has side lengths \(13\), \(14\), and \(15\). What is the sum of the distances from the center of the circle through its vertices to the three sides?
Choices: A 65/8, **B 97/8 (correct)**, C 129/8, D 97/4, E 195/8.
Core trick: circumradius R = 65/8, then each circumcenter-to-side distance is the leg of a right triangle with half the side and R (sum = R + r).
Solution 1: spin and stretch the 5-12-13 height triangle onto the diameter triangle (×5/4) to get R, then three right triangles: 39/8, 33/8, 25/8.
Solution 2: Carnot's theorem, R + r = 65/8 + 4 (O inside the triangle). Stated as a borrowed fact, checked against solution 1.
Variant: sides 10, 10, 12 → 15/4 + 7/4 + 15/4 = **37/4**.

Hook pattern: **real-world setup** (assigned): one tower, three towns, three roads. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
`verify.py` proves every number and coordinate here (`-v` prints all captions). `captions` overrides are keyed by the exact line: if a line is reworded, move its key too.

Related, not duplicates (don't copy their scenes):
- `2026-11-30-orthocenter-corner-sum` is the closest: it asks for the orthocenter-to-corner sum of a 25-39-40 triangle. Its second solution uses circumcenter distances, and its variant is a 13-14-15 triangle with answer 97/4 (twice ours). Different question; our way to R, the shortcut and the variant are all different.
- `2026-12-15-two-centers-one-apart` finds O and I of the 13-14-15 triangle by coordinates.

## Figures (maths plane, y up, equal axes, always to scale)
MAIN, 36 px per unit, O at screen (380, 500), so (0,0) is at (128, 648.5). The circle spans x 87–673, y 207–793. Equation panel x ≈ 760–1860.
- A (5, 12), B (0, 0), C (14, 0). AB = 13, BC = 14, CA = 15.
- O (7, 33/8), circle radius 65/8. O is inside the triangle.
- Midpoints, where the short paths land: on AB (2.5, 6), on BC (7, 0), on CA (9.5, 6).
- H, the foot of the height from A: (5, 0). It is NOT the midpoint (7, 0): never draw the height and O's path to BC together.
- D, the other end of the diameter from A: (9, −15/4). DC = 25/4 (not spoken, so don't label it).
- Triangle A-H-B turned 36.87° counterclockwise about A and stretched ×5/4 lands exactly on A-C-D (H→C, B→D). No flip.
- Inscribed circle (sol2 only): center I (6, 4), radius 4, touching BC at (6, 0). I and O are about 1 unit apart: never show both centers at once. Use separate copies of the triangle.

VARIANT, 44 px per unit: A (6, 8), B (0, 0), C (12, 0), O (6, 7/4), R 25/4, D (6, −9/2), height foot = midpoint of BC = (6, 0), other midpoints (3, 4) and (9, 4). Here the height lies on the diameter: draw the height triangle (A, foot, B) first, fade it to an outline, then draw A-C-D. The same turn and stretch lands exactly.

Fixed colors: circle, O and radii green #0cc281; the three distances purple #7b61ff; half sides orange; heights and the 5-12-13 triangle blue. Red only for traps. All labels ≥ 48 px; side labels outside the triangle, moved clear of the circle line.

## Never show X before line Y (lines count from 1 in each scene)
- H, 5, 9, 12: not before `sol1-height`. D and the diameter: not before `sol1-radius` line 1.
- 5/4: not before `sol1-radius` line 5. 65/4: line 6. R = 65/8: line 7. Until then the radius label is "R".
- 39/8, 25/8, 33/8: each only on its own line in `sol1-distances` (3, 5, 7). The sum 97/8 and choice B highlighted: only on line 8, after the tops are added.
- "R + r": not before `sol2` line 2. r = 4: not before line 7.
- Variant: 8, 5/4, 25/4, 15/4, 7/4 and 37/4 only on their own lines in `variant-sol`.
- The choices row (question, try1) shows all five values with no highlight.

## Scenes
- **intro**: MAIN from frame 0 as a simple map: towns are dots at A, B, C, roads are the sides (no 13/14/15 yet), a small tower icon at O. Line 1: three equal green lines go from the tower to the towns, with equal tick marks. Line 2: they fade; three dashed purple paths drop to the roads with right-angle marks and one "?" for the total.
- **question**: full question text card on the right, complete from the start; MAIN on the left, map look dissolves into the plain figure. Line 1: labels 13, 14, 15 pop on their sides. Line 2: the circle draws through A, B, C, then O. Line 3: three purple dashed paths, "sum = ?". Lines 4–5: choices A–E as read.
- **asked**: line 1 calm. Line 2: tag "town = vertex" at A, B, C, "tower = center O" at O. Line 3: on AB a slanted grey path from O fades out, the perpendicular one stays with its right-angle mark; then all three, "? + ? + ?".
- **try1**: question, choices and MAIN stay; `<Countdown seconds={5}>`.
- **sol1-plan**: line 1: OB and OC draw, tick marks on both, triangle OBC tinted. Line 2: the path from O drops to (7, 0), "7" and "7" on the two halves. Line 3: right half shaded (O, midpoint, C), "7" and "R" labelled, right-angle mark. Line 4: the matching triangles on CA and AB flash in turn; row "(half the side)² + distance² = R²"; "R = ?" pulses.
- **sol1-height**: O, circle and paths fade to a faint outline. Line 1: height AH with a right-angle mark. Line 2: left triangle "5, 12, 13", right triangle "9, 12, 15" shown slightly apart. Line 3: they slide together along the 12; "5 + 9 = 14" under BC; "height = 12".
- **sol1-radius**: line 1: circle back, AD through O, then DC. Line 2: right-angle mark at C between CA and CD ("∠ACD = 90°"; the triangle's own angle C is smaller, so mark it against CD). Line 3: arc AC (the one without B and D) glows; equal angle marks at B (angle ABC) and D (angle ADC). Line 4: the strong beat: the blue triangle A-H-B turns about A and grows onto A-C-D. Show its matching angles: right angle H↔C, B↔D. Line 5: "12 → 15" with "15 ÷ 12 = 5/4", 12 across from B, 15 across from D. Line 6: "13 × 5/4 = 65/4" on AD. Line 7: AD splits at O, "R = 65/4 ÷ 2 = 65/8".
- **sol1-distances**: D and the height gone. Panel = table with 3 rows: side 13 / 15 / 14, half side, R, distance. Line 1: "13/2 = 52/8", "14/2 = 56/8", "15/2 = 60/8", with "R = 65/8" above. Lines 2–3: triangle O, (2.5, 6), B shaded; "52 = 4 × 13, 65 = 5 × 13", then "3 × 13 = 39", "39/8". Lines 4–5: triangle O, (9.5, 6), C; "60 = 12 × 5, 65 = 13 × 5", then "5 × 5 = 25", "25/8". Lines 6–7: triangle O, (7, 0), C; "65² − 56² = 4225 − 3136 = 1089", then "= 33²", "33/8". Line 8: the three purple paths travel off the figure and line up; "39/8 + 33/8 + 25/8 = 97/8", answer badge B, chime at line end.
- **sol2**: line 1: title chip "Carnot's theorem". Line 2: MAIN with the three paths; "sum of distances = R + r", chip "only when O is inside". Line 3: second copy of the triangle with the inscribed circle and radius "r"; chip "borrowed fact". Line 4: "15² < 13² + 14²", "225 < 365", three acute angle marks, "O is inside ✓". Line 5: "Area = ½ × 14 × 12 = 84" with the height drawn on the second copy. Line 6: height gone; IA, IB, IC cut three tints, r drawn at a right angle to each side. Line 7: "½ × (13 + 14 + 15) = 21", "r × 21 = 84", "r = 4". Line 8: "4 = 32/8", "65/8 + 32/8 = 97/8" ✓, chime. Line 9: two pills: "Only the total? R + r" and "Each distance? Right triangles".
- **traps** (figure left, one red card per line):
  - A: OA bold, "R = 65/8", "to one corner".
  - E: OA, OB, OC bold, "3 × 65/8 = 195/8", "to the corners, not the sides".
  - C: inscribed circle's diameter 8 on its own copy, "65/8 + 8 = 65/8 + 64/8 = 129/8".
  - D: "65/4 + 8 = 65/4 + 32/4 = 97/4", "= 2 × 97/8".
- **variant / try2**: VARIANT figure (triangle, circle, O, three "?" paths, sides 10, 10, 12) and the question text. Countdown 5 in try2.
- **variant-sol**: line 1: height with "6", "6", "10", "8". Line 2: A-C-D draws, right angle at C, "8 → 10", "10 ÷ 8 = 5/4". Line 3: "10 × 5/4 = 25/2", "R = 25/4". Line 4: "5 = 20/4", "15, 20, 25 = 5 × (3, 4, 5)", "15/4" on both slanted sides. Line 5: "6 = 24/4", "7, 24, 25", "7/4" down to the 12. Line 6: "15/4 + 15/4 + 7/4 = 37/4", badge, chime at line end.
- **recap**: line 1: MAIN with the path to BC and its right triangle labelled "half the side", "distance", "radius". Line 2: "find R once", then all three triangles flash. Line 3: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice". Hook: **"Not the radius!"** ("radius" in red #ef4343). Figure: MAIN, big: triangle with 13, 14, 15 (≥ 56 px), thin green circle, O as a fat dot, three thick purple paths to the sides with right-angle marks and one red "?". No radius drawn, no height, no choices, no 97/8.

Title / thumb pairs considered:
1. "3 Towns, 1 Tower: How Far to the Roads? | AMC 10 Geometry" / "Not the radius!" (chosen)
2. "13-14-15: Circle Center to All 3 Sides | AMC 10 Geometry" / "Think it's 65/8?"
3. "Circumcenter to the Sides: Total? | AMC 10 Geometry" / "Not the radius!"
4. "Turn One Triangle, Find the Circle | AMC 10 Geometry" / "Spin it!"
5. "Three Short Paths From One Center | AMC 10 Geometry" / "Add them up?"
Pair 1 beats pair 2: it is a concrete picture that reads alone in 40 characters, and the thumb names the real trap (choice A) in words. The search words "circumcenter", "13-14-15" and "circumradius" sit in the description.
