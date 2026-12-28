# Build brief: 2026-12-28-radii-3-4-5-fourth-circle

Question `amc_practice_amc10_mock_test_template:c1-220` (AMC 10, level 4). Answer **C = √5** (index 2). Variant (radii 3, 5, 7) answer **√7**.
Parent: `2026-12-25-circle-through-three-touches` (radii 2, 3, 10). App-only repeat: no mp4 render, keep `"mp4": "pending"`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.
Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

Prompt (verbatim): "Three circles with radii \(3\), \(4\) and \(5\) are each tangent to the other two from the outside. A fourth circle passes through the three points where they touch. What is the radius of the fourth circle?"
Choices: A \(\sqrt{3}\), B \(2\), C \(\sqrt{5}\), D \(\sqrt{6}\), E \(2\sqrt{5}\).

## What differs from the parent
- The triangle of centers is 7-8-9 with NO right angle. The parent's right-angle mark at a corner, its `sol1-square` scene and its "5² + 12² = 13²" row must go.
- New scenes: sol1-area, sol1-height, sol1-finish. sol2 is Heron's formula. All five trap stories are new.
- Reusable: the two-circle inset, the schematic with x, y, z, the three thin triangles, the full figure code with new coordinates.
- Leftovers to check for: radii 2 and 10, sides 5, 12, 13, "15r = 30", choice B as the answer, the "bigger or smaller than 3?" pill, variant 6, 7, 8.

## Figure (maths plane, y up, equal axes, always to scale)
- Centers: K3 (0, 0) radius 3; K5 (8, 0) radius 5; K4 (2, 3√5) = (2, 6.708) radius 4. Sides: left 7, bottom 8, right 9.
- Touch points: P (3, 0) between 3 and 5; Q (6/7, 9√5/7) = (0.857, 2.875) between 3 and 4; R (14/3, 5√5/3) = (4.667, 3.727) between 4 and 5.
- New circle: center I (3, √5) = (3, 2.236), radius √5 = 2.236. It meets the sides only at P, Q, R. It overlaps all three circles; that is correct.
- Height: from K4 straight down to F (2, 0), length 3√5; pieces 2 (left) and 6 (right). F is NOT the touch point P (3, 0), and the height does not pass through I (x = 3).
- Views: FULL x -3.4..13.4, y -5.4..11.1, about 48 px per unit. TRIANGLE x -1.2..9.2, y -1.2..7.8, about 85 px per unit (clip the circles at the panel edge).
- Colors: circle 3 green #0cc281, circle 4 orange, circle 5 neutral blue-grey, new circle purple #7b61ff (thick). Tangent pieces take the color of the circle at their corner. Red only for traps.
- The voice never says K3, F, P, Q, R or I: do not letter them. Label each circle by its radius (3, 4, 5) on a radius segment. Touch points are dots.

## Not on screen too early
- The new circle: not before sol1-incircle L5. Until then only three glowing dots and a "?".
- Center segments: not before sol1-centers L0. 7, 8, 9: not before sol1-centers L3 (each as it is said).
- Pieces 2 and 6: not before sol1-height L4 (until then `k` and `8 − k`). 3√5 not before sol1-height L5.
- r = √5 or a tick on C: not before sol1-finish L1. Until then the radius is `r`.
- Variant: 8, 10, 12 not before variant-sol L0; 15√7 not before L4; √7 as the radius not before L5; 3√7 not before L6. No new circle in variant / try2.

## Scenes
- **intro**: frame 0 = FULL figure, circles labeled 3, 4, 5, three dots. L0 the labels pulse, then a pill "right triangle?" (no triangle drawn). L1 the dots pulse one after another, "?" beside them.
- **question**: question card (left) complete from the start, FULL figure right. L0 circles pulse as named. L1 the dots pulse. L2-L3 choices as read. L4 calm.
- **asked**: L0 zoom on circles 3 and 5 (centers (0,0) and (8,0)) meeting at (3,0), note "1 touch point". L1 all three dots glow, goal pill "radius of the circle through all 3 = ?".
- **try1**: card, choices and FULL figure stay, Countdown 5.
- **sol1-centers** (TRIANGLE): L0 center dots, then the three segments grow. L1 inset of circles 3 and 5 at (3,0): dashed common tangent x = 3, the two radii, a right-angle mark on each side. L2 the radii flash as one straight segment, "90° + 90° = 180°"; then the other two sides flash through Q and R. L3 rows "3 + 4 = 7", "3 + 5 = 8", "4 + 5 = 9". L4 "7² + 8² = 49 + 64 = 113 ≠ 81 = 9²", pill "no right angle" (this answers the intro).
- **sol1-incircle** (circles fade to thin outlines): L0 at each corner the two radii to its touch points swing out in the corner's color. L1 labels 3 3, 4 4, 5 5 with matching ticks. L2 a SEPARATE schematic triangle on the right panel, (0,0), (7,0), (2,5) with its true inscribed circle (computed), equal ticks at each corner; pill "tangents from one corner are equal", note "inscribed = inside, touching all 3 sides", note "not to scale". L3 pieces x (bottom left), y (top), z (bottom right); rows "x + y = 7", "x + z = 8", "y + z = 9". L4 "(x + y) + (x + z) − (y + z) = 7 + 8 − 9", "2x = 6", "x = 3, y = 4, z = 5". L5 schematic out; on the main triangle the purple circle draws itself through the three dots, pill "new circle = inscribed circle".
- **sol1-area** (TRIANGLE, thin triangles tinted): L0 segments from I to the three corners. L1 heights r from I to P, Q, R, each with a right-angle mark. L2 "7 + 8 + 9 = 24", "½ · 7r + ½ · 8r + ½ · 9r = ½ · 24 · r", "Area = 12r". Row "Area = 12r" stays pinned through sol1-finish.
- **sol1-height** (hide the purple circle, thin triangles and touch dots): L0 dashed height from (2, 6.708) to (2, 0), label h, right-angle mark. L1 bottom pieces `k` and `8 − k`. L2 left triangle (sides k, h, 7) tinted, "h² = 49 − k²". L3 right triangle (sides 8 − k, h, 9) tinted, "h² = 81 − (8 − k)²". L4 rows "49 − k² = 81 − (64 − 16k + k²)", "49 − k² = 17 + 16k − k²" (strike both −k²), "32 = 16k", "k = 2"; bottom labels become 2 and 6. L5 "h² = 49 − 4 = 45", "h = √45 = √9 · √5 = 3√5". Show the algebra one or two rows at a time.
- **sol1-finish**: L0 "Area = ½ · 8 · 3√5 = 12√5". L1 purple circle back; "12r = 12√5", "r = √5", Answer C, chime. L2 "√4 < √5 < √9", "2 < √5 < 3"; purple circle beside circles 3, 4, 5.
- **sol2**: L0 title pill "Heron's formula", triangle with sides 7, 8, 9 only. L1 the six pieces 3 3 4 4 5 5 light up in pairs, "½ · (7 + 8 + 9) = 3 + 4 + 5 = 12". L2 "12 − 7 = 5", "12 − 8 = 4", "12 − 9 = 3", each result in its circle's color. L3 "Area = √(12 · 5 · 4 · 3)". L4 "= √720 = √144 · √5 = 12√5", check. L5 "12r = 12√5", "r = √5", chime. L6 pill "3 sides known, no right angle → Heron".
- **traps** (red cards, mini figure beside): L0 E, the purple circle with its diameter in red, "2√5 = diameter". L1 same card adds "8 · 3√5 = 24√5 (no ½)", "24√5 ÷ 12 = 2√5". L2 B, the bottom pieces 2 and 6, 6 in red, "½ · 8 · 6 = 24", "24 ÷ 12 = 2". L3 "½ · 8 · h = 4h = 12r", "h = 3r", "h² = 9r²". L4 A "r = √3 → h² = 27", D "r = √6 → h² = 54", green "real h² = 45". No story is claimed for A and D: they only fail the test.
- **variant / try2**: centers (0, 0) radius 3, (10, 0) radius 7, (1, 3√7) = (1, 7.937) radius 5. Touch points (3, 0), (3/8, 9√7/8) = (0.375, 2.976), (19/4, 7√7/4) = (4.75, 4.630). View x -4.4..17.4, y -7.4..13.3, about 38 px per unit. Labels 3, 5, 7 and dots only. Countdown 5 in try2.
- **variant-sol** (zoom x -1..11, y -1..9): L0 triangle, sides 8 (left), 10 (bottom), 12 (right), rows "3 + 5 = 8", "3 + 7 = 10", "5 + 7 = 12". L1 new circle, center (3, √7) = (3, 2.646), label r; "½ · (8 + 10 + 12) = 15", "Area = 15r". L2 "15 − 8 = 7", "15 − 10 = 5", "15 − 12 = 3". L3 "Area = √(15 · 7 · 5 · 3)". L4 "= √(15 · 15 · 7) = 15√7". L5 "15r = 15√7", "r = √7", chime. L6 dashed height from (1, 7.937) to (1, 0), pieces 1 and 9, "h² = 64 − 1 = 63", "h = 3√7", "½ · 10 · 3√7 = 15√7". Its foot (1, 0) is not the touch point (3, 0).
- **recap**: L0 main TRIANGLE figure, circles, center segments, dots on the sides. L1 purple circle through the dots, "r = Area ÷ (half the perimeter)". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A √3: h² would be 27, not 45 · B 2: right piece 6 used as the height (½·8·6 = 24, 24/12) · D √6: h² would be 54, not 45 · E 2√5: diameter, or no ½ in the area.

## Thumb
Chip "AMC 10 Practice", hook **"Connect the Dots!"** ("Dots!" red). Figure: the three circles, big (FULL view, slightly cropped), labels 3, 4, 5, three glowing dots and a "?". No center segments, no new circle.

Title / thumb pairs considered:
1. "Radii 3, 4, 5. How Big Is Circle Four? | AMC 10 Geometry" / "Connect the Dots!" (chosen)
2. "Three Tangent Circles, One Mystery Radius | AMC 10 Geometry" / "Connect the Dots!"
3. "A 3-4-5 Trap in Three Circles? | AMC 10 Geometry" / "Look Again"
4. "Can You Find the Fourth Circle? | AMC 10 Geometry" / "3, 4, 5, ?"
5. "3 Circles Touch. What Fits Through? | AMC 10 Geometry" / "Find the Radius"
Pair 1 beats pair 2: it leads with the numbers from the problem and fits a phone feed; "tangent circles" is in the description.

## As built
- Files: `Composition.tsx` (scene map, Thumb), `parts.tsx` (geometry, views, words.json helper `wf`, `Eq` rows), `scenes1.tsx` (intro to sol1-incircle), `scenes2.tsx` (sol1-area to recap). All reveals are keyed to `words.json` (`wf` throws if a phrase is missing).
- Scene order: intro, question, asked, try1, sol1-centers, sol1-incircle, sol1-area, sol1-height, sol1-finish, sol2 (Heron), traps, variant, try2, variant-sol, recap.
- Choices appear at frames 130-186 of `question` (visible before 240). Views: FULL s=48, TRI s=85 (left panel, maths in the right panel x >= 1060), try1 uses a smaller figure (s=28) beside the countdown, try2 a small variant figure.
- Piece colours: circle 3 green, circle 5 slate, circle 4 orange; schematic x = green, y = orange, z = slate. "Area = 12r" is pinned at the bottom of the right panel through sol1-height and sol1-finish.
- Algebra in sol1-height skips the expanded form: `49 - k^2 = 81 - (8 - k)^2`, then `49 - k^2 = 17 + 16k - k^2` with both `-k^2` struck, `16k = 32`, `k = 2`.
- After review: the intro has one line (6.4 s), choices are up by frame 233. Before each pause the circles are drawn off scale (`GRAD` 2.5, 5.3, 4.2 for 3, 5, 4; `GVRAD` 4.2, 6.3, 4.5 for 3, 7, 5) with a "not to scale" tag, asserted in verify.py; sol1-centers says "now drawn to scale". No "?" beside the dots in the intro.
