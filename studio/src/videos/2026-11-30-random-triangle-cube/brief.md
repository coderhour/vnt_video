# Builder brief: 2026-11-30-random-triangle-cube

Question `amc_practice_amc10_counting_template:c2-012`. Answer **C = 1/3**. Variant answer **3/8**. 59 lines.
Hook pattern: surprise (true fact: three random numbers in [0,1] form a triangle with probability exactly 1/2).
Sign-off: `<SignOff text="Happy solving!" />` on recap line 2 (index 2).

## Shared figure: the unit cube (oblique projection, maths axes, z up)
`P(x,y,z) = (560 + 380x + 190y, 780 - 380z - 140y)` (screen px). Vertices:
(0,0,0)->(560,780) (1,0,0)->(940,780) (0,1,0)->(750,640) (1,1,0)->(1130,640)
(0,0,1)->(560,400) (1,0,1)->(940,400) (0,1,1)->(750,260) (1,1,1)->(1130,260).
All 8 distinct, stage stays above y = 800; right panel x >= 1220 for equation rows (KaTeX >= 48 px, `\dfrac`).
Hidden edges (from (0,1,0)) dashed. Axis labels x (along bottom front edge), y (depth), z (up) at 48 px.
Pieces (fill at ~0.35 opacity, solid outline; never more than 2 translucent pieces on top of each other except sol2):
- FAIL_Z  (z >= x+y): (0,0,0), (0,0,1), (1,0,1), (0,1,1)  -- apex bottom-front-left, base = triangle on TOP face. red #ef4343
- FAIL_X  (x >= y+z): (1,0,0), (0,0,0), (1,1,0), (1,0,1)  -- corner at (1,0,0). red
- FAIL_Y  (y >= x+z): (0,1,0), (0,0,0), (1,1,0), (0,1,1)  -- corner at (0,1,0). red
- BIG     (x+y+z > 2): (1,1,1), (0,1,1), (1,0,1), (1,1,0) -- corner at top-back-right. purple #7b61ff
- GOOD (what is left): regular tetrahedron (0,0,0), (1,1,0), (1,0,1), (0,1,1). green #0cc281 / #21c45d
(Verified in verify.py: each corner volume 1/6, GOOD volume 1/3, every GOOD edge = face diagonal.)

## Scenes
**intro** (chapter "The question", figure from frame 0): left: three bars of random-looking lengths (e.g. 0.62, 0.45, 0.81 of a 360 px unit)
snapping into a triangle; right: the cube outline. L0: "≈ 1/2 of the time: triangle" chip next to the bars. L1: the cube glows, a faint
green tetrahedron hint inside (no number). Do NOT show 1/3.
**question**: full question card by ~8 s (prompt in KaTeX) + choice row A 1/6, B 1/4, C 1/3, D 1/2, E 2/3 (`Choices`, dfrac). L1 name line.
**asked**: L0: highlight "triangle" and "perimeter at most 2" with `Mark`; show `x+y+z \le 2`. L1: a dot (0.3, 0.6, 0.5) flies into the cube
at P(0.3,0.6,0.5) with dashed drop lines to the axes, label (x, y, z). L2: "Probability = volume of the good part", "cube volume = 1".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-rule** (chapter "Solution 1: Opposite, then cut"): L1 rows `x+y>z`, `x+z>y`, `y+z>x`. L2 fails: `z \ge x+y` (red). L3 label "opposite".
**sol1-corner**: L0 draw FAIL_Z in red inside the cube. L1 highlight its top triangle on the top face (0,0,1),(1,0,1),(0,1,1), legs labelled 1 and 1,
"area = 1/2". L2 draw the height segment from (0,0,1) down to apex (0,0,0), label 1. L3 row `\tfrac13 \cdot \tfrac12 \cdot 1 = \tfrac16` (use dfrac).
L4 add FAIL_X and FAIL_Y (one at a time), each tagged 1/6, with rows `x \ge y+z`, `y \ge x+z`. L5 small note: two at once -> e.g. y = 0 (flat sheet).
L6 `3 \cdot \tfrac16 = \tfrac12` (fail). L7 `1 - \tfrac12 = \tfrac12` (triangle) -- fade the three red corners to faint ghosts.
**sol1-perim**: L0 row `x+y+z > 2`. L1 draw BIG (purple) at (1,1,1). L2 mark the three unit edges from (1,1,1); tag 1/6.
L4-L5 rows: `x+y+z \le z+z = 2z`, `2z \le 2`. L6 check mark on BIG ("all triangles"). L7 `\tfrac12 - \tfrac16 = \tfrac36 - \tfrac16 = \tfrac26`.
L8 `= \tfrac13`, Answer badge C with chime at END of line.
**sol2** (chapter "Solution 2: Cut four corners"): L1 the 8 corners as dots; the 4 alternate corners (0,0,1),(1,0,0),(0,1,0),(1,1,1) pulse.
L2 three red + one purple. L3 the four pieces pull outward slightly (exploded view, no overlap), each "1/6". L4 row `1 - 4\cdot\tfrac16 = \tfrac13`,
GOOD tetrahedron filled green. L5 highlight each of its 6 edges sweeping across the cube faces (each is a face diagonal). L6 tip card.
**traps** (chapter "Common traps"): 4 red trap cards, each with its sum:
A `\tfrac16` = BIG corner alone (show the purple piece). D `\tfrac12` = triangle, perimeter rule ignored. E `\tfrac12 + \tfrac16 = \tfrac23` ("added, not subtracted").
B `\tfrac14`: L3-L5: a stick of length 1 cut at two points, pieces a + b + c = 1 (tied together) vs. three separate bars x, y, z picked on their own.
**variant** (chapter "Your turn: a variant"): card with "x, y random in [0, 1]; P(1, x, y triangle, perimeter ≤ 5/2)".
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer**: unit square, maths axes (y up), origin (700,780), side 440 px. L1 shade x + y > 1 (above the diagonal (1,0)-(0,1)), green,
row `1+x>y,\ 1+y>x` greyed as "always true", `x+y>1`. L2 "area 1/2". L3 row `1+x+y \le \tfrac52 \Rightarrow x+y \le \tfrac32`; draw line from
(1/2,1) to (1,1/2). L4 shade the corner triangle (1,1),(1/2,1),(1,1/2) red, legs 1/2, area `\tfrac12\cdot\tfrac12\cdot\tfrac12 = \tfrac18`.
L5 `\tfrac12 - \tfrac18 = \tfrac38`, chime at line end.
**recap** (chapter "Recap"): L0 square + cube icons with dots. L1 corner cut animation, "volume, then take it away". L2 SignOff "Happy solving!".

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Pick Any 3 Numbers"**. Figure: big cube (same projection, scaled) with the three red corner pyramids and the
purple top corner shaded, plus three coloured bars beside it forming a triangle. No 1/3, no choices, no green fill label.
Title "Random Triangle, Perimeter at Most 2 | AMC 10 Probability" shares no key word with the hook.
