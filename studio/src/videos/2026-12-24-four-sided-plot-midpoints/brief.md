# Build brief: 2026-12-24-four-sided-plot-midpoints

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-855`. Answer **28** (choice B, index 1). Variant answer **45**.
NEAR (new script). `narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "A four-sided plot has corners at \((0, 0)\), \((10, 0)\), \((8, 6)\) and \((2, 8)\), joined in that order. Joining the midpoints of its four sides makes a smaller shape. What is the area of the smaller shape?"
Choices: A 14, B 28, C 42, D 56, E 112.

## Not on screen before its line
- 28 and ✓ on B: sol1-cut L7 (L6 shows `14 + 14 = ?`). 14: sol1-cut L4. 56: sol2-box L4 (choice row aside). 45: variant-answer L5 (L4 shows `9 × 5 = ?`).
- "half" as a rule: sol2 L1. Midpoint coordinates: each on its own line in sol1-mid. The vertical cut: sol1-cut L2.
- Before the pause: the plot, its corner labels, 4 midpoint dots and the shape inside. No midpoint coordinates, no unit grid (squares could be counted), no area numbers.

## Figure (new; the bank has none)
Units, y up: plot (0, 0), (10, 0), (8, 6), (2, 8). Midpoints (5, 0), (9, 3), (5, 7), (1, 4). Scale 72 px per unit; light axes, corner labels like "(8, 6)".
The corners are coordinates, so the plot is drawn true; there is no labelled length. The unit grid fades in only at sol1-mid L1.
Plot outline dark, midpoint shape green, the clipped corners violet, box dashed grey. Variant: (0, 0), (12, 0), (10, 8), (2, 10);
midpoints (6, 0), (11, 4), (6, 9), (1, 5); scale 56.

## Scenes
- intro: plot draws on, midpoints pop, the inner shape fills with "?". question: L1 corners pop in the order spoken, L2 sides draw in that order,
  L3 midpoints, inner shape, "area = ?"; L4 choice row; L5 name.
- asked (question card + choices + figure): L1 one side with two equal ticks around its midpoint; L2 inner shape pulses, the rest dims. try1 / try2: PauseCard.
- sol1-mid: L1 grid fades in; L2 `(5, 0)`; L3 side from (10, 0) to (8, 6): `10 → 9 ← 8` and `0 → 3 ← 6`; L4 `(9, 3)`, then `(5, 7)`; L5 `(1, 4)`.
- sol1-cut: L1 (5, 0) and (5, 7) pulse; L2 vertical cut, label `7`; L3 left triangle, dashed width from x = 5 to x = 1, `4`; L4 `7 × 4 ÷ 2 = 14`;
  L5 right triangle, width `4`, `14`; L6 `14 + 14 = ?`; L7 `28` + ✓ B, chime.
- sol2: L1 card "half of the plot?"; L2 diagonal from (0, 0) to (8, 6), the corner triangles at (10, 0) and (2, 8) clip off;
  L3 the small triangle at (10, 0) next to its big one: `½ wide, ½ tall → ¼`; 4 copies tile the big one; L4 `¼ of the plot`;
  L5 diagonal from (10, 0) to (2, 8), corners at (0, 0) and (8, 6), `¼ + ¼ = ½` clipped, the inner shape stays.
- sol2-box: L1 box 10 × 8, `80`; L2 outside pieces: triangle (0,0), (0,8), (2,8) `2 × 8 ÷ 2 = 8`; L3 triangles (2,8), (8,8), (8,6) and (8,6), (10,6), (10,0) `2 × 6 ÷ 2 = 6` each;
  square from (8, 6) to (10, 8) `4`; `8 + 6 + 6 + 4 = 24`; L4 `80 − 24 = 56`, `56 ÷ 2 = 28`; L5 tip card.
- traps (only the chip's number is struck, the sums are true): a card per choice: L1 whole plot lit, 56; L2 `56 ÷ 2 ÷ 2 = 14`, one triangle lit; L3 only two opposite corners clipped (label "a quarter of the plot"), `56 − 14 = 42`; L4 `56 × 2 = 112`, crossed out.
- variant: new plot, midpoints, inner shape "?". variant-answer: L1 the four midpoints; L2 cut, `9`; L3 widths `5` and `5`; L4 `9 × 5 = ?`; L5 `45`, chime.
- recap: L1 card "midpoint shape = half the area"; L2 the plot's corners wobble, always four-sided, the inner shape follows; then SignOff "See you on the grid!".

## Traps
- 56 (D): the whole plot. 14 (A): halved twice, or one of the two triangles. 42 (C): only two opposite corners clipped off (56 − 14). 112 (E): doubled instead of halved.

## Thumb
Hook "How Much Inside?" (chip "AMC 8 Practice"). Figure: the plot with its corner labels and the green midpoint shape with a red "?". No grid, no cut, no area numbers.
