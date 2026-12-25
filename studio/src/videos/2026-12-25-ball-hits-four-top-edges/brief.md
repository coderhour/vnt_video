# Builder brief: 2026-12-25-ball-hits-four-top-edges

Question id: `amc_practice_amc10_mixed_template:c4-145` (AMC 10, level 4)

Prompt: A cube has edge length \(4\). A ball passes through the four corners of the bottom face of the cube and touches each of the four edges of the top face. What is the radius of the ball?

Choices: A 5/2, B 2√2, C 3, D √41/2, E 2√3. Answer **√41/2 ≈ 3.20, choice D** (index 3); the ball's center is at height h = 3/2.
Core trick: center on the axis at height h; r² to a bottom corner (8 + h²) = r² to the middle of a top edge (4 + (4 − h)²).
Solution 2: the side face cuts the ball in a circle of radius 5/2 (choice A!), then 2 deeper: 2² + (5/2)² = 41/4.
Variant: 6 × 6 × 9 box → h = 4, **r = √34**.
`verify.py` asserts every number below and prints the 3D coordinates. Hook pattern: **trap-first** (choice C, as assigned).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.
App-first (`"mp4": "pending"`): build Composition + Thumb, do NOT render video.mp4. The bank question has no figure.
Not duplicates: `2026-12-01-sphere-touches-cube-top` (ball through 3 floor points, touches the top FACE), `2026-12-25-ball-touches-eight-edges` (pyramid). Don't publish back to back with the first.

Title: "Ball Through a Cube's Corners: Radius? | AMC 10 Geometry" (56). **Thumb hook: "Just a Touch?"**
Pairs considered (title hook → thumb hook):
1. Ball Through a Cube's Corners: Radius? → Just a Touch? (chosen)
2. 4 Corners, 4 Edges, 1 Ball: How Big? → Find the Radius
3. A Ball Too Big for Its Cube: How Big? → It Bulges Out
4. Can One Ball Hit 4 Corners and 4 Edges? → What Size?
5. The Ball That Grazes a Cube's Edges → Corner to Edge
1 beat 2 because it carries the search words (ball, cube, radius), and the thumb points at the word that matters (touches) without solving anything.

## Figures (stage above y ≈ 860 px; same scale in x and y; y up in the coordinates below; mirror y for the screen)
- **3D view (main; orthographic, turned 25°, seen from 20° above).** Cube centered on the z axis: x, y from −2 to 2, z from 0 to 4.
  `X = x cos25° − y sin25°`, `Y = z cos20° + (x sin25° + y cos25°) sin20°`.
  - Bottom corners: front (−0.97, −0.91), right (2.66, −0.33), back (0.97, 0.91), left (−2.66, 0.33).
  - Top corners: front (−0.97, 2.85), right (2.66, 3.43), back (0.97, 4.67), left (−2.66, 4.09).
  - Ball: a true circle, center (0, 1.41), radius 3.20. Floor middle (0, 0). It must bulge out past the cube on every side.
  - Middles of the top edges: front–right (0.85, 3.14), right–back (1.81, 4.05), back–left (−0.85, 4.38), left–front (−1.81, 3.47).
  - Ball see-through (light green fill, thin outline). Cube edges outside the ball: solid. Edges inside or behind the ball: thin and faint. The four bottom edges are entirely
    inside the ball; each vertical edge is inside from z = 0 to 3 and outside from 3 to 4; the top edges are outside except the one touching point each. The front and right bottom
    corners and three touching points are on the near side; the back and left corners and the back–left touching point are seen through the ball.
  - Suggested 105 px per unit, origin at (520, 640) px. Never print corner letters: A–E are the choices.
- **Diagonal slice (Solution 1, first way):** through two opposite vertical edges. Rectangle x ±2√2 = ±2.83, y 0 to 4; circle center P(0, 1.5), radius 3.20, through (±2.83, 0). The top corners (±2.83, 4) are OUTSIDE the circle.
- **Middle slice (Solution 1, second way; traps):** through the middles of two opposite top edges. Square x ±2, y 0 to 4; circle center P(0, 1.5), radius 3.20, through (±2, 4). The bottom ends (±2, 0) are INSIDE the circle. These are two different slices: always show a small 3D key with the slice shaded.
- **Side face (Solution 2):** square x ±2, y 0 to 4; circle center Q(0, 1.5), radius 2.5, through (±2, 0), touching the top edge at (0, 4). It bulges past the left, right and bottom sides.
- **Depth triangle (Solution 2):** right angle at Q; Q–P = 2 (into the cube), Q–top edge middle = 5/2, longest side r = 3.20.
- **Variant (6 × 6 × 9 box):** same projection. Bottom: front (−1.45, −1.36), right (3.99, −0.50), back (1.45, 1.36), left (−3.99, 0.50); top: front (−1.45, 7.09), right (3.99, 7.96), back (1.45, 9.82), left (−3.99, 8.95);
  ball center (0, 3.76), radius √34 = 5.83; edge middles (1.27, 7.53), (2.72, 8.89), (−1.27, 9.39), (−2.72, 8.02). Suggested 62 px per unit.

Colours: ball and r = green `#0cc281`; h = purple `#7b61ff`; face circle and x = blue; traps red `#ef4343`; correct `#21c45d`. Each letter keeps its colour in every equation.

## Global rules (never show X before Y)
- Every label on the ball's radius is `r` until sol1-solve L5; √41/2 appears before that only as an un-highlighted choice. No decimals (3.2, 1.5, 2.5) on screen.
- h is just `h` until sol1-solve L3. No ruler, grid or tick marks on any figure.
- Touching points: before sol1-top L2 let the four top edges glow as whole edges; no dots at their middles, no equal ticks.
- The center's position (vertical axis) not before sol1-center L1. 41/4 not before sol1-solve L4.
- Solution 2: x = 5/2 not before sol2-face L6; don't print h or 3/2 anywhere in it.
- Variant: no h, 18, 34 before their lines in variant-a.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Line numbers count from 0.
- Fraction and root captions are overridden in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Scenes
1. **intro** (1 line). From frame 0: the 3D cube with the choice-C ball (radius 3, center (0, 0.94) in the view), label `3?`. It just reaches the top face at its middle. On "never touches": the four top edges flash red, with a visible gap to the ball. No heights.
2. **question** (6 lines). Full question card from the first frame, text left, 3D view right (now the true ball). L0: cube draws, label 4 on one edge. L1: ball fades in, the 4 bottom corners pop as dots.
   L2: the 4 top edges glow one after another, `radius = ?`. L3: chips A `\dfrac52`, B `2\sqrt2`, C `3`. L4: chips D `\dfrac{\sqrt{41}}2`, E `2\sqrt3`. L5: name line, calm.
3. **asked** (3 lines). L0: the parts of the ball outside the cube tint for a moment. L1: two small side pictures: a line grazing a circle at one point (green check, "touches") and a line cutting through with two crossing points (red, "cuts through"). L2: `r = ?` pill (no center drawn yet).
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-center** (3 lines). L0: four equal dashed segments from a point to the 4 bottom corners, equal ticks. L1: vertical dashed axis rises from the floor's middle; that point slides on it. L2: it stops; purple segment floor middle → center, label `h`.
6. **sol1-bottom** (4 lines). L0: header "One radius, two ways"; r segment center → a bottom corner, slot 1. L1: top view of the floor: from the middle, 2 across and 2 back, a right angle between them. L2: `2^2 + 2^2 = 8`, floor segment labelled `\text{distance}^2 = 8`.
   L3: diagonal slice: right triangle with floor leg² 8, leg h, longest side r; slot 1: `r^2 = 8 + h^2`.
7. **sol1-top** (5 lines). L0: one top edge glows; a segment from the center slides along it with a "?". L1: the ball meets the edge at one point; the segment is shortest there. L2: two equal segments to the edge's ends (equal ticks), the middle dot pops, right-angle mark at the edge.
   L3: middle slice: 2 across; up the side: h from the floor, `4 - h` above it, total 4. L4: slot 2: `r^2 = 2^2 + (4-h)^2`.
8. **sol1-solve** (6 lines), rows on the right, slice small on the left. L0: `8 + h^2 = 4 + (4-h)^2`. L1: `(4-h)^2 = 16 - 8h + h^2`, then the full row `8 + h^2 = 4 + 16 - 8h + h^2`. L2: strike h² on BOTH sides, `8 = 20 - 8h`.
   L3: `8h = 12`, then `h = \dfrac{12}8 = \dfrac32`, label on the figure. L4: `r^2 = 8 + \dfrac94 = \dfrac{41}4`, with `\left(\dfrac32\right)^2 = \dfrac94` and `8 = \dfrac{32}4` beside it.
   L5: `r = \dfrac{\sqrt{41}}{\sqrt4} = \dfrac{\sqrt{41}}2`, choice D green, chime at the END of the line.
9. **sol2-face** (7 lines). L0: the 3D cube, front face shaded, the view swings to face it. L1: the ball fades, its cut on that face stays as a blue circle (strong motion beat). L2: dots at the two bottom corners, then at the middle of the top edge.
   L3: center Q, blue segment straight down from the top edge's middle to Q, label x. L4: Q to floor `4 - x`, floor to corner 2. L5: segment Q–corner labelled x too, triangle shaded, `x^2 = 2^2 + (4-x)^2`.
   L6: `x^2 = 4 + 16 - 8x + x^2` with x² struck on both sides, `8x = 20`, `x = \dfrac{20}8 = \dfrac52`.
10. **sol2-depth** (5 lines). L0: circle's x = 5/2 with "circle ≠ ball" tag; the ball fades back in. L1: 3D view: from Q into the cube to P, label 2, small top view showing the center 2 from the face (half of 4). L2: the depth triangle: 2, `\dfrac52`, r, right angle at Q.
    L3: `r^2 = 4 + \dfrac{25}4 = \dfrac{16}4 + \dfrac{25}4 = \dfrac{41}4`, `r = \dfrac{\sqrt{41}}2`, badge D, chime at the end. L4: chip "Flat face → circle → one step deeper".
11. **traps** (5 lines), one red card per wrong choice:
    - C (L0): middle slice, circle center (0, 1), radius 3, top exactly at (0, 4). Side sum: `r^2 = 8 + (4-r)^2 \Rightarrow r = 3`. Red gaps to (±2, 4) (distance √13, more than 3; no need to print it).
    - A (L1): the side face with its circle, `x = \dfrac52`, then an arrow "2 deeper" to the ball's center.
    - B (L2): middle slice, circle center (0, 0), radius 2√2: `2^2 + 2^2 = 8`, `\sqrt8 = 2\sqrt2`. Its top is at 2.83, below the top edges at height 4.
    - E (L3–4): L3: 3D ball radius 3.46 centered in the cube's middle, all 8 corners dotted, `\sqrt{2^2+2^2+2^2} = \sqrt{12} = 2\sqrt3`. L4: zoom on one top edge: both ends on the ball, the stretch between them inside it, tag "cuts through".
12. **variant-q** (2 lines). L0: the box, labels 6, 6, 9. L1: ball fades in, corner dots, top edges glow (no middle dots).
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible, `radius = ?`.
14. **variant-a** (5 lines). L0: h on the axis, 3 and 3 on the floor, `3^2 + 3^2 = 9 + 9 = 18`, `r^2 = 18 + h^2`. L1: edge middle: 3 across, `9 - h` up, `r^2 = 3^2 + (9-h)^2`. L2: `18 + h^2 = 9 + (9-h)^2`.
    L3: `18 + h^2 = 9 + 81 - 18h + h^2`, h² struck on both sides, `18 = 90 - 18h`, `18h = 72`, `h = 4`. L4: `r^2 = 18 + 4^2 = 18 + 16 = 34`, `r = \sqrt{34}`, chime at end of line.
15. **recap** (3 lines). L0: 3D cube, touching point pulses with the segment to the center. L1: both radius segments, `r^2 = 8 + h^2` and `r^2 = 4 + (4-h)^2` joined by "=". L2: SignOff. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Just a Touch?"** on two lines at 96 px, "Touch?" in red. Figure: the 3D view, big, green see-through ball bulging out of the cube, the four bottom corners dotted, the four top edges in orange, label 4 on one edge.
No dots at the edge middles, no center, no axis, no r value, no choices, no captions.
