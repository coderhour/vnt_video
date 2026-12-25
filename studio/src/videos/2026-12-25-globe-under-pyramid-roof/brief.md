# Builder brief: 2026-12-25-globe-under-pyramid-roof

Question id: `amc_practice_amc10_mock_test_template:c2-128` (AMC 10, level 4)

> A solid is made of a box and a pyramid. The box has a \(6\times6\) square bottom and height \(2\). The pyramid has height \(4\), its base is the \(6\times6\) top face of the box, and its top point is directly above the center of that face. What is the radius of the largest ball that fits inside the solid?

Choices: A 3/2, B 2, C 9/4, D 18/7, E 3. Answer **9/4, choice C** (index 2).
Core trick: slice through the axis; the ball touches the floor and the slanted faces only, (3/5)(6 − r) = r, then check the walls.
Variant: box height 5 (top point at 9) → the roof equation gives 27/8 > 3, so the walls decide: **r = 3**.
`verify.py` asserts every number and prints the 3D view points. Hook pattern: **real-world setup** (a glass lantern with a pyramid roof).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`. Line numbers count from 0 within a scene.
Not duplicates: `2026-12-25-ball-in-equal-edge-pyramid` (pyramid only, volume split, ball touches all faces), `2026-12-15-spheres-stacked-in-cone`, `2026-12-22-ball-in-cut-cone`. Don't publish next to the first one.

## Packaging
Title: "Biggest Ball Under a Pyramid Roof? | AMC 10 Geometry" (52). **Thumb hook: "Think It's 3?"**
Pairs considered (title hook → thumb hook):
1. Biggest Ball Under a Pyramid Roof? → Think It's 3? (chosen)
2. A Ball in a Box With a Pyramid on Top → What Stops It?
3. How Big a Globe Fits This Lantern? → Walls or Roof?
4. The Ball That Never Touches the Walls → How Big?
5. Box Plus Pyramid: Find the Largest Ball → Not 3!
1 beats 2 because the hook is a full question on its own and the thumb names a real trap (choice E).
Searches: "largest sphere inside pyramid AMC 10", "box and pyramid ball radius", "AMC 10 3D geometry".

## Figures (stage above y ≈ 860 px; same scale in x and y; y up in the coordinates below)
- **3D view** (orthographic, turned 25°, seen from 20° above): X = x cos25° − y sin25°, Y = z cos20° + (x sin25° + y cos25°) sin20°.
  Bottom corners: front (−1.451, −1.364), right (3.987, −0.496), back (1.451, 1.364), left (−3.987, 0.496).
  Box top (z = 2): front (−1.451, 0.516), right (3.987, 1.383), back (1.451, 3.243), left (−3.987, 2.376). Top point (0, 5.638).
  Ball center (0, 2.114); the ball is a true circle of radius 2.25. About 100 px per unit.
  Solid: bottom left–front–right; verticals at left, front, right; box-top left–front–right; top point to left, front, right.
  Dashed: everything that meets a back corner. Faces very light, so the ball stays visible.
- **Slice (main figure, the "house")**: floor (−3, 0)–(3, 0); walls up to (±3, 2); top point V(0, 6). Middle line x = 0.
  Ball: center (0, r), r = 9/4. It touches the floor at (0, 0) and the roof at (±9/5, 18/5) = (±1.8, 3.6): on the real roof, above the walls. Gap to each wall 3/4.
  In the 3D view the slice's floor line runs from (−2.719, −0.434) to (2.719, 0.434); a point z higher is 0.940·z further up.
  About 110 px per unit, floor at y ≈ 800 px.
- **Small triangle**: V(0, 6), center (0, r), roof point T(1.8, 3.6); right angle at T. **Big triangle**: V(0, 6), (0, 2), (3, 2); right angle at (0, 2); sides 3, 4, 5.
  When both are pulled out side by side, turn and flip the small one so the shared top angle and the right angles match.
- **Stretched triangle (Solution 2)**: (−9/2, 0), (9/2, 0), V(0, 6); slanted sides 15/2. Same circle.
- **Variant**: walls up to (±3, 5), V(0, 9). Ball radius 3 centered (0, 3): touches the floor at (0, 0) and both walls at (±3, 3). About 75 px per unit.
  It has room to float (center height 3 to 4), so draw it resting on the floor, with a visible gap to the roof.

Colours: ball and r = green `#0cc281` (also in every equation); roof = purple `#7b61ff`; walls = warm orange; floor = dark `#333`; traps red `#ef4343`; correct `#21c45d`.

## Global rules (never show X before Y)
- The ball's radius is labelled only `r` (or "?") until sol1-solve L4. 9/4 before that appears only as an un-highlighted choice; no 2.25 anywhere before it, and no ruler or grid.
- Until sol1-solve L4 draw the ball smaller than its final size or still growing, never resting at the final size with a readable scale (intro and question: the ball gently grows and shrinks, always inside the solid).
- 5 (slanted side) not before sol1-grow L4. Labels 9/2, 9, 15/2 only on their own sol2-stretch lines.
- Variant: no 9 − r, 27/8 or radius 3 before the variant-a line that says it. In variant-q and try2 the ball is a dashed "?" circle that touches nothing.
- Don't print letters on the figures: A–E are the choices.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). If a line is reworded for TTS, move its `"captions"` key too.

## Scenes
1. **intro** (1 line). Frame 0: the 3D view as a glass lantern (dark metal edges, small ring on top), a glowing globe inside, "?" pill beside it. No numbers.
2. **question** (6 lines). Full question card left, 3D view right, both up from the first frame. L0: box flashes orange, then the pyramid purple. L1: labels 6, 6, 2.
   L2: dashed vertical from the top point to the center of the box's top face, label 4. L3: globe pulses, "radius = ?". L4: chips A 3/2, B 2, C 9/4, D 18/7, E 3 pop as spoken. L5: name line, calm.
3. **asked** (2 lines). L0: walls (2) glow, then the roof. L1: floor, walls, roof glow in turn with the words; a too-big circle pokes through and turns red, then shrinks back.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-slice** (5 lines). L0: a plane cuts the 3D view through the top point. L1: cross-fade to the flat house with a circle. L2: labels 6, 2, 4 as spoken (4 on the dashed middle line, from the wall tops up).
   L3: the center slides right at one height; its right-angle distance to the right roof line shrinks and flashes red. L4: it slides back; equal ticks left and right. Small note: "The slice the other way looks the same."
6. **sol1-grow** (6 lines). L0: circle rests on the floor and grows a little; segment from the floor to the center labelled `r`. L1: roof line and wall each flash with "?".
   L2: bracket `2 + 4 = 6` on the middle line, then center to top point `6 - r`. L3: segment from the center to the roof with a right-angle mark; small triangle shaded, longest side `6 - r`.
   L4: big triangle shaded: 3, 4, then `3^2 + 4^2 = 25 = 5^2`, 5. L5: same angle arc at the top in both, right-angle marks in both; pull them out side by side in matching positions.
7. **sol1-solve** (8 lines). L0: highlight 3 and 5 in the big triangle. L1: `\dfrac{\text{to the roof}}{6 - r} = \dfrac35`, then `\text{to the roof} = \dfrac35(6 - r)`.
   L2: circle grows until it just meets the roof (still labelled `r`), `r = \dfrac35(6 - r)`. L3: `5r = 3(6 - r)`, then `5r = 18 - 3r`. L4: `8r = 18`, `r = \dfrac{18}{8} = \dfrac94`.
   L5: circle nudges up, the parts past the roof turn red, it drops back. L6: distance 3 from middle to wall, `\dfrac94 < 3`, the gap to each wall glows. L7: C badge green, chime at the END of the line. Strong motion beat.
8. **sol2-stretch** (5 lines). L0: walls fade to a faint dash, roof lines extend down to the floor (strong visual). L1: a 3-across, 4-down step on the roof, then a small 2-down step outside the wall, `2 \cdot \dfrac34 = \dfrac32`.
   L2: `3 + \dfrac32 = \dfrac92` under the right half; a small 3D inset of the one big pyramid with the lantern inside. L3: base 9, height 6. L4: `(3, 4, 5) \times \dfrac32 = \left(\dfrac92, 6, \dfrac{15}2\right)`, label both slanted sides.
9. **sol2-solve** (7 lines). L0: circle with three touching dots; three segments from the center to the corners. L1: three triangles tinted, an `r` height in each; `\text{area} = \dfrac12 \cdot r \cdot \text{perimeter}`.
   L2: `\dfrac12 \cdot 9 \cdot 6 = 27`; `9 + \dfrac{15}2 + \dfrac{15}2 = 9 + 15 = 24`. L3: `12r = 27`, `r = \dfrac{27}{12} = \dfrac94`, chime at the end.
   L4: walls come back solid; the lantern shape sits inside the big triangle. L5: gap to the walls, `\dfrac94 < 3`, C badge. L6: chip "Only floor + roof stop the ball → Solution 2".
10. **traps** (6 lines). One red card per wrong choice, each with the house slice and the circle at that size:
    - A (L0): only the pyramid part, circle radius 3/2 resting on its base (center (0, 3.5)); `r = \dfrac35(4 - r)`, `r = \dfrac32`; then the box fades in below.
    - B (L1): circle radius 2 on the floor, center (0, 2); to the roof `\dfrac35 \cdot 4 = \dfrac{12}5 > 2`, gap shown.
    - D (L2–3): L2 `r = \dfrac34(6 - r)`, `7r = 18`, `r = \dfrac{18}7`. L3: the two similar triangles; `6 - r` matches 5; the 4 crossed out in red, `\dfrac34 \to \dfrac35`.
    - E (L4–5): circle radius 3, center (0, 3), touching both walls; `6 - 3 = 3` from center to the top point. L5: `\dfrac35 \cdot 3 = \dfrac95 < 3`, parts outside the roof turn red.
11. **variant-q** (1 line): house slice and 3D view side by side, 6 × 6 bottom, walls stretch from 2 to 5, roof 4.
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible, "radius = ?".
13. **variant-a** (6 lines). L0: `5 + 4 = 9`, `r = \dfrac35(9 - r)`. L1: `5r = 27 - 3r`, `8r = 27`, `r = \dfrac{27}8`. L2: that circle drawn on the floor sticks out through both walls (red slivers); `\dfrac{27}8 > \dfrac{24}8 = 3`.
    L3: circle shrinks to touch both walls; "r = 3?" pill. L4: `9 - 3 = 6`, `\dfrac35 \cdot 6 = \dfrac{18}5`. L5: `\dfrac{18}5 > 3`, roof gap glows, `r = 3` badge, chime at the end.
14. **recap** (3 lines). L0: the main house, middle line and center. L1: two mini houses: box height 2 (floor + roof glow), box height 5 (walls glow). L2: SignOff. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Think It's 3?"** at 96 px, "3?" in red. Figure: the 3D view, big, with a green ball inside carrying a "?"; labels 6 and 2 on the box, 4 on the roof height. No answer, no choices, no captions.
