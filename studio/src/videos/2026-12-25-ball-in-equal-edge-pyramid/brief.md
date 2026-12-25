# Builder brief: 2026-12-25-ball-in-equal-edge-pyramid

Question id: `amc_practice_amc10_mixed_template:c4-074` (AMC 10, level 4)

> A pyramid has a square base and four triangular faces, and all eight of its edges have length 2. A ball inside the pyramid touches all five faces. What is the radius of the ball?

Choices: A √2/4, B (√6 − √2)/2, C √2/2, D √6/3, E 1. Answer **(√6 − √2)/2 ≈ 0.518, choice B** (index 1).
Core trick: cut the pyramid from the ball's center into 5 small pyramids of height r, so V = (1/3)·r·S.
Variant: square base side 6, height 4 → V = 48, S = 96, **r = 3/2**.
`verify.py` asserts every number below. Hook pattern: **real-world setup** (a pyramid gift box with a ball snug inside).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.
Not duplicates: `2026-12-15-five-balls-in-a-pyramid` (regular tetrahedron, r = h/4, corner balls), `2026-11-30-two-balls-in-corner` (corner tetrahedron, inside + outside ball), `2026-12-25-eight-faces-gap` (octahedron, distance between faces; related volume trick, so do not publish the two back to back).

Title: "Ball Inside a Pyramid: What's Its Radius? | AMC 10 Geometry" (59). **Thumb hook: "Half the Height?"**
Pairs considered (title hook → thumb hook):
1. Ball Inside a Pyramid: What's Its Radius? → Half the Height? (chosen)
2. A Ball Touches All 5 Faces: How Big? → Not a Quarter!
3. Eight Equal Edges, One Ball: Find r → Snug Fit?
4. One Ball, Five Hidden Pyramids → How Big Is It?
5. A Pyramid Gift Box With a Ball Inside → Will It Fit?
1 beat 2 because it carries the search words (ball inside pyramid, radius, geometry), while the thumb still names a real trap (choice C).

## Figures (stage above y ≈ 860 px; same scale in x and y; y up in the coordinates below)
- **3D view (main; orthographic, turned 25°, seen from 20° above).** Project a point (x, y, z), z up, with
  `X = x cos25° − y sin25°`, `Y = z cos20° + (x sin25° + y cos25°) sin20°`.
  Corners: A(−0.484, −0.455) front, B(1.329, −0.165) right, C(0.484, 0.455) back, D(−1.329, 0.165) left, top V(0, 1.329).
  Center of the ball (0, 0.486); the ball is a true circle of radius 0.518 there, shaded, and lies inside the outline.
  Draw A–B, D–A, V–A, V–B, V–D solid; the hidden edges B–C, C–D, V–C dashed. Suggested 260 px per unit, origin at (560, 700) px.
  Face fills very light and see-through so the ball stays visible. Don't print the corner letters: A–E are also choices.
- **Slice (Solution 2):** bottom corners (−1, 0), (1, 0), top (0, √2 = 1.414), circle center (0, 0.518), radius 0.518, bottom touching point
  M(0, 0), right touching point T(0.423, 0.816), left one mirrored. Bottom corner–T = 1, T–top = √3 − 1 = 0.732.
  T is NOT the middle of the slanted side. The slanted side is √3 (a face's height), never 2. Suggested 420 px per unit, origin (480, 800) px.
  In the 3D view the slice runs from the base-side midpoints (−0.906, −0.145) and (0.906, 0.145) to the top (0, 1.329).
- **Height triangle:** a right triangle with legs √2 (across the floor, center to corner) and √2 (up): draw it with two EQUAL legs, longest side 2.
- **Face triangle:** equilateral side 2; cut in half: 1, √3, longest side 2.
- **Variant:** slice (±3, 0), top (0, 4), center (0, 1.5), radius 1.5, T(1.2, 2.4). 3D view: same projection, corners (±3, ±3, 0), top (0, 0, 4).

Colours: r and the ball = green `#0cc281`; volume = purple `#7b61ff`; surface area = warm orange; traps red `#ef4343`; correct `#21c45d`.
r keeps its green in every equation. V and S as letters are NOT spoken: write "volume" and "surface" on screen.

## Global rules (never show X before Y)
- Every length label on the ball is `r` until sol1-solve L5. (√6 − √2)/2 appears before that only as an un-highlighted choice; no decimals 0.518 or 0.52 anywhere before it.
- Height √2 not before sol1-height L4; √3 not before sol1-numbers L2; surface 4 + 4√3 not before sol1-numbers L4.
- Until sol1-height L4 the pyramid's height is unlabelled. No ruler or grid on any figure.
- 1/3 formula not before sol1-split L4.
- Variant: nothing solved (no slanted 5, 48, 96 or 3/2) before variant-a, each on its own line.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). Line numbers count from 0.
- The captions with fractions and roots are overridden in `narration.json` `"captions"`; if a line is reworded for TTS, move its key too.

## Scenes
1. **intro** (1 line). From frame 0: the 3D pyramid as a gift box (thin ribbon along its edges, small bow at the top) with the ball inside. "How big?": a "?" pill beside the ball. No numbers.
2. **question** (6 lines). Full question card up from the first frame, text left, 3D view right (ribbon gone). L0: base flashes, then the 4 side faces.
   L1: all 8 edges trace one by one, label 2 on a base edge and a leaning edge. L2: touching spots glow, "radius = ?". L3: chips A √2/4, B (√6 − √2)/2.
   L4: chips C √2/2, D √6/3, E 1. L5: name line, calm.
3. **asked** (2 lines). L0: lift one side face out flat, three sides labelled 2, equal ticks. L1: pulse floor, then the 4 side faces; radius segment labelled `r`.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-split** (6 lines). L0: segments from the ball's center to the 5 corners, one by one. L1: the five small pyramids drift apart slightly, each its own tint, count 1–5 (one square-based, four triangle-based).
   L2: one side piece turned so its face lies flat; the ball's radius goes from its tip to the touching point (foot on the face's center line, 1 up from the base side out of √3 ≈ 1.732, so NOT at the triangle's center). L3: right-angle mark at the foot, `height = r`; then `r` on all five.
   L4: `\text{pyramid} = \dfrac13 \cdot \text{base area} \cdot \text{height}`. L5: pieces slide back together; five terms `\dfrac13 r \cdot \text{face}` gather into `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`. This is the strong motion beat.
6. **sol1-height** (5 lines). L0: two empty slots "volume = ?", "surface = ?"; dashed vertical from the top. L1: the 4 leaning edges with equal ticks; the vertical lands on the square's center.
   L2: top view of the square, side 2, diagonal `2\sqrt2`, half of it highlighted `\sqrt2`. L3: the height triangle: longest side 2, floor leg √2, right-angle mark, unknown h.
   L4: `h^2 = 2^2 - (\sqrt2)^2 = 4 - 2 = 2`, then `h = \sqrt2` on the figure.
7. **sol1-numbers** (5 lines). L0: `2 \cdot 2 = 4`; volume slot `\dfrac13 \cdot 4 \cdot \sqrt2`. L1: face triangle cut in half, 1 and 2. L2: `4 - 1 = 3`, height √3.
   L3: `\dfrac12 \cdot 2 \cdot \sqrt3 = \sqrt3`. L4: net: the square (4) with four triangles (√3 each) folding out; surface slot `4 + 4\sqrt3`.
8. **sol1-solve** (6 lines). L0: `\dfrac13 \cdot r \cdot (4 + 4\sqrt3) = \dfrac13 \cdot 4\sqrt2`. L1: first show `4 + 4\sqrt3 = 4(1 + \sqrt3)`, then strike 1/3 and 4 on BOTH sides, new row `r(1 + \sqrt3) = \sqrt2`.
   L2: `r = \dfrac{\sqrt2}{1 + \sqrt3}`, choices small at the side, no match. L3: times `\dfrac{\sqrt3 - 1}{\sqrt3 - 1}`.
   L4: bottom `(\sqrt3 + 1)(\sqrt3 - 1) = 3 - 1 = 2` (the middle terms −√3 and +√3 cancel, show them), top `\sqrt2 \cdot \sqrt3 - \sqrt2 = \sqrt6 - \sqrt2`. L5: `r = \dfrac{\sqrt6 - \sqrt2}{2}`, choice B green, chime at the END of the line.
9. **sol2-slice** (5 lines). L0: a plane cuts the 3D view through the top and the two base-side midpoints. L1: center line of each side face drawn, touching dots on them.
   L2: cross-fade to the slice, circle with 3 touching dots. L3: slanted side √3 next to the lifted-out face triangle (height √3 highlighted, edge 2 crossed out as the wrong one). L4: right half shaded; bottom 1, height √2, slanted side √3.
10. **sol2-solve** (8 lines). L0: dashed line from the bottom right corner to the circle's center; the floor piece (length 1) folds over it onto the slanted piece; label 1 on both. L1: `\sqrt3 - 1` on T–top.
    L2: small triangle top–T–center (right angle at T) and the big one top–M–corner (right angle at M), same arc at the top angle. L3: pull the small one out, turned and flipped to match the big one;
    highlight r / 1 (across) and √3 − 1 / √2 (beside): `\dfrac{r}{\sqrt3 - 1} = \dfrac{1}{\sqrt2}`. L4: `r = \dfrac{\sqrt3 - 1}{\sqrt2} \cdot \dfrac{\sqrt2}{\sqrt2}`.
    L5: `\dfrac{\sqrt6 - \sqrt2}{2}`, B badge, chime at the end. L6: chip "Slice through the touching points → Solution 2". L7: chip "Ball touches every face → Solution 1" with a small cube and a tetrahedron, each with its ball.
11. **traps** (6 lines), one red card per wrong choice, each with the slice drawn at the wrong radius, ball resting on the floor:
    - A (L0–1): L0 `\dfrac14 \cdot \sqrt2 = \dfrac{\sqrt2}{4}` beside a regular tetrahedron, tag "4 equal faces". L1: our net: areas 4, √3, √3, √3, √3; the small ball (radius 0.354) on the floor with a visible gap to both sides.
    - C (L2–3): L2 `\dfrac12 \cdot \sqrt2 = \dfrac{\sqrt2}{2}`, circle radius 0.707 centered (0, 0.707), its top exactly at the pyramid's top. L3: the parts outside the slanted sides turn red.
    - D (L4): `\dfrac13 \cdot r \cdot 4\sqrt3 = \dfrac13 \cdot 4\sqrt2`, so `r = \dfrac{\sqrt2}{\sqrt3} = \dfrac{\sqrt6}{3}`; the net with its square missing, then the square drops back in.
    - E (L5): `2 \div 2 = 1`, circle radius 1: height bracket 2 next to the pyramid's √2; its top sticks out above.
12. **variant-q** (1 line): new 3D view, base side 6, height 4 on a dashed vertical to the square's center.
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible, "radius = ?".
14. **variant-a** (4 lines). L0: slice, 3 and 4, `3^2 + 4^2 = 5^2`, slanted 5. L1: `\dfrac13 \cdot 36 \cdot 4 = 48`, with `6 \cdot 6 = 36`. L2: `\dfrac12 \cdot 6 \cdot 5 = 15`, `4 \cdot 15 + 36 = 96`.
    L3: `\dfrac13 \cdot r \cdot 96 = 32r = 48`, `r = \dfrac{48}{32} = \dfrac32`, chime at end of line.
15. **recap** (3 lines). L0: the 3D view, segments from the center to the 5 corners. L1: `\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`. L2: SignOff. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Half the Height?"** on two lines at 96 px, "Half" in red. Figure: the 3D view, big, green ball inside, a height bracket beside the
pyramid with a "?" at its middle, label 2 on one edge. No answer, no √ values, no choices, no captions.
