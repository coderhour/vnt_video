# Brief: 2026-12-25-circle-through-three-touches

Question amc_practice_amc10_geometry_template:c1-518
Prompt: Circles with radii 2, 3 and 10 are each externally tangent to the other two. What is the radius of the circle that passes through the three points where they touch?
Core trick: connect the centers (5-12-13); the touch points are where the triangle's inscribed circle touches, so r = 2.

Answer B = 2. Variant (radii 6, 7, 8) = 4. Hook pattern: guess first (bigger or smaller than the radius-3 circle?). Sign-off: "Keep exploring!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
Duplicate check: `inner-circle-knows`, `circle-splits-hypotenuse` and `touch-point-triangle` use an incircle that is given; none starts from three tangent circles.

## Figure (maths plane, y up, equal axes, always to scale; same orientation as the bank figure)
- Centers: K2 (0,0) radius 2, K3 (5,0) radius 3, K10 (0,12) radius 10. Right angle at K2.
- Touch points: P (2,0) between 2 and 3; Q (0,2) between 2 and 10; R (50/13, 36/13) = (3.846, 2.769) between 3 and 10.
- New circle: center I (2,2), radius 2. It is tangent to the sides at P, Q and R. It overlaps the circles (it crosses each of the three circles at the touch points); that is correct.
- Views: FULL x -10.3..10.3, y -3.3..22.3, about 30 px per unit. TRIANGLE x -1.5..6.5, y -1.2..12.8, about 54 px per unit (clip the circles at the panel edge). ZOOM x -2.5..8.5, y -3.3..5.5, about 85 px per unit.
- Fixed colors: circle 2 green #0cc281, circle 3 orange, circle 10 neutral blue-grey, new circle purple #7b61ff (thick). Tangent pieces take the color of the circle at their corner. Red only for traps.
- Labels: the voice never says K2, I, P, Q or R, so do not letter them. Label circles by radius (2, 3, 10) with a radius segment in each; in FULL view put the "2" and "3" outside the small circles with a short leader if they would drop below 48 px. Touch points are dots.

## Never show X before line Y
- The new circle itself: not before sol1-incircle line 6. Drawn to scale it is visibly the same size as circle 2 and gives the guess away. In intro, question, asked and try1 show only the three glowing dots with a "?".
- 5, 12, 13 as lengths, and the right-angle mark: not before sol1-centers lines 4 and 5.
- r = 2, or choice B highlighted: not before sol1-square line 4. Before that the radius is "r".
- Variant: 13, 14, 15 not before variant-sol line 1; height 12 not before line 2; its new circle not before line 5; r = 4 not before line 6.

## Scenes
- intro: frame 0 = FULL figure with the three circles, labels 2, 3, 10 and three dots. Line 1: the dots pulse one after another, then a "?" beside them. Line 2: circle 3 glows orange; pill "bigger or smaller than 3?".
- question: the full question text card (left) is complete from the start of the scene, FULL figure right. Line 1: circles 2, 3, 10 pulse as named. Line 2: the dots pulse. Lines 3-4: choices appear as read, \dfrac: A 3/2, B 2, C 5/2, D 3, E 13/2. Line 5 calm.
- asked: line 1 ZOOM to circles 2 and 3 touching, note "1 touch point"; line 2 all three dots glow, goal pill "radius of the circle through all 3 = ?".
- try1: question, choices and FULL figure stay visible, Countdown 5.
- sol1-centers: line 1 (TRIANGLE) the three center dots, then the three connecting segments grow. Line 2 inset of circles 2 and 3 at (2,0): vertical dashed common tangent line, the two radii, a right-angle mark on each side. Line 3 the two radii flash as one straight segment "90° + 90° = 180°", then the other two sides flash through Q and R. Line 4 rows "2 + 3 = 5", "2 + 10 = 12", "3 + 10 = 13", each side labeled as it is said. Line 5 "5² + 12² = 25 + 144 = 169 = 13²", right-angle mark at (0,0).
- sol1-incircle (TRIANGLE; fade the three circles to thin outlines): line 1 at each corner the two radii to its touch points swing out in the corner's color. Line 2 labels 2 2, 3 3, 10 10 on the six pieces, with matching ticks. Line 3 a SEPARATE small schematic triangle on the right panel (different shape, e.g. (0,0), (7,0), (2,5), with its true inscribed circle, computed) with equal ticks at each corner; pill "tangents from one corner are equal", small note "inscribed = inside, touching all 3 sides". Line 4 on that schematic the pieces are named x, y, z; rows "x + y = 5", "x + z = 12", "y + z = 13"; note "not to scale" beside the schematic. Line 5 "(x + y) + (x + z) − (y + z) = 5 + 12 − 13", "2x = 4", "x = 2, y = 3, z = 10". Line 6 remove the schematic; on the main triangle the purple circle draws itself through the three dots; pill "new circle = inscribed circle".
- sol1-square (ZOOM): line 1 radii from I (2,2) to P (2,0) and Q (0,2), each labeled "r". Line 2 right-angle marks at P, Q and the corner (0,0), then at I; note "3 right angles → the 4th is 90° too (360° in all)". Line 3 the two r sides pulse, shade the square (0,0) (2,0) (2,2) (0,2), pill "square". Line 4 bottom side labeled 2, row "r = 2", Answer B, chime at line end. Line 5 the purple circle and circle 3 glow, "2 < 3"; small note "same size as the little circle!".
- sol2-area (TRIANGLE, clear sol1's marks): line 1 segments from I to the three corners. Line 2 the three thin triangles tinted, each with its height r from I to P, Q, R and a right-angle mark there. Line 3 "5 + 12 + 13 = 30", "Area = ½ · 5 · r + ½ · 12 · r + ½ · 13 · r = ½ · 30 · r = 15r" (split over two rows). Line 4 "Area = ½ · 5 · 12 = 30". Line 5 "15r = 30", "r = 2" with a check, chime. Line 6 pill "works for any triangle".
- traps (red cards, one per line, mini figure beside): E the circle through the three centers, center (2.5, 6), radius 6.5, dashed red, "13/2: through the centers"; D corner (5,0) with its pieces 3, 3 in red and corner (0,0) with 2, 2 in green, "wrong corner"; C "5/2 = half of the side 5", the side from (0,0) to (5,0) marked in red over the purple circle, which only touches it at one point; A "3 ÷ 2 = 3/2", "3 is already a radius".
- variant / try2: centers (0,0) radius 6, (14,0) radius 8, (5,12) radius 7; labels 6, 8, 7 only. Touch points (30/13, 72/13) = (2.308, 5.538), (6,0), (46/5, 32/5) = (9.2, 6.4). View x -6.3..22.3, y -8.3..19.3, about 27 px per unit. Dots glow, new circle not drawn. Countdown 5 in try2.
- variant-sol: zoom to x -1..15, y -1..13, about 52 px per unit. Line 1 triangle, sides 13 (left), 14 (bottom), 15 (right), rows "6+7 = 13, 6+8 = 14, 7+8 = 15" and "13² + 14² = 365 ≠ 15² = 225". Line 2 foot of the height at (5,0), pieces 5 and 9, dashed height 12, right-angle mark. The foot (5,0) is NOT the touch point (6,0): hide the touch-point dots on lines 2-4. Line 3 left and right triangles tinted, "5² + 12² = 13²", "9² + 12² = 15²". Line 4 "½ · 14 · 12 = 84". Line 5 dots back, new circle with center (6,4), radius 4, label "r"; rows "13 + 14 + 15 = 42", "½ · 42 · r = 21r", "21r = 84". Line 6 "r = 4", chime at line end; small note "r = smallest radius only with a 90° angle there".
- recap: line 1 main TRIANGLE figure with circles, center segments and the dots on the sides; line 2 the purple circle through the dots; line 3 `<SignOff text="Keep exploring!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Think it's 13/2?" with 13/2 in red. Figure: the three circles, big and cropped (view about x -6..9, y -3.5..9, circle 10 running off the top edge), labels 2, 3 and 10 (put the 10 on the visible part of its circle), three glowing dots and one "?". Do not draw the new circle: it shows the answer.

Title / thumb pairs considered:
1. "3 Tangent Circles Hide a 4th: How Big? | AMC 10 Geometry" / "Think it's 13/2?" (chosen)
2. "Radii 2, 3 and 10: One Hidden Circle | AMC 10 Geometry" / "Bigger or smaller?"
3. "One Circle Through 3 Touch Points | AMC 10 Geometry" / "Connect the dots!"
4. "Three Circles Touch. Find the Fourth! | AMC 10 Geometry" / "Is it 3?"
5. "A Secret Triangle in 3 Circles | AMC 10 Geometry" / "See it yet?"
Pair 1 beats pair 2: it carries the search words "tangent circles" and the thumb names a real trap, where "Bigger or smaller?" needs the video to make sense.
