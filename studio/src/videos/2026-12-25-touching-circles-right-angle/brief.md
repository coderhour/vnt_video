# Brief: 2026-12-25-touching-circles-right-angle

Question `amc_practice_amc10_geometry_template:c1-530` (AMC 10, level 4)
Prompt: Circles with radii \(2\) and \(8\) are externally tangent at \(K\). A line tangent to both circles touches them at \(A\) and \(B\), and both circles lie on the same side of it. What is the area of triangle \(AKB\)?
Core trick: K splits the segment between the centers 2 : 8, which gives its height above AB; or angle AKB = 90° via the common tangent at K.
Answer: C = 64/5. Variant (radii 1 and 9) = 27/5. Hook pattern: surprise (as assigned). Sign-off: "See you at the next one!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.

## Figure (maths plane, y up, to scale, equal axes)
- Line y = 0. A (0,0), B (8,0). Small circle: center P (0,2), radius 2. Big circle: center Q (8,8), radius 8. K (1.6, 3.2).
- Helpers: R (8,2) = foot of the flat line from P on QB. M (4,0) = where the tangent at K meets AB. H (1.6, 0) = foot of the height from K; S (1.6, 2) = the point of PR below K. N (0.8, 1.6) = where MP crosses AK.
- FULL view: x -2.6..16.6, y -1..16.2, about 43 px per unit. ZOOM view: x -2.6..10, y -1..9, about 75 px per unit; the big circle runs off the top and right edges (clip it). Use ZOOM for both solutions and the traps.
- Coincidences that must not mislead: the big circle's leftmost point is (0,8), directly above A and P. Never extend PA above P. PR passes through the big circle's lower part; it is a helper line, draw it dashed. PR ends on QB, not on a circle.
- Fixed colors: triangle AKB primary green #0cc281 (light fill, thick sides), circles neutral dark, centers' line PQ secondary purple #7b61ff, tangent MK orange. Red only for traps.
- Labels: A below left, B below right, K up and left of the point (inside neither the triangle nor the PQ line), P left, Q above right, R right, M below. A lies on the small circle's lowest point, so keep its label under the line. Length labels go outside the triangle.

## Never show X before line Y
- The letters P, Q, R: not before sol1-base lines 2 and 6. M: not before sol2-angle line 2.
- AB = 8: not before sol1-base line 8. PR = 8: not before line 7.
- Height 16/5: not before sol1-height line 4. No height label in intro, question or asked.
- 64/5 as the area, or choice C highlighted: not before sol1-height line 6.
- The right-angle mark at K is shown in the intro (it is the hook). Hide it from question to sol1; it comes back at sol2-angle line 5.
- 4 for MA = MK = MB: not before sol2-angle line 6. AK : BK = 1 : 2 not before sol2-shape line 6.
- Variant: base 6, height 9/5 and 27/5 not before their own lines in variant-sol.

## Scenes
- intro: frame 0 has two circles on the line with triangle AKB and the right-angle mark at K, "90°". Line 1: the radii change through three or four pairs, e.g. (2,8) → (3,6) → (5,5) → (2,8). For radii r and s keep them touching at every frame: A (0,0), B (2√(rs), 0), K = (r · 2√(rs)/(r+s), 2rs/(r+s)). Recentre and scale so all fits. The mark "90°" stays fixed at K. Line 2: back at (2,8), a "?" in the triangle.
- question: the full question text card (left) is complete from the start of the scene, FULL figure right. Line 1 labels the radii 2 and 8, then K pulses; line 2 the line, then A and B pulse; line 3 the triangle glows with "?". Lines 4–5 the choices appear as read, with \dfrac: A 32/5, B 12, C 64/5, D 16, E 32. Line 6 calm.
- asked: line 1 zoom on A and B, "tangent = touches at 1 point"; line 2 corners A, B pulse, then K.
- try1: question, choices and figure stay visible, `<Countdown seconds={5}>`.
- sol1-base (ZOOM): line 1 "Area = ½ · base · height", AB glows, then a dashed vertical KH with "height ?"; line 2 P and Q appear, PA and QB drawn; line 3 right-angle marks at A and B, "2" on PA, "8" on QB; line 4 PQ grows from P through K to Q, with a short piece of the tangent at K and right-angle marks on both sides of it, then that tangent fades; line 5 "2" on PK and "8" on KQ, "PQ = 2 + 8 = 10"; line 6 dashed PR, R, right-angle mark at R, "QR = 8 − 2 = 6"; line 7 shade triangle PRQ, "10² − 6² = 64", "PR = 8"; line 8 shade the rectangle PABR (corners P, A, B, R), PR slides down onto AB, "AB = 8".
- sol1-height (ZOOM): line 1 PQ gets ten equal ticks, the first two glow, "PK / PQ = 2/10 = 1/5"; line 2 small triangle PSK shaded inside the big triangle PRQ, right-angle marks at S and R, the shared angle at P marked; line 3 "KS = 1/5 · 6 = 6/5"; line 4 stack SH = 2 under KS = 6/5 on the height, "2 + 6/5 = 10/5 + 6/5 = 16/5"; line 5 "Area = ½ · 8 · 16/5"; line 6 "= 4 · 16/5 = 64/5", Answer C, chime at line end.
- sol2-angle (ZOOM, clear all of sol1's lines): line 1 the "90°?" mark at K; line 2 the tangent at K drawn from K down to M in orange; line 3 MA and MK get one tick ("tangents to the small circle"), then MB gets the same tick ("tangents to the big circle"); line 4 the dashed half circle with center M, from A over K to B; line 5 AB glows as diameter, right-angle mark at K, note "faces the diameter → 90°"; line 6 "MA = MK = MB = 8 ÷ 2 = 4".
- sol2-shape (ZOOM): line 1 the kite P-A-M-K shaded, ticks: one on PA and PK ("radii"), two on MA and MK; line 2 MP drawn as the mirror line, A and K swap across it once, right-angle mark at N; line 3 right-angle marks at N and K both pulse, parallel arrows on MP and BK; line 4 equal arcs at M (angle PMA) and at B (angle KBA), 26.6° each, arc radius about 1 unit; line 5 shade triangle PAM, "PA = 2", "AM = 4", right-angle mark at A; line 6 pull copies of PAM and AKB to the right panel, right angle bottom-left, long leg flat: legs 2 and 4, legs AK and BK, "BK = 2 · AK". Rotate (and flip where needed) while moving.
- sol2-area: line 1 label AK "x", BK "2x"; line 2 rows "x² + (2x)² = 8²", "x² + 4x² = 64", "5x² = 64", "x² = 64/5"; line 3 "Area = ½ · x · 2x = x²"; line 4 "Area = 64/5" with a check, chime; line 5 two small pills: "Solution 1: base and height" and "Solution 2: equal tangents from one point".
- traps (red cards, one per line, mini ZOOM figure beside; true height KH = 16/5 always visible in green): E "½ · 8 · 8 = 32", the big radius QB in red beside KH; D "½ · 8 · 4 = 16", slanted MK in red, "4 is a slanted length"; B "½ · 8 · 3 = 12", a dashed red level line at y = 3 just under K, "16/5 = 3 1/5, not 3"; A "½ · 64/5 = 32/5", the second ½ in red.
- variant / try2: A (0,0), B (6,0), centers (0,1) radius 1 and (6,9) radius 9, K (0.6, 1.8). Full view: x -3.4..15.4, y -1..18.2, about 38 px per unit, plus a zoomed inset of the triangle (x -1.6..7, y -0.6..2.6). Label only the radii 1 and 9 and A, K, B. Countdown 5 in try2.
- variant-sol (zoom, x -1.6..8, y -0.8..9.6): line 1 "PQ = 1 + 9 = 10", "QR = 9 − 1 = 8" with R (6,1); line 2 "10² − 8² = 36", "AB = 6"; line 3 "1/10 · 8 = 8/10 = 4/5"; line 4 "1 + 4/5 = 9/5"; line 5 "½ · 6 · 9/5 = 27/5", chime at line end.
- recap: line 1 a general pair of circles, the line between the centers split into r and R at K, "r : R"; line 2 the height at K, then the right-angle mark at K; line 3 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Always 90°?". Figure: the FULL figure, big (the big circle may run off the right edge), triangle AKB filled green with thick sides, a bold right-angle mark and "?" at K, radii 2 and 8 marked. No area, no choices.

Title / thumb pairs considered:
1. "Two Tangent Circles Hide This Triangle | AMC 10 Geometry" / "Always 90°?" (chosen)
2. "Radius 2 Meets Radius 8: Find the Area | AMC 10 Geometry" / "Trapped triangle"
3. "The Triangle Under Two Circles | AMC 10 Geometry" / "Think it's 16?"
4. "Circles 2 and 8 Touch. How High Is K? | AMC 10 Geometry" / "Not 3, not 4"
5. "Triangle Trapped by Two Circles | AMC 10 Geometry" / "Spot the corner"
Pair 1 beats pair 2: it carries the search words "tangent circles" and "triangle", and its thumb asks the same surprise the video opens with.
