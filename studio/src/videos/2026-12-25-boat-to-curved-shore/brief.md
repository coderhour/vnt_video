# Brief: 2026-12-25-boat-to-curved-shore

Question: `amc_practice_amc10_mixed_template:c1-669` (AMC 10, level 4)
Prompt: What is the shortest distance from the point \((6, 3)\) to a point on the parabola \(y = x^2\)?
Choices: A √13, B √15, C √17, D √29, E 3√5. Answer **C = √17**, reached at (2, 4). Variant: boat at (3, 0) → √5, at (1, 1).
Core trick: distance² = (x² − 4)² + 3(x − 2)² + 17, two squares that vanish together at x = 2.
Hook pattern: real-world setup (as assigned). Sign-off: "Happy solving!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the list from tts.py.
The bank has no figure; draw everything from the formulas (y up).

## Figure
- MAIN view: x −1.5..7.5, y −1..10, SAME scale on both axes (about 70 px per unit, so 630 × 770), because right angles and lengths are read from it. Keep it above y ≈ 860. Axes with integer ticks, a light unit grid.
- Shore: y = x², drawn from x = −1.5 to √10 ≈ 3.16. The region ABOVE the curve is land (soft sand/green); everything else is water (very light blue). A small boat icon centred on a dot at (6, 3); the dot is the exact point.
- A trip = a straight segment from the boat dot to a landing dot (x, x²). Landing dots: (0,0), (1,1), (2,4), (3,9). Straight segments to x between 0.3 and 3.16 stay in the water, so draw those as real trips (solid). The segment to (0,0) cuts over a sliver of land between x = 0 and x = 1/2: draw it as a thin dashed MEASURING line, never with the boat gliding along it.
- Wall (Solution 2): y = 4x − 4, purple, from (0.75, −1) to (3.5, 10). It touches the curve only at (2, 4). It leaves the view at the top, so its height 20 at x = 6 is shown by a dashed vertical at x = 6 going up out of the view with the tag "wall: y = 20 ↑", not by a dot.
- VARIANT view: boat at (3, 0), landing (1, 1), x −1.5..4, y −1..5, equal scale (about 125 px per unit). The boat is on the x-axis: tag it (3, 0). (2, 4) also fits.

## Never show X before line Y
- The landing spot (2, 4), and any segment to it: not before sol1-table line 3. In intro, question, asked and try1 the moving landing dot must not stop at x = 2; sweep only x from 0.4 to 1.2 and back, with no length readout.
- 17 / √17 (other than in the choice row): not before sol1-table line 3 (17) and sol1-answer line 3 (√17, choice C highlighted).
- The rows with squares (x² − 4)² and (x − 2)²: not before their lines in sol1-squares.
- The wall and slope 4: not before sol2-slope line 4 (slope) and sol2-wall line 1 (wall). In sol2-touch use a GENERAL touching line, drawn at a = 1 (y = 2x − 1) and labelled only "a".
- Variant: no landing spot, no 5 or √5 before variant-sol line 2 (5) / line 5 (√5).

## Scenes
- intro: frame 0 has the MAIN view with shore, water, boat. Line 1: one dashed trip sweeps along the shore (x 0.4 to 1.2). Line 2: "?" on the trip.
- question: full question card left and choice row from the scene's first frame, figure right. Line 1: glow the curve, tag "y = x²". Line 2: pulse the boat, tag "(6, 3)", then "?" on a trip. Lines 3–4: each choice lights as it is read. Line 5: calm.
- asked: line 1 boat tag "(6, 3)", landing dot tag "(x, x²)"; line 2 three faint trips to x = 0.4, 0.8, 1.2 with "shortest = ?".
- try1: question, choices and figure stay visible. Countdown 5.
- sol1-distance: landing dot at x = 1, tagged only "(x, x²)". Line 1: horizontal leg from the landing dot's column to the boat, "x − 6", vertical leg "x² − 3" (corner at (1, 3)), with the small right-angle mark. Small note: "a minus sign disappears when we square". Line 2: hypotenuse, row "distance² = (x − 6)² + (x² − 3)²". Line 3: "smaller distance² ⇔ smaller distance".
- sol1-table: 4-row table x | (x − 6)² + (x² − 3)² | distance²: 0 | 36 + 9 | 45; 1 | 25 + 4 | 29; 2 | 16 + 1 | 17; 3 | 9 + 36 | 45. Each row lands with its trip on the figure (older trips fade to ghosts). Line 5: 17 glows amber (not green yet), pill "clue, not proof", "?" marks on the curve between the dots.
- sol1-expand: rows "(x − 6)² = x² − 12x + 36"; "(x² − 3)² = x⁴ − 6x² + 9"; "distance² = x⁴ − 5x² − 12x + 45" (show x² − 6x² → −5x² and 36 + 9 → 45 by colour).
- sol1-squares: target row "x⁴ − 5x² − 12x + 45" pinned at the top; four columns x⁴ | x² | x | number below it. Line 1: tag "x = 2 makes each square 0". Line 2: "(x² − 4)²", side note "2² = 4, so x² − 4 = 0". Line 3: 1 | −8 | 0 | 16. Line 4: "−8 + 3 = −5" in the x² column. Line 5: "3(x − 2)²", row 0 | 3 | −12 | 12. Line 6: ticks on the x⁴, x², x columns, "16 + 12 = 28", "45 − 28 = 17", then the full row "distance² = (x² − 4)² + 3(x − 2)² + 17".
- sol1-answer: line 1 "≥ 0" under both squares, then "distance² ≥ 17". Line 2: x = 2 plugged in, both squares become 0, "= 17", trip to (2, 4). Line 3: "√17", Answer C, chime at line end.
- sol2-touch: line 1 the slanted trip from the boat to (1, 1), small arrow along the shore to (1.4, 1.96), the shorter trip appears there. Line 2: general picture: touching line and path with a right-angle mark and "goal" tag, drawn as a small INSET sketch, not on the MAIN view (at a = 1 the angle is not 90°, so never mark it there). Line 3: MAIN view, touching line at a, "y = 2ax − a²", "slope 2a". Line 4: rows "x² − (2ax − a²) = x² − 2ax + a² = (x − a)²", "0 only at x = a".
- sol2-slope: line 1 "path slope = (a² − 3)/(a − 6)" (\dfrac), rise/run on the figure. Line 2 "touching slope × path slope = −1". Line 3 "a = 1: path (1 − 3)/(1 − 6) = 2/5, 2 × 2/5 = 4/5 ✗". Line 4 "a = 2: path (4 − 3)/(2 − 6) = −1/4, 4 × (−1/4) = −1 ✓".
- sol2-wall: line 1 wall draws, "2(2)x − 2² = 4x − 4", dot (2, 4). Line 2 "x² − (4x − 4) = (x − 2)² ≥ 0", glow the land on/above the wall. Line 3 dashed vertical at x = 6 with "4(6) − 4 = 20" and "boat: 3". Line 4 two or three faint trips to (1,1), (0,0), (3,9), each with a cross mark where it meets the wall: to (1,1) at (23/18, 10/9), to (0,0) at (8/7, 4/7), to (3,9) at (19/6, 26/3); then the right-angle path. Line 5 legs "4" and "1" with corner (2, 3), "√(4² + 1²) = √17", right-angle mark at (2, 4) (true: slopes 4 and −1/4), chime at line end. Line 6 two pills "wall = picture", "squares = algebra".
- traps (red cards, one per line, matching trip in the figure): D "x = 1: 25 + 4 = 29 > 17"; E "(0, 0): 36 + 9 = 45, √45 = 3√5"; B "4² − 1² = 15 ✗, 4² + 1² = 17 ✓"; A circle radius √13 ≈ 3.61 round the boat (clip at the right edge of the view), visibly short of the shore, "13 < 17"; line 5 horizontal trip from (6, 3) to (√3, 3), "6 − √3 ≈ 4.27 > √17 ≈ 4.12".
- variant / try2: VARIANT view, question card; Countdown 5 in try2.
- variant-sol: line 1 "(x − 3)² + (x²)² = (x − 3)² + x⁴"; line 2 table 0 | 9 + 0 | 9; 1 | 4 + 1 | 5; 2 | 1 + 16 | 17; line 3 "(x² − 1)² + 3(x − 1)²" with side note "3 copies: −2x² + 3x² = x²"; line 4 two rows: "(x⁴ − 2x² + 1) + (3x² − 6x + 3) = x⁴ + x² − 6x + 4", then "target x⁴ + x² − 6x + 9, 9 − 4 = 5"; line 5 trip to (1, 1), "√5", chime at line end.
- recap: line 1 "clue → squares + leftover" over "(x² − 4)² + 3(x − 2)² + 17"; line 2 both squares fade to 0 and 17 glows; line 3 `<SignOff text="Happy solving!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Straight left?" at 96 px, "left?" in red (#ef4343). Figure: MAIN view, big: land, water, boat, tag "(6, 3)", a red dashed horizontal trip to the shore at (√3, 3) with "?". No (2, 4), no √17, no choices.

Title / thumb pairs considered:
1. "Shortest Distance to a Parabola: Where? | AMC 10 Algebra" / "Straight left?" (chosen)
2. "Boat at (6, 3), Shore y = x²: How Far? | AMC 10 Algebra" / "Which way?"
3. "The Boat and the Parabola | AMC 10 Algebra" / "Row where?"
4. "Closest Point on y = x² to (6, 3) | AMC 10 Geometry" / "No calculus!"
5. "Two Squares Find the Shortest Trip | AMC 10 Algebra" / "Just guess 2?"
Pair 1 beats pair 2: it holds the exact words people search ("shortest distance", "parabola"), and its thumb names a real tempting path that is wrong.
