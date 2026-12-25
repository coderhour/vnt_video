# Build brief: 2026-12-24-slide-into-quarter-turn

AMC 8-style, question `amc_practice_amc8_geometry_template:c1-999` (difficulty 4). Answer **(4, 4)** (choice C, index 2). Variant answer **(5, 5): (2,1) goes to (9,2)**.
Nearest video: `2026-10-31-isosceles-angle-chase` (NEAR: unrelated problem, no scene to copy).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Text at least 48 px,
one equation per row, a number appears when it is said. Badge "AMC 8-style · Level 4". Main green `#0cc281`, second color purple `#7b61ff`,
traps `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "Triangle \(A'B'C'\) is the image of triangle \(ABC\) after a \(90^\circ\) counterclockwise turn about some point. What is that point?"
Choices: A \((3,3)\), B \((4,3)\), C \((4,4)\), D \((4,5)\), E \((5,4)\).

## Not on screen before its line
- A dot at (4,4), a tick on C: sol1-solve L6. p = 3, q = 2: sol1-solve L4. Variant center (5,5): variant-answer L4.
- Before the pause: no center, no segment from a corner to its image, no arc, no equal-distance line, no measured distance.

## Shared visual
Bank SVG, redrawn: grid 0 to 7 both ways, 28 units per step, x to the right, y up. ABC filled gray-green: A(1,2), B(3,2), C(1,3).
A′B′C′ purple outline: A′(6,1), B′(6,3), C′(5,1). It is a coordinate grid, so it must be TRUE to scale (the points are the question);
nothing else is drawn before the pause. Step 100 px, grid on the left (x 100 to 800), text and equations x 900 to 1840.

## Scenes
- intro: grid with both triangles, a "?" floating beside the grid, not on it. question: prompt card, L4-L5 choice row fills in. L3 A′B′C′ pulses.
- asked: L1 a pin icon in the text panel only, "center: stays still". L2 A and A′ glow with their coordinates.
- sol1-walk: work in a side sketch without grid numbers (a pin and an L-shaped path), so the center is not placed on the grid yet.
  L3 path from the pin: p left (green), q down (purple), ends at A. L4 the whole L turns 90 degrees counterclockwise about the pin. L5 it ends at A′: p down, q right.
- sol1-solve: L2 `p + q = 5` with a 5-step bracket under the grid from x = 1 to x = 6. L3 `p - q = 1` with a 1-step bracket from y = 2 to y = 1.
  L4 `p = 3, q = 2`. L5 path from A: 3 right, 2 up; the end is a "?". L6 the dot and `(4, 4)`, chip C green.
- sol1-check: L1 walk from (4,4) to B (1 left, 2 down). L2 it turns, 1 down and 2 right, lands on B′(6,3). Then the whole triangle swings 90 degrees counterclockwise about (4,4).
- sol2: L1 a circle arc about the center through B and B′. L2 segments center-B, center-B′ same tick mark. L3 segment BB′, middle (4.5, 2.5), right-angle mark.
  L4 step 3 right 1 up turns into 1 left 3 up; line `through (4.5, 2.5) and (4, 4)`. L5 segment AA′, middle (3.5, 1.5), step 5 right 1 down turns into 1 right 5 up.
  L6 half steps from both middles meet at (4,4). L7 compare chip "any size of turn".
- traps: below. variant: new grid 0 to 10, points (2,1) and (9,2) only. No center.
- variant-answer: L1 `p + q = 7`. L2 `q - p = 1`, `p = 3, q = 4`. L3 path 3 right, 4 up from (2,1), "?". L4 dot and `(5, 5)`.
- recap: L1 the triangle swings, three equal pairs of spokes. L2 the L-shaped walk turns. L3 SignOff "Spin a shape!".

## Traps
- (3,3) A: 1 above B, 3 left of B′: distances 1 and 3.
- (4,3) B: A plus C's walk (3 right, 1 up). (4,5) D: C plus A's walk (3 right, 2 up).
- (5,4) E: 3 above C′(5,1); C(1,3) is 4 left and 1 down, so it is farther than 3.

## Thumb
Hook "Find the Pin" (chip "AMC 8 Practice"). Figure: the two triangles on a plain grid with a curved arrow outside them and a big "?" in the corner. No dot near (4,4), no spokes.
