# Builder brief: 2026-12-25-sphere-touches-nine-edges

Question id: `amc_practice_amc10_geometry_template:c2-072` (AMC 10, level 4)

> A prism has two triangular bases, and its side edges are perpendicular to the bases. A sphere touches all nine edges of the prism. One edge of a base has length \(6\). What is the volume of the prism?

Choices: A 18√3, B 27√3, C 54√3, D 81√3, E 108√3. Answer **54√3, choice C** (index 2).
Core trick: equal tangent lengths from each corner force every edge to be 2x, so all nine edges are 6.
Variant: the nine edge lengths add up to 36 → every edge 4, volume **16√3**.
`verify.py` asserts every number and prints the 3D view points. Hook pattern: **surprise** (one number is enough for the whole volume).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`. Line numbers count from 0 within a scene.
Not a duplicate of `2026-12-25-ball-touches-eight-edges` (pyramid, asks for the radius, found by symmetry). Don't publish next to it.

## Packaging
Title: "One Edge Is 6. What's the Prism's Volume? | AMC 10 Geometry" (59, bare-puzzle pattern). **Thumb hook: "Is That Enough?"**
Pairs considered (title hook → thumb hook):
1. One Edge Is 6. What's the Prism's Volume? → Is That Enough? (chosen)
2. A Sphere Touches All 9 Edges: Find the Volume → Only One Number?
3. Can You Find a Volume From One Length? → Just a 6?
4. Sphere in a Prism: How Big Is the Prism? → Nine Touches
5. One Number, Nine Edges: Can You Solve It? → Find the Volume
1 beats 2 because its thumb finishes the title's thought and the title gives the actual puzzle in 8 words.
Searches: "AMC 10 prism volume problem", "sphere touches all edges of prism", "AMC 10 geometry sphere".

## Figures (stage above y ≈ 860 px; same scale in x and y; y up below; sphere center = origin everywhere)
On screen the bottom corners are P, Q, R and the top ones P′, Q′, R′ (A–E are the choices). Center: a dot, no letter.
- **3D view** (orthographic, turned 20°, seen from 20° above; about 85 px per unit):
  P (−2.227, −3.727), Q (3.411, −3.025), R (−1.185, −1.706), P′ (−2.227, 1.911), Q′ (3.411, 2.613), R′ (−1.185, 3.932).
  Sphere: a true circle, radius 2√3 ≈ 3.464, center (0, 0).
  Touch points (middle of each edge): PQ (0.592, −3.376), PR (−1.706, −2.716), QR (1.113, −2.365), P′Q′ (0.592, 2.262), P′R′ (−1.706, 2.922), Q′R′ (1.113, 3.273), PP′ (−2.227, −0.908), QQ′ (3.411, −0.206), RR′ (−1.185, 1.113).
  In front of the ball, solid: PQ, P′Q′, P′R′, PP′, QQ′. Touching at the back: PR, QR, Q′R′, RR′: dashed and faint wherever the ball covers them (depth test in `verify.py` `view()`; the end parts outside the ball's outline stay solid).
  Ball translucent, faces almost invisible: the picture must read as nine sticks around a ball that bulges out between them.
- **View from above** (about 110 px per unit): P (−3, −√3), Q (3, −√3), R (0, 2√3). Big circle radius 2√3 through P, Q, R (the sphere's outline). Small circle radius √3, touching PQ at (0, −√3), QR at (3/2, √3/2), PR at (−3/2, √3/2).
- **Side view** (plane through RR′ and the middle M of PQ, M′ of P′Q′; about 110 px per unit): rectangle M (−√3, −3), R (2√3, −3), R′ (2√3, 3), M′ (−√3, 3). Circle radius 2√3 passes through M and M′ and touches RR′ at (2√3, 0).
  Right triangle for sol2-height: center (0, 0), (0, −3), M (−√3, −3); right angle at (0, −3); longest side √12, across √3, down 3.
- **Corner close-up (sol1-corner)**: 3D view zoomed on P; the stretches go from P to the touch points on PQ, PR, PP′. A right-angle mark in 3D does not look like 90° on screen, so also pull the triangle out flat beside it: P, touch point, center; legs `x` and `radius`, right angle at the touch point.
- **Variant**: the same 3D view, scaled down a little, with no edge label.

Colours: sphere = green `#0cc281`; stretches x = purple `#7b61ff`, y = orange, z = blue (same in every equation); edges dark `#333`; traps red `#ef4343`; correct `#21c45d`.

## Global rules (never show X before Y)
- Only ONE base edge (PQ) is labelled 6 until sol1-height L4. No equal-side ticks, no "equilateral", no other edge length before that. No height number before it either.
- Touch points are not called or marked "middle" before sol1-height L2. Before that, draw a dot only.
- 54√3 before sol1-volume L3 appears only as a plain choice chip. 9√3 not before sol1-volume L2.
- Don't show the radius √12 (= 2√3) before sol2-height L2.
- Variant: no 4 and no 16√3 before the variant-a line that says it.
- The top view shows an equilateral triangle because it has to be one; add no equal marks before sol2-above L5.
- Every spoken number is on screen at that moment (KaTeX, `\dfrac`, ≥ 48 px). If a line is reworded for TTS, move its `"captions"` key too.

## Scenes
1. **intro** (1 line). Frame 0: the 3D view, one bottom edge glowing with a big "6"; "Volume = ?" pill pops on "volume".
2. **question** (5 lines). Full question card left and 3D view right, up from the first frame. L0: both bases tint. L1: the three side edges glow, right-angle marks at the bottom. L2: nine touch dots pop, then 6 on PQ, then "Volume = ?".
   L3: chips A 18√3, B 27√3, C 54√3, D 81√3, E 108√3 pop as spoken. L4: name line, calm.
3. **asked** (3 lines). L0: edges pulse; then the parts of the ball outside the faces glow. L1: counter `3 + 3 + 3 = 9` as each group lights. L2: `V = \text{base area} \times \text{height}` with "?" under both parts; the 6 glows.
4. **try1** pause, hold 5, `<Countdown seconds={5}>`, question, figure and choices visible.
5. **sol1-corner** (5 lines). L0: zoom to P, its three edges and their dots light. L1: radius to the dot on PQ, right-angle mark. L2: segment P–center, triangle shaded and pulled out flat. L3: two more triangles, the shared long side and the three radii in matching colours.
   L4: `\text{stretch}^2 = \text{long side}^2 - \text{radius}^2`; the three stretches turn purple with one tick each.
6. **sol1-base** (5 lines). L0: labels x, y, z on the stretches at P, Q, R (bottom triangle flat, seen from above, with the touch dots; no circle needed). L1: `PQ = x + y`, `QR = y + z`, `RP = z + x`.
   L2: `(x + y) + (z + x) - (y + z)`. L3: y and z struck out (both copies of each), `= 2x`. L4: the bottom triangle slides up onto the top one in the 3D view; same x, y, z appear there.
7. **sol1-height** (5 lines). L0: a dot climbs PP′: x, touch point, x; label `PP' = 2x`. L1: `QQ' = 2y`, `RR' = 2z`. L2: the three side edges side by side as equal bars, `2x = 2y = 2z`, then `x = y = z`.
   L3: `x + y = x + x = 2x`; all nine edges flash one colour (strong visual). L4: 6 travels from PQ to all nine edges; `2x = 6`, `x = 3`.
8. **sol1-volume** (4 lines). L0: base flat, sides 6, height dashed, 3 and 3. L1: `6^2 - 3^2 = 27`, `\sqrt{27} = 3\sqrt3`. L2: `\dfrac12 \cdot 6 \cdot 3\sqrt3 = 9\sqrt3`.
   L3: the base sweeps up through height 6; `9\sqrt3 \cdot 6 = 54\sqrt3`, C badge green, chime at the END of the line. Strong motion beat.
9. **sol2-above** (7 lines). L0: the 3D view tilts into the view from above. L1: each side edge shrinks to a dot. L2: a radius from the center to each dot; the big circle glows.
   L3: small inset of a plane cutting the sphere at the floor; the small circle appears with its three touch dots. L4: one center dot, both circles; three small radii with right-angle marks.
   L5: six right triangles tinted in turn; long side = big radius, short side = small radius. L6: the six half-edges get one tick each; 6 on all three sides.
10. **sol2-height** (7 lines). L0: three triangles center–corner–corner tinted, `\dfrac13` in each. L1: full height `3\sqrt3` (from Solution 1), a third of it: `\dfrac13 \cdot 3\sqrt3 = \sqrt3` on the small radius (same base, a third of the area, so a third of the height).
    L2: right triangle 3, √3, long side: `(\sqrt3)^2 + 3^2 = 3 + 9 = 12`, `\sqrt{12}`. L3: turn to the side view; long side `\sqrt{12}` to M, across `\sqrt3`. L4: `12 - 3 = 9`, down 3. L5: mirror up, 3; bracket `3 + 3 = 6`.
    L6: `9\sqrt3 \cdot 6 = 54\sqrt3`, C badge, chime; chip "Need the sphere's size too? → Solution 2".
11. **traps** (4 lines). One red card per wrong choice:
    - A: `\dfrac13 \cdot 9\sqrt3 \cdot 6 = 18\sqrt3`; a pyramid beside the prism.
    - B: `9\sqrt3 \cdot 3 = 27\sqrt3`; a side edge with only its lower stretch lit.
    - D: `9\sqrt3 \cdot 9 = 81\sqrt3`; `3 + 3 + 3` against a side edge `3 + 3`.
    - E: `6 \cdot 3\sqrt3 = 18\sqrt3`, then `18\sqrt3 \cdot 6 = 108\sqrt3`; the missing `\dfrac12` in red.
12. **variant-q** (2 lines): variant card and 3D view; nine edges light, "sum of the 9 edges = 36", "Volume = ?".
13. **try2** pause, hold 5, `<Countdown seconds={5}>`, variant visible.
14. **variant-a** (5 lines). L0: nine matching edges. L1: `36 \div 9 = 4`. L2: `4^2 - 2^2 = 12`, `\sqrt{12} = 2\sqrt3`. L3: `\dfrac12 \cdot 4 \cdot 2\sqrt3 = 4\sqrt3`. L4: `4\sqrt3 \cdot 4 = 16\sqrt3`, badge, chime at the end.
15. **recap** (3 lines). L0: corner P with its three equal stretches. L1: an edge as two coloured stretches, then `2x = 2y = 2z`. L2: SignOff. The chapter must last ≥ 10 s: raise `hold` if the voice comes out short.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook **"Is That Enough?"** at 96 px, "Enough?" in red. Figure: the 3D view, big, green ball bulging between the nine sticks, one bottom edge (PQ) highlighted with "6". No touch-point splits, no x/y/z, no equal marks, no other number, no choices, no captions.
