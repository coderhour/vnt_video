# Builder brief: 2026-12-25-ball-touches-eight-edges

Question id: `amc_practice_amc10_geometry_template:c5-060` (AMC 10, level 4)

> A pyramid has a square base, and all eight of its edges have length \(6\). A ball touches all eight edges. What is the radius of the ball?

Choices: A √6, B 3, C 2√3, D 3√2, E 3√3. Answer **3, choice B** (index 1).
Core trick: the middle of the base (O) is equally far from all eight edges; glue on a second copy (regular octahedron = three matching 6 × 6 squares with center O), so r = half a side.
Variant: triangle pyramid, six edges of 4√2, ball touches all six edges → complete it to a cube of side 4, **r = 2**.
`verify.py` asserts every number (including that the ball is unique) and prints the 3D view points. Hook pattern: **trap-first** (as assigned; the trap is choice A, a ball for the faces).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`. Line numbers count from 0 within a scene.
Not duplicates: `2026-12-25-ball-in-equal-edge-pyramid` (same solid, but the ball touches the FACES; volume split), `2026-12-25-eight-faces-gap` and `2026-12-15-octahedron-level-slice` (octahedron, other questions). Don't publish next to them.

## Packaging
Title: "Ball Touches 8 Pyramid Edges: How Big? | AMC 10 Geometry" (56). **Thumb hook: "Where's the Center?"**
Pairs considered (title hook → thumb hook):
1. Ball Touches 8 Pyramid Edges: How Big? → Where's the Center? (chosen)
2. 8 Sticks, 1 Ball: Can You Find the Radius? → How Snug?
3. Can One Ball Touch All 8 Edges? → Find Its Size
4. √6 or 3? A Ball Caught in a Pyramid → Faces or Edges?
5. A Ball Bulges Out of a Pyramid: Radius? → How Far Out?
1 beats 2 because it carries the search words (ball, pyramid, edges), and the thumb asks the question that really unlocks the problem without answering it.
Searches: "ball touches all edges of pyramid", "sphere tangent to edges square pyramid radius", "AMC 10 3D geometry".

## Figures (stage above y ≈ 860 px; same scale in x and y; y up in the coordinates below)
- **3D view (main)** (orthographic, turned 25°, seen from 20° above; origin = O): X = x cos25° − y sin25°, Y = z cos20° + (x sin25° + y cos25°) sin20°.
  Base corners: front (−1.451, −1.364), right (3.987, −0.496), back (1.451, 1.364), left (−3.987, 0.496). Top (0, 3.987).
  Solid: front–right, front–left, and top to front, right, left. Dashed: right–back, back–left, top–back. About 95 px per unit.
  Ball: a true circle of radius 3 centered at (0, 0), shaded, see-through. It really does stick out past the faces and below the base; keep that. Draw the edges as thick sticks over the ball.
  Touch points (stick middles): front–right (1.268, −0.930), right–back (2.719, 0.434), back–left (−1.268, 0.930), left–front (−2.719, −0.434), top–front (−0.726, 1.312), top–right (1.993, 1.745), top–back (0.726, 2.675), top–left (−1.993, 2.242).
- **Octahedron**: the same points plus bottom (0, −3.987); bottom to front, right, left solid, bottom–back dashed. About 85 px per unit.
  Its three squares: base (front, right, back, left); upright 1 (top, front, bottom, back; looks thin from here); upright 2 (top, left, bottom, right). When a square is discussed, also show it flat as a true 6 × 6 square.
- **Corner slice** (true shape, through the top and two opposite base corners): (−3√2, 0), (3√2, 0), top (0, 3√2), O = (0, 0). Slanted sides are real sticks, length 6. Right half: legs 3√2 and 3√2, longest side 6.
- **Stick triangle** (true shape): O at the tip, sides 3√2, 3√2, base 6, height 3 to the middle of the base.
- **Side slice** (true shape, through the top and the middles of two opposite base sides; traps only): (−3, 0), (3, 0), top (0, 3√2). Slanted sides are face heights, 3√3, NOT sticks. The two base sticks are seen end-on as dots at (±3, 0). The √6 circle touches the slanted sides at (±2, √2).
- **Variant, standing**: use the "tetrahedron standing" points printed by `verify.py` (ball center at (0, 0), ball radius 2). About 110 px per unit.
- **Variant, in the cube** (cube side 4, same view, ball center (0, 0)); ijk = position along x, y, z:
  000 (−0.967, −2.788), 001 (−0.967, 0.970), 010 (−2.658, −1.549), 011 (−2.658, 2.210), 100 (2.658, −2.210), 101 (2.658, 1.549), 110 (0.967, −0.970), 111 (0.967, 2.788).
  Dashed cube edges: 100–110, 110–111, 010–110. Pyramid corners: 000, 110, 101, 011; its edge 011–110 is dashed. About 110 px per unit.

Colours: ball, r and O's distances to sticks = green `#0cc281`; sticks = purple `#7b61ff`; distances to corners (3√2) = warm orange; traps red `#ef4343`; correct `#21c45d`.

## Global rules (never show X before Y)
- Don't mark O, its middle line or the touch points before sol1-center / sol1-edges. In intro, question, asked and try1 the ball has a "?" and no center dot.
- Until sol1-edges L4 the ball gently grows and shrinks around its true size, or is hidden; no ruler or grid.
- No "3" as a distance before sol1-edges L3 (choice chips excepted, never highlighted). No B badge before sol1-edges L5.
- No octahedron, second copy or upright square before sol2-glue L0. √6 as a distance only in traps.
- Variant: no cube before variant-q L2 (then only a small plain cube icon, without the pyramid in it); no side 4 before variant-a L2, no radius 2 before variant-a L5.
- Don't print corner letters on figures (A–E are the choices); only O.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). If a line is reworded for TTS, move its `"captions"` key too.

## Scenes
1. **intro** (1 line). Frame 0: 3D view with the ball and a "?" pill. On "root six" a `\sqrt6` chip pops; on "wrong" it gets a red cross. A pill "one small word…" (don't show the word yet).
2. **question** (4 lines). Full question card left, 3D view right, both up from the first frame. L0: base flashes, then the eight sticks light one by one; label 6 on a base stick and a slanted stick, pill "8 edges, all 6". L1: ball pulses, "radius = ?". L2: chips A `\sqrt6`, B `3`, C `2\sqrt3`, D `3\sqrt2`, E `3\sqrt3` pop as spoken. L3: name line, calm.
3. **asked** (3 lines). L0: "edges" in the question gets a Mark sweep; sticks glow, then the faces flash and fade out. L1: only sticks and ball remain; the parts of the ball outside the pyramid shimmer. L2: pill "same distance to all 8 sticks = radius".
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question and choices visible.
5. **sol1-center** (7 lines). Ball hidden. L0: four base sticks glow. L1: dashed vertical line from the top down through the base; a dot slides along it with four equal segments to the MIDDLES of the base sticks (unlabelled). L2: the dot settles in the base, label O.
   L3: base shown flat: diagonal `6\sqrt2`, half `3\sqrt2`. L4: corner slice, right half shaded: right-angle mark at O, longest side 6, bottom leg `3\sqrt2`, height "?". L5: `6^2 = 36`, `(3\sqrt2)^2 = 9 \cdot 2 = 18`, `36 - 18 = 18`. L6: height `\sqrt{18} = 3\sqrt2`; back to 3D, five orange segments from O to the corners.
6. **sol1-edges** (6 lines). L0: in 3D shade the triangle O + one slanted stick; pull it out as the true-shape stick triangle labelled `3\sqrt2, 3\sqrt2, 6`. L1: the shading steps from stick to stick, counter 1 to 8. L2: the height from O drawn in the pulled-out triangle, labelled `h`; the matching heights appear in 3D.
   L3: flat base square, segment from O to the middle of a side, `6 \div 2 = 3`; `h = 3`. L4: ball grows around O and stops exactly at the sticks; eight touch dots pop, `r = 3`. Strong motion beat. L5: B badge green, chime at the END of the line.
7. **sol1-only** (4 lines). L0: from the top corner, the four stretches to the touch dots glow in one colour; small inset: two equal tangents from a point to a circle. L1: one face drawn flat (side 6) with one dot on each side; the two stretches at each corner share a label x, y or z; `x + y = 6`, `y + z = 6`, `x + z = 6`. Draw the dots slightly off the middles here.
   L2: dots slide to the middles, `x = y = z = 3`. L3: 3D view, eight middle dots, the ball drawn through them.
8. **sol2-glue** (5 lines). L0: the second copy rises from below and clicks on (strong visual). L1: faces tinted in turn, `4 + 4 = 8` faces; sticks counted, `4 + 4 + 4 = 12` edges; name tag "regular octahedron". L2: base square glows, then the two upright ones.
   L3: an upright one pulled out flat: four sides 6, its corner-to-corner diagonal `6\sqrt2` (the one lying in the base). L4: base square with its `6\sqrt2` diagonal beside it; each splits into two 6, 6, `6\sqrt2` triangles; they slide onto each other.
9. **sol2-squares** (4 lines). L0: three squares in three colours sharing O; each of the original eight sticks takes its square's colour (base 4, upright 2 + 2). L1: flat square, O to a side, `6 \div 2 = 3`. L2: ball back, `r = 3`, B badge, chime at the end. L3: chip "Half of something more regular → Solution 2", second copy fades out and in.
10. **traps** (5 lines). One red card per wrong choice.
    - A (L0): side slice; right triangle with legs 3 and `3\sqrt2`, longest side `3\sqrt3`; distance from O to the slanted side `\dfrac{3 \cdot 3\sqrt2}{3\sqrt3} = \sqrt6 \approx 2.45 < 3`. The circle touches the slanted sides and stops short of the dots at (±3, 0).
    - C (L1): one face flat; its middle to a corner, `2\sqrt3`; O shown apart, behind the face, to make the point that this is the wrong start.
    - D (L2–3): corner slice with circle radius `3\sqrt2` through the corners; on L3 the slanted sticks lie inside it and turn red.
    - E (L4): one face flat, height from corner to opposite stick: `\sqrt{6^2 - 3^2} = \sqrt{27} = 3\sqrt3`.
11. **variant-q** (3 lines). Standing pyramid; L0: base triangle flashes, six edges light, label `4\sqrt2`. L1: "?" ball, "radius = ?". L2: small cube icon, "Hint: cube".
12. **try2** pause, hold 5, `<Countdown seconds={5}>`, the variant's text, figure and hint visible.
13. **variant-a** (6 lines). L0: cube; the four corners pop. L1: six face diagonals draw one by one, counter to 6; the pyramid inside takes the colour of the standing one. L2: one cube face flat: `4^2 + 4^2 = 32 = (4\sqrt2)^2`, side 4. L3: ball radius 2 inside the cube, dots on the six face centers.
    L4: one face flat: center dot = middle of the diagonal; then all six in 3D. L5: `r = 4 \div 2 = 2` badge, chime at the end.
14. **recap** (3 lines). L0: pyramid with O. L1: two minis: pyramid → octahedron, triangle pyramid → cube, center dot in each. L2: SignOff. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Where's the Center?"** at 96 px, "Center?" in red. Figure: the 3D view, big, purple sticks over the green ball, one stick labelled 6, a "?" floating beside the ball. No center dot, no O, no touch points, no second copy, no answer, no choices, no captions.
