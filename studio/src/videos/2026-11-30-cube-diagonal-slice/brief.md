# Builder brief: 2026-11-30-cube-diagonal-slice

Question `amc_practice_amc10_geometry_template:c5-075` (AMC 10, level 5). Answer **26√3 (choice C)**. Variant answer **11√3**.
`verify.py` checks everything (brute-force plane/cube intersection polygon area, a grid count of the shadow, every trap value,
"the middle slice k = 9 is the biggest", the variant). `narration.json` = 60 lines. Hook: trap-first (32√3 = choice E).
Choices on screen: A `20\sqrt3`, B `24\sqrt3`, C `26\sqrt3`, D `27\sqrt3`, E `32\sqrt3` (KaTeX, >= 48 px).
Key facts: A = (0,0,0), G = (6,6,6), P = (8/3, 8/3, 8/3); plane x + y + z = 8; slice = hexagon with vertices
(6,2,0), (2,6,0), (0,6,2), (0,2,6), (2,0,6), (6,0,2) (sides alternate 2√2 and 4√2: NOT regular, don't draw it regular).
Big triangle (8,0,0), (0,8,0), (0,0,8), side 8√2, area 32√3; three cut-off corners, side 2√2, area 2√3 each.
Colours: slice/hexagon primary green #0cc281 (tinted fill ~35%), big triangle secondary purple #7b61ff (outline + light tint),
cut-off corners red #ef4343, diagonal AG dashed amber, P a dark dot.

## Figures

**A. Oblique cube (intro, question, asked, sol1-triangle, sol1-corners, traps)**: the bank SVG's projection scaled ×2.73.
x = right, y = depth, z = up; screen px, y down: `S(x,y,z) = (180 + 60x + 33y, 800 − 15y − 60z)`.
A(180,800), (6,0,0)(540,800), (0,6,0)(378,710), (6,6,0)(738,710), (0,0,6)(180,440), (6,0,6)(540,440), (0,6,6)(378,350), G(738,350).
Hidden edges (dashed, as in the bank SVG): (0,0,0)-(0,6,0), (0,6,0)-(6,6,0), (0,6,0)-(0,6,6). Edge label "6" under A-(6,0,0).
Diagonal AG dashed from (180,800) to (738,350); P at (428,600), label "P"; labels A, G at 48 px.
Hexagon: (606,770) (498,710) (378,590) (246,410) (300,440) (540,680) [= the six vertices above in that order].
Extended edges / big triangle: X8 (8,0,0) -> (660,800), Y8 (0,8,0) -> (444,680), Z8 (0,0,8) -> (180,320). Extensions past the cube dashed purple.
Cube centre (3,3,3) -> (459,575) (for trap D's middle slice: hexagon through the six edge midpoints (6,3,0),(3,6,0),(0,6,3),(0,3,6),(3,0,6),(6,0,3)
-> (639,755) (558,710) (378,530) (279,395) (360,440) (540,620)).
Right panel for rows: x >= 900.

**B. Cube standing on corner A (sol1-level)**: AG vertical, view tilted 15° down. Wireframe, all 12 edges thin grey (no hidden-line work needed), AG dashed amber.
A(500,870), (6,0,0)(566,632), (0,6,0)(254,713), (0,0,6)(680,743), (6,6,0)(320,475), (6,0,6)(746,505), (0,6,6)(434,586), G(500,348), P(500,638).
Level slice (hexagon, horizontal = "water surface"): (484,580) (276,634) (314,671) (598,690) (702,663) (626,590). Optional: blue water fill
below the slice level (A up to the hexagon) for the "water surface" line, then fade it to the green slice.
Height ruler on the right (x ≈ 860) from A level (y 870) to G level (y 348), ticks: 0 at A, 8 at P's level, 18 at G (it shows x+y+z, labelled `x+y+z`).
Animate the transition from view A to view B as a turn (interpolate the 3D points between the two projections, 1 s), not a cut.

**C. Floor / shadow view (sol2, trap B)**: top-down, maths axes (y up), 1 unit = 70 px, A at (160,820): `F(x,y) = (160 + 70x, 820 − 70y)`.
Square (160,820)-(580,820)-(580,400)-(160,400), label "6" on two sides. Line x+y=2: (300,820)-(160,680). Line x+y=8: (580,680)-(300,400).
Shadow hexagon (green): (300,820) (580,820) (580,680) (300,400) (160,400) (160,680). Corner near A (red): (160,820)(300,820)(160,680), legs "2", area 2.
Far corner (red): (580,400)(580,680)(300,400), legs "4", area 8. Big triangle's shadow (sol2-stretch): right triangle (160,820)(720,820)(160,260), legs "8", purple dashed.
Small inset (top-right of the left area, ~300 px wide): view A with the slice and vertical light rays dropping onto the floor, to show what "shadow" means.
Right panel x >= 900.

**D. Variant cube**: same projection as A but 1 unit = 75 px for a 4-cube: `S(x,y,z) = (200 + 75x + 41y, 800 − 19y − 75z)`. Plane x+y+z = 5;
hexagon (4,1,0)(1,4,0)(0,4,1)(0,1,4)(1,0,4)(4,0,1) -> (541,781) (439,724) (364,649) (241,481) (275,500) (500,725). Only draw the slice in variant-answer.

## Scenes

- **intro** (view A from frame 0, hexagon NOT shown yet; dashed AG + P): line 0 the big purple triangle flashes in with a red chip "32√3?" beside it; line 1 red X over the chip, and the three corners poking out of the cube pulse red (the trap, no answer).
- **question**: full prompt card + figure + choices row by ~8 s. Line 0 label "6"; line 1 draw AG dashed from A to G; line 2 the plane: green hexagon fades in with a small right-angle mark where it meets AG at P; line 3 P dot + ratio tag "AP : PG = 4 : 5" (split AG into 4 + 5 coloured ticks); line 4 "Area = ?" on the hexagon; line 5 name line, no change.
- **asked**: line 0 highlight AG and the right-angle mark; line 1 nine equal ticks along AG, 4 green from A, 5 grey to G; line 2 goal chip "area of the cross-section = ?".
- **try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.
- **sol1-level**: line 0 axes x, y, z along the three edges from A in view A, coordinate tags `A(0,0,0)`, `G(6,6,6)`. Line 1 turn to view B (cube on its corner). Line 2 the three edges from A get equal slant marks; row `\text{height} \leftrightarrow x+y+z`. Line 3 ruler: `A: 0`, `G: 6+6+6 = 18`. Line 4 row `\tfrac49 \cdot 18 = 8` and P on the ruler at 8. Line 5 level hexagon fades in at P's height (water fill optional). Line 6 row `x + y + z = 8` boxed.
- **sol1-triangle**: back to view A (turn). Line 0 three edges from A extend dashed past the cube to length 8. Line 1 dots X8, Y8, Z8 with tags `(8,0,0)`, `(0,8,0)`, `(0,0,8)`, a red "past 6" note on the x-edge. Line 2 big purple triangle X8-Y8-Z8, equal tick marks on its three sides. Line 3 a small flat 8-by-8 square inset with its diagonal: `\sqrt{8^2+8^2} = 8\sqrt2`. Line 4 row `\text{Area} = \dfrac{\sqrt3}{4}\, s^2`. Line 5 row `\dfrac{\sqrt3}{4}\cdot(8\sqrt2)^2 = \dfrac{\sqrt3}{4}\cdot 128 = 32\sqrt3`.
- **sol1-corners**: line 0 the three corner triangles of the big triangle outside the cube turn red: corner at X8 = (660,800),(606,770),(540,680); corner at Y8 = (444,680),(498,710),(378,590); corner at Z8 = (180,320),(246,410),(300,440). Line 1 on the x-corner, the overshoot along the x-edge from (540,800) to (660,800) labelled `8 - 6 = 2`. Line 2 small corner sides `2\sqrt2` (zoomed inset of one corner triangle). Line 3 row `\dfrac{\sqrt3}{4}\cdot(2\sqrt2)^2 = \dfrac{\sqrt3}{4}\cdot 8 = 2\sqrt3`. Line 4 row `x>6 \text{ and } y>6 \Rightarrow x+y+z>12` with a red "≠ 8" (corners are separate). Line 5 the red corners slide off, row `32\sqrt3 - 3\cdot 2\sqrt3`. Line 6 `= 26\sqrt3`, green hexagon left, Answer chip "C: 26√3" + chime at END of line 6.
- **sol2-shadow**: view C plus the inset. Line 0 inset: light rays down from the slice, the shadow appears on the floor square. Line 1 row `z = 8 - x - y`. Line 2 rows `0 \le 8-x-y \le 6` then `2 \le x+y \le 8`; draw the two lines x+y=2 and x+y=8. Line 3 shade the green shadow hexagon, the two corners outlined. Line 4 red corner near A, legs "2", `\tfrac12\cdot2\cdot2 = 2`. Line 5 red far corner, legs "4", `\tfrac12\cdot4\cdot4 = 8`. Line 6 row `36 - 2 - 8 = 26` (shadow area).
- **sol2-stretch**: line 0 inset shows slice vs shadow, tag "tilted → bigger, same factor everywhere". Line 1 purple big-triangle shadow (legs 8) in view C, rows `\text{true} = 32\sqrt3`, `\text{shadow} = \tfrac12\cdot8\cdot8 = 32`. Line 2 rows `\text{factor} = \sqrt3`, `26 \cdot \sqrt3 = 26\sqrt3` (soft chime at end). Line 3 small card "messy slice, easy shadow → use the shadow".
- **traps** (red trap cards, view A dimmed behind): line 0 card "E: 32√3", big triangle with red corners still on. Line 1 view A, the middle slice (midpoint hexagon, given above) outlined, tag "biggest slice: 27√3", E's 32√3 struck through. Line 2 card "D: 27√3" with `x+y+z = 9` vs `x+y+z = 8`, ticks showing P at 4 of 9 and the midpoint at 4.5 of 9. Line 3 card "A: 20√3" with `\dfrac{\sqrt3}{2}\cdot 8 = 4\sqrt3` (red, the /2 circled) vs `\dfrac{\sqrt3}{4}\cdot 8 = 2\sqrt3`. Line 4 `32\sqrt3 - 3\cdot4\sqrt3 = 20\sqrt3`. Line 5 card "B: 24√3": view C, the near-A corner drawn as a full 2-by-2 square (red, area 4). Line 6 `36 - 4 - 8 = 24` then the square splits along x+y=2 into two halves, one half kept: "only half a square".
  (Trap A and B stories are "what you'd get if…" slips; keep the wording.)
- **variant**: view D (4-cube), label "4", AG dashed, P with "AP : PG = 5 : 7", "Area = ?".
- **try2**: pause card, seconds=5, figure visible.
- **variant-answer**: line 0 rows `G: 4+4+4 = 12`, `\tfrac{5}{12}\cdot 12 = 5`, `x+y+z = 5`; hexagon appears. Line 1 `s = 5\sqrt2`, `\dfrac{\sqrt3}{4}\cdot 50 = 12.5\sqrt3`. Line 2 corners `5 - 4 = 1`, side `\sqrt2`, `\dfrac{\sqrt3}{4}\cdot 2 = \dfrac{\sqrt3}{2}` each. Line 3 `12.5\sqrt3 - 3\cdot\dfrac{\sqrt3}{2} = 11\sqrt3`, chime at end.
- **recap**: key-idea card with view B mini (cube on corner, level green slice) and text "⊥ long diagonal ⇒ x + y + z = k". Line 1 view A mini: big purple triangle, red corners pop off. Line 2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 32√3?"** with "32√3" in red. Figure: view A, big: the cube with dashed diagonal AG, P, the green hexagon slice
and the purple big triangle with its three corners poking out of the cube in red. No answer, no choices, no area numbers.
Title: "Slice a Cube Across Its Diagonal: Area? | AMC 10 Geometry" (57 chars; shares no word with the hook).
Title/hook pairs considered: (1) chosen; (2) "Cut a Cube at 4:5 on Its Diagonal | AMC 10 Geometry" / "Triangle or Hexagon?"; (3) "Cube Cross-Section: It's Not 32√3! | AMC 10 Geometry" / "Slice Here?";
(4) "A Hexagon Inside a Cube? | AMC 10 Geometry" / "Not 32√3!"; (5) "One Cut Through a Cube: What Area? | AMC 10 Geometry" / "Cut at 4:5?".
(1) beat (3) because it says what you do (slice across the diagonal, the search words) and leaves the trap for the thumb, so the pair doesn't repeat itself.

## Notes
- Every number said is on screen at that moment (rows above). Captions to 2 lines. "root three" / "root two" consistently; never speak decimals
  ("twelve and a half root three" is shown as `12.5\sqrt3`).
- The view A -> B -> A turns should interpolate the 3D points between the two projections (never jump).
- The middle-slice hexagon IS regular (side 3√2); our slice is not. Don't reuse the regular shape for our slice.
- Description in meta.json has a placeholder line "CHAPTERS": replace with the tts.py chapter lines.
