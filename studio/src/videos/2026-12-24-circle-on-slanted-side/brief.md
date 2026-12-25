# Build brief: 2026-12-24-circle-on-slanted-side

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-812`. Answer **4** (choice B, index 1). Variant answer **8**.
NEAR (new script); the split-area picture is like `2026-12-14-half-circle-on-leg` scene `sol2`; that circle sits on a leg and is half, this one is WHOLE and centered on AB.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "Right triangle \(ABC\) has a right angle at \(C\), \(AC = 6\) and \(BC = 12\). A circle has its center on \(AB\) and touches both \(AC\) and \(BC\), as shown. What is the radius of the circle?"
Choices: A 3, B 4, C 5, D 6, E 9.

## Not on screen before its line
- 4 and ✓ on B: sol1-area L6–L7. O and r labels: sol1-split L1. Radii to the legs: sol1-split L2. Line CO: sol1-split L4.
- "1 down, 2 across": sol2 L2. Length of AB: never (not needed). 8: variant-answer L4.

## Figure
C bottom left (right-angle mark), A straight above C, B to the right on the bottom. The circle is centered on AB, sticks out above AB, and
just touches AC and BC. Label only AC = 6 and BC = 12.
- BEFORE the pause, OFF-scale: C (300, 700), A (300, 440), B (1132, 700); circle center (498, 502), radius 198 (= 832·260/1092).
  Read with AC as a ruler the radius is 4.57 (nearest 5), with BC as a ruler 2.86 (nearest 3). Tag "not drawn to scale".
- AFTER the pause, exact, 50 px per unit: C (300, 700), A (300, 400), B (900, 700), O (500, 500), radius 200, touch points (300, 500), (500, 700).
- Variant question: the exact 6-12 figure with the labels 10 and 40 and the tag (rulers read 6.7 and 13.3; the off-scale one would read 7.6, too near 8). Variant answer, exact, 22 px per unit: A 220 above C, B 880 right of C,
  O 176 right and 176 up, radius 176.
Triangle ACO violet, triangle BCO teal, circle outline green.

## Scenes
- intro: the triangle draws on, the circle rolls into place against both legs. question: L2 right angle, L3 the labels, L4 center dot on AB and
  the two touching points pulse, L5 "?" radius, L6 choice row. asked: L1 same three glows, L2 the tag. try1 / try2: PauseCard.
- sol1-split: L1 O, r; L2 two radii with right-angle marks; L3 both labelled r; L4 line CO, two colors.
- sol1-area: L1 `6 · r / 2 = 3r` (height = the across radius); L2 `12 · r / 2 = 6r` (height = the down radius); L3 `9r`; L4 `½ · 6 · 12 = 36`;
  L5 `9r = 36`; L6 `r = 4`, chime; L7 ✓ B.
- sol2: L1 a dot slides from A along AB; L2 step picture 1 down, 2 across; L3 dot stops at O, `r` across and `r` above BC; L4 drop `6 − r`,
  `r = 2(6 − r) = 12 − 2r`; L5 `3r = 12`, `r = 4`; L6 pill "1 down, 2 across".
- traps: small copies of the exact triangle. A: AC halved, struck. D: the point 6 across, 6 up floats off AB, which is only 3 high there. E: a point 9 up, above A.
  C: at 5 across the slanted side is 3½ high, the point 5 up misses it.
- variant-answer: L1 `5r + 20r = 25r`; L2 `½ · 10 · 40 = 200`; L3 `25r = 200`; L4 `r = 8`; L5 step 1 down, 4 across, from A 2 down: 8 up and 8 across.
- recap: L1 card, the two colored triangles with height r. L2 SignOff "Happy splitting!".

## Traps
- 3 (A): half of AC. 6 (D): AC itself; the center would be as high as A but 6 across. 9 (E): average of the legs, above the whole triangle.
- 5 (C): no natural slip; 5 across, AB is only 3½ high.

## Thumb
Hook "What Radius?" (chip "AMC 8 Practice"). Figure: the off-scale triangle with 6, 12, the circle and a "?". No radius lines, no CO.
