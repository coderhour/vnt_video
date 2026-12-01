# Builder brief: 2026-12-01-largest-square-in-cube

Question `amc_practice_amc10_mixed_template:c2-029`: side of the largest square inside a unit cube (may tilt).
Answer **B = 3√2/4** (≈ 1.06). `verify.py` asserts everything below. 60 narration lines. Hook: trap-first (the face, 1).
Sign-off: "Keep exploring, and see you next time!" → `<SignOff text="Keep exploring!" />`.

## The figure (use everywhere)
Unit cube, maths coords: x = left→right, y = front→back (depth), z = up. Oblique projection, 300 px per unit:
`X = ox + 300x + 130y`, `Y = oy − 300z − 75y` (ox = 260, oy = 760 for a left-half figure; scale/shift freely, keep the formula).
- Vertices: (0,0,0)→(260,760), (1,0,0)→(560,760), (1,1,0)→(690,685), (0,1,0)→(390,685),
  (0,0,1)→(260,460), (1,0,1)→(560,460), (1,1,1)→(690,385), (0,1,1)→(390,385).
- Hidden vertex = back-left-bottom (0,1,0): its 3 edges are dashed.
- The square (a = 1/4): P1 (¼,0,0)→(335,760) on the bottom front edge; P2 (0,¼,1)→(292.5,441.25) on the top left edge;
  P3 (¾,1,1)→(615,385) on the top back edge; P4 (1,¾,0)→(657.5,703.75) on the bottom right edge. Centre (½,½,½)→(475,572.5).
  Fill it primary #0cc281 at ~0.25 opacity with a solid outline; label corners 1–4 (≥ 48 px, outside the cube).
  Projected it looks nearly square (side ≈ 321 px and 327 px). It IS a square, so this does not mislead. Don't add a right-angle mark until sol1-answer line 3.
- General a: P1 (a,0,0), P2 (0,a,1), P3 (1−a,1,1), P4 (1,1−a,0). P3 and P4 are the point mirrors of P1 and P2 through the centre.

## Scenes
- **intro** (figure from frame 0): the cube with its FRONT face (y = 0) tinted red #ef4343 with a "1?" chip on line 0.
  Line 1: the tilted square (a = ¼) sweeps in, green, bigger-looking. No numbers for it.
- **question**: question card + choices A 1, B 3√2/4, C 9/8, D √6/2, E √2 (`\dfrac`). Cube stays visible. Line 4 = shared name line.
- **asked**: line 0 tilt the square a little around the centre (stay inside). Line 1: four corner dots pulse; caption "fits ⇔ 4 corners inside".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-setup**: line 1: dot P1 on the bottom front edge with a brace "a" from (0,0,0). Line 2: P2 on the top left edge, brace "a" from (0,0,1).
  Line 3: dashed lines P1→centre→P3 and P2→centre→P4 (mirror). Line 4: animate a from 0 → ½ → ¼ (the shape is a valid rectangle for every a:
  a = 0 is the 1 × √2 diagonal rectangle, a = ½ is √6/2 × √2/2). NO length readouts during the slide (no answer leak). End at a = ¼ but keep the label "a" (value not yet said).
- **sol1-sides** (right panel, one row per line): highlight side P1P2 in purple #7b61ff with a step path: arrow "a left" (−x), "a back" (+y), "1 up" (+z).
  Row: `P_1P_2^2 = a^2 + a^2 + 1^2`. Line 2–3: side P2P3 on the top face highlighted, steps "1 − a across" (+x) and "1 − a back" (+y);
  row `P_2P_3^2 = 2(1-a)^2`. Line 4: `2a^2 + 1 = 2(1-a)^2`. Line 5: `2a^2+1 = 2 - 4a + 2a^2`. Line 6: strike BOTH `2a^2` with `\cancel`, row `1 = 2 - 4a`, then `a = \tfrac14` → use `\dfrac14`.
- **sol1-answer**: line 0: `P_1P_2^2 = 2\cdot\dfrac1{16} + 1 = \dfrac98`. Line 1: draw diagonal P1P3 (dashed), steps ½ across, 1 back, 1 up; row `P_1P_3^2 = \dfrac14 + 1 + 1`.
  Line 2: `= \dfrac94 = \dfrac98 + \dfrac98` ✓. Line 3: right-angle mark at P2; "opposite sides match" ticks. Line 4: `s = \sqrt{\dfrac98} = \dfrac{3}{2\sqrt2}`.
  Line 5: `\dfrac{3}{2\sqrt2}\cdot\dfrac{\sqrt2}{\sqrt2} = \dfrac{3\sqrt2}{4}` → Answer badge B + chime at END of line. Line 6: chip `≈ 1.06 > 1` with the face outline ghosted for comparison.
- **sol2-reach**: three reach bars beside the cube (x: left-right, y: front-back, z: up-down), each a track of length 1.
  Line 2: one side's projection + the other side's projection stacking on a bar. Line 3: face square → bars fill 1, 1, 0 (z bar empty, red "wasted").
  Line 4: rotate one side to lie flat along the floor diagonal direction (1,1,0).
- **sol2-solve**: flat side vector (t, t, 0) labelled "t root2"; climbing side (−d, d, h): arrows "d left", "d back", "h up". Rows:
  `\text{left-right: } t + d \le 1`, `\text{front-back: } t + d \le 1`, `\text{up-down: } h \le 1` (line 2); line 3 set all = 1: `h = 1,\ d = 1 - t`, bars fill to 1;
  line 4: `d^2 + d^2 + 1 = 2t^2`; line 5: `2(1-t)^2 + 1 = 2t^2 \Rightarrow 3 - 4t = 0`; line 6: `t = \dfrac34,\ s = \dfrac34\sqrt2 = \dfrac{3\sqrt2}{4}`;
  line 7: `d = \dfrac14 = a` with the Solution 1 square flashing on the same cube (it's the same square: side vectors (¾,¾,0) and (−¼,¼,1)).
  Line 8: chip "computer search: nothing bigger · proved". Line 9: "when to pick it" card.
- **traps** (one red card per choice, sums shown):
  A: `1 < \dfrac{3\sqrt2}{4} \approx 1.06`, face square vs tilted square side by side.
  E: square side √2 → diagonal `\sqrt2\cdot\sqrt2 = 2 > \sqrt3 \approx 1.73` (draw the space diagonal (0,0,0)→(1,1,1)).
  D: `\dfrac{\sqrt6}{2}\cdot\sqrt2 = \sqrt3` = long diagonal; draw two long diagonals (0,0,0)→(1,1,1) and (1,0,0)→(0,1,1) crossing at the centre with an angle mark "≈ 70.5°" vs needed "90°" (verify: arccos(1/3) = 70.53°).
  C: `\left(\dfrac{3\sqrt2}{4}\right)^2 = \dfrac98`, "forgot the √"; `\dfrac98 = 1.125 > 1.06`.
  Order on a number line if space: 1 < 1.06 < 1.125 < 1.22 < 1.41.
- **variant**: cube with edge 4 (same figure, labels 4). **try2**: pause, `<Countdown seconds={5}>`.
- **variant-sol**: rows `a^2 + a^2 + 16`, `2(4-a)^2`; `2a^2 + 16 = 32 - 16a + 2a^2 \Rightarrow 16 = 32 - 16a \Rightarrow a = 1`;
  `s^2 = 1 + 1 + 16 = 18,\ s = 3\sqrt2` (chime at end of line 2); line 3: `\dfrac34 \cdot 4 \cdot \sqrt2 = 3\sqrt2`.
- **recap**: key idea card "Tilted shape in a box: check its reach in every direction, and balance all three." Line 1: `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />`.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): **"Think It's 1?"** with "1" in red. Figure: the big cube (same projection) with the front face tinted red and a "?" , plus the tilted green square
(a = ¼) inside, outline thick. No side length, no answer, no choices.

## meta
Title: "Largest Square in a Cube? Not the Face! | AMC 10 Geometry" (57 chars). Thumb hook "Think It's 1?" shares no word with it.
Runner-up: "Can a Square Beat the Cube's Face? | AMC 10 3D Geometry" / "Tilt It!"; lost because "largest square in a cube" is the exact search phrase.
