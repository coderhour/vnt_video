# Build brief: 2026-12-28-touch-points-centers-5-6-7

Question `amc_practice_amc10_mock_test_template:c4-145` (level 4). Answer **B = 2√6/3** (index 1, about 1.633). Variant (centers 8, 10, 12 apart) answer **√7** (about 2.646).
Parent: `2026-12-25-circle-through-three-touches` (radii 2, 3, 10 given, right triangle, answer 2).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

Prompt (verbatim): "Three circles have centers \(A\), \(B\) and \(C\), and each pair of circles touches from the outside. \(AB=5\), \(BC=6\) and \(CA=7\). What is the radius of the circle that passes through the three points where the circles touch?"
Choices: A \(\frac{\sqrt6}{3}\), B \(\frac{2\sqrt6}{3}\), C \(\frac{4\sqrt6}{3}\), D \(\frac{35\sqrt6}{24}\), E \(2\sqrt6\). Use `\dfrac`.

## What differs from the parent
- The center distances are given, not the radii, so there is a new scene that finds the radii (sol1-radii).
- The triangle of centers has NO right angle: the parent's "square at the right angle" solution does not work. Do not copy it, its right-angle mark, or its "2 < 3" note.
- The centers are lettered A, B, C here, and the voice says them.
- Area by a height (solution 1) and by Heron (solution 2). All traps and the variant are new.

## Figure (maths plane, y up, equal axes, always to scale)
- Centers: B (0,0) radius 2, C (6,0) radius 4, A (1, 2√6) = (1, 4.899) radius 3. No right angle; do not draw one.
- Touch points: on AB (0.4, 4√6/5) = (0.4, 1.960); on BC (2, 0); on CA (22/7, 8√6/7) = (3.143, 2.799).
- New circle: center (2, 2√6/3) = (2, 1.633), radius 1.633. It is tangent to the three sides at the touch points.
- Foot of the height from A: (1, 0). It is NOT the touch point (2, 0): hide the touch dots and the new circle while the height is shown.
- Views: FULL x -2.4..10.4, y -4.4..8.3, about 60 px per unit. TRIANGLE x -0.8..6.8, y -0.9..5.8, about 115 px per unit (clip the circles at the panel edge).
- Fixed colors: circle A orange, circle B green #0cc281, circle C neutral blue-grey, new circle purple #7b61ff (thick). Tangent pieces take the color of the circle at their corner. Red only for traps.
- Labels: letters A, B, C at the centers. Touch points and the new circle's center are unlettered dots.

## Not on screen too early
- The new circle: not before sol1-incircle L5 (L2-L4 use a separate schematic). In intro, question, asked and try1 show only three glowing dots with a "?".
- "The sides go through the touch points": no center segments before sol1-centers L1. In question and asked show 5, 6, 7 only as text (`AB = 5`…), not as drawn sides.
- Radii 3, 2, 4 as numbers: not before sol1-radii L1 (3) and L2 (2, 4). Before that x, y, z, and only from sol1-radii L0.
- d = 1 not before sol1-height L3, h = 2√6 not before L4, 6√6 not before L5, r = 2√6/3 or a tick on B not before L6.
- Variant: its radii 7, 5, 3 not before variant-sol L1, new circle not before L4, √7 as the answer not before L4 (the √7 in 15√7 on L3 is fine).

## Scenes
- **intro**: frame 0 = FULL figure, three circles, three dots. L0 the dots pulse one after another. L1 a "?" on each of the three circles, then pill "radius of the new circle = ?".
- **question**: the full question card (left) is complete from the start of the scene, FULL figure right. L0 A, B, C pulse as named, then the touch dots. L1 the three equations in the card light up as read. L2 the dots glow. L3-L5 choices appear as read. L6 calm.
- **asked**: L0 `AB = 5, BC = 6, CA = 7` with tag "center to center", and "radius = 5, 6, 7" crossed out. L1 three dots glow, goal pill "radius of the circle through all 3 = ?".
- **try1**: question, choices and FULL figure stay visible, Countdown 5.
- **sol1-centers**: L0 center dots pulse (no segments yet). L1 inset of circles B and C at (2,0): the common tangent line (vertical, dashed), both radii, a right-angle mark on each side. L2 the two radii flash as one straight segment, "90° + 90° = 180°", then sides AB and CA are drawn through their dots. L3 every side shown in two colors, meeting at its dot, with lengths 5, 6, 7.
- **sol1-radii** (TRIANGLE): L0 pieces labeled x at A, y at B, z at C; rows `x + y = 5`, `y + z = 6`, `x + z = 7`. L1 `(x + y) + (x + z) − (y + z) = 5 + 7 − 6`, then `2x = 6`, `x = 3`. L2 `y = 5 − 3 = 2`, `z = 7 − 3 = 4`, check `2 + 4 = 6`.
- **sol1-incircle** (TRIANGLE; circles fade to thin outlines): L0 at each corner the two radii to its touch points swing out. L1 labels 3 3, 2 2, 4 4 with matching ticks. L2 a SEPARATE schematic triangle on the right panel, (0,0), (7,0), (2,5), with its true inscribed circle (computed), note "not to scale". L3 on it equal ticks at each corner. L4 on it pieces x, y, z and the same three rows as sol1-radii, "same equations → 3, 2, 4". L5 remove the schematic; on the main triangle the purple circle draws itself through the three dots; pill "new circle = inscribed circle".
- **sol1-area** (TRIANGLE, clear ticks): L0 segments from (2, 1.633) to A, B, C. L1 the three thin triangles tinted, each with its height r to its touch point and a right-angle mark there. L2 `5 + 6 + 7 = 18`, `Area = ½ · 18 · r = 9r`.
- **sol1-height** (TRIANGLE, no new circle, no touch dots): L0 dashed height h from A to (1,0) with a right-angle mark; pieces `d` and `6 − d`. L1 left triangle tinted, `h² = 5² − d² = 25 − d²`. L2 right one tinted, `h² = 7² − (6 − d)² = 49 − (6 − d)²`. L3 rows `25 − d² = 49 − (36 − 12d + d²)`, `25 = 13 + 12d` (both d² struck), `12d = 12`, `d = 1`. L4 `h² = 25 − 1 = 24 = 4 · 6`, `h = 2√6`. L5 `Area = ½ · 6 · 2√6 = 6√6`. L6 `9r = 6√6`, `r = 6√6/9 = 2√6/3`, purple circle back with radius r, Answer B, chime.
- **sol2-heron** (TRIANGLE): L0 card `Area = √(s(s − a)(s − b)(s − c))`, small note "a, b, c = sides, s = half the perimeter". L1 `s = 18 ÷ 2 = 9`. L2 `9 − 6 = 3`, `9 − 7 = 2`, `9 − 5 = 4` (the first as it is said, the others after). L3 the results fly to their corners: 3 to A, 2 to B, 4 to C (each side is opposite that corner); `3+3+2+2+4+4 = 18`, `3 + 2 + 4 = 9`. L4 `Area = √(9 · 3 · 2 · 4)`. L5 `= √216 = √(36 · 6) = 6√6`. L6 `9r = 6√6`, `r = 2√6/3` with a check, chime. L7 pill "3 sides, no height → Heron".
- **traps** (one red card per line, mini figure beside): sums below.
- **variant** / **try2**: card "Three circles touch each other from the outside. Their centers are 8, 10 and 12 apart. Radius of the circle through the 3 touch points?". Figure: centers (0,0) radius 3, (10,0) radius 7, (1, 3√7) = (1, 7.937) radius 5; touch points (3,0), (0.375, 2.976), (4.75, 4.630); no letters, no radius numbers, dots glow, new circle not drawn. View x -4.4..17.4, y -7.4..13.3, about 37 px per unit. Do not draw the sides here; list 8, 10, 12 in the card. Countdown 5 in try2.
- **variant-sol** (zoom x -1..11, y -1..9): sides 8 (left), 10 (bottom), 12 (right). L0 `8 + 10 + 12 = 30`, `30 ÷ 2 = 15`, `Area = 15r`. L1 `15 − 8 = 7`, `15 − 10 = 5`, `15 − 12 = 3`, landing on the corners opposite: 7 at (10,0), 5 at the top, 3 at (0,0). L2 `Area = √(15 · 7 · 5 · 3)`, `7 · 5 · 3 = 105 = 15 · 7`. L3 `= √(15 · 15 · 7) = 15√7`. L4 `15r = 15√7`, new circle with center (3, √7) and radius √7 draws itself, `r = √7`, chime.
- **recap**: L0 TRIANGLE figure with circles, center segments and dots on the sides. L1 the purple circle through the dots, row `r = Area ÷ half the perimeter`. L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
- D 35√6/24: circle through A, B, C, dashed red, center (3, 19√6/24) = (3, 1.939), radius 3.572; `5 · 6 · 7 / (4 · 6√6)`.
- A √6/3: `6√6 ÷ 18` instead of `6√6 ÷ 9`.
- C 4√6/3: area taken as `6 · 2√6 = 12√6`, then `12√6 ÷ 9`.
- E 2√6: the height h from A in red beside the purple circle's radius; `2√6 = 3 · 2√6/3`. (The bank gives no story for E; the line only states this true fact.)

## Thumb
Chip "AMC 10 Practice", hook **"No Radius Given!"** ("Given!" red). Figure: FULL view of the three circles with letters A, B, C, three glowing dots and one "?". No sides of the triangle, no new circle, no radii.

Title / thumb pairs considered:
1. "5, 6, 7: Can You Find the Hidden Circle? | AMC 10 Geometry" / "No Radius Given!" (chosen)
2. "3 Circles Touch. How Big Is the Fourth? | AMC 10 Geometry" / "No Radius Given!"
3. "Only 5, 6 and 7: How Big Is the Circle? | AMC 10 Geometry" / "Where They Touch"
4. "One Circle Through 3 Touch Points | AMC 10 Geometry" / "Got 5, 6, 7?"
5. "Three Centers, One Mystery Circle | AMC 10 Geometry" / "How Big?"
Pair 1 beats pair 2: it leads with this question's own numbers, and pair 2 reads almost like the parent's title.

## As built
Scene files `parts.tsx`, `scenes1.tsx`, `scenes2.tsx` (scenes sol1-radii / sol1-height are `Radii` / `Height`). Choices are visible from the start of the question scene and light up as read (not fade in), so they show by frame 240.
sol1-height drops the `5² / 7²` intermediate steps (`h² = 25 − d²`, `h² = 49 − (6 − d)²`, as spoken). sol1-height shows `25 = 5²`, `49 = 7²` and a "Pythagorean theorem" chip. Heron's 3, 2, 4 and the variant's 7, 5, 3 drop in at their corners. Thumb "?" sits in the gap between the three circles.
