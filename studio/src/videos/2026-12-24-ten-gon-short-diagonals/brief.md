# Build brief: 2026-12-24-ten-gon-short-diagonals

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-115`. Answer **36°** (choice B, index 1). Variant answer **30°**.
NEAR (new script). Same scene ideas as `2026-12-24-pentagon-diagonals-cross` (corner from triangles, isosceles triangle, straight line), other shape.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "The figure shows a regular polygon with \(10\) sides. \(A\), \(B\), \(C\), \(D\) are four corners in a row. Diagonals \(AC\) and \(BD\) cross at \(P\). What is the measure of \(\angle APB\)?"
Choices: A 18°, B 36°, C 54°, D 72°, E 144°.

## Not on screen before its line
- 36 and ✓ on B: sol1-cross L4. Do NOT write `180 − 144 = 36` in sol1-iso: show `(180 − 144) ÷ 2 = 18` in one step. In sol1-cross L3 show `180 − 144 = ?`.
- 144: sol1-corner L4. 18: sol1-iso L3. Before the pause no angle numbers on the figure, only the "?" arc at P between PA and PB.
- Never `360 ÷ 10` (it is 36). 30: variant-answer L5 (L4 shows `15 + 15 = ?`).

## Figure
Bank SVG, regular 10-gon, y down: A (86, 219.2), B (154, 219.2), C (209, 179.3), D (230, 114.6), then (209, 50), (154, 10), (86, 10), (31, 50),
(10, 114.6), (31, 179.3). AC and BD cross at P ≈ (175, 190.3). Scale ×3 around the panel center. Only A, B, C, D, P get letters.
It must stay regular; it has no lengths. P is close to B and C, so from sol1-iso on use a zoomed inset of A, B, C, D, P (about ×7); the angles are small.
APB (wanted) green, triangle ABC violet, BCD teal, PBC yellow. Variant: regular 12-gon, AB at the bottom, letters counterclockwise.

## Scenes
- intro: polygon draws on, the 4 corners pop, then the 2 diagonals, "?" at P. question: L1 polygon, L2 letters + diagonals + P, L3 arc APB, L4 choice row, L5 name.
- asked: L1 sides, then corners pulse; L2 PA, PB and side AB glow. try1 / try2: PauseCard.
- sol1-corner: L1 "?" arc at B; L2 seven lines from A, 8 triangles counted 1…8 (they fade after the scene); L3 `8 × 180 = 1440`; L4 `1440 ÷ 10 = 144`.
- sol1-iso: L1 triangle ABC, equal ticks on AB and BC, equal arcs at A and C; L2 144° at B, `(180 − 144) ÷ 2`; L3 `18°` at PCB;
  L4 triangle BCD, 144° at C, `18°` at PBC.
- sol1-cross: L1 triangle PBC with two 18°; L2 `180 − 18 − 18 = 144` at BPC; L3 line A–P–C glows; L4 `36°` + ✓ B, chime.
- sol2: L1 triangle PBC, two 18°; L2 the green arc outside it; L3 two bars of length 180: `BPC + our angle`, `BPC + 18 + 18`;
  L4 the BPC part fades from both bars, `18 + 18 = 36`; L5 tip card.
- traps: a card per choice with its angle lit; L4 corner B split 18 | 126 by BD; L5 `180 − 54 = 126`; L6 `126 + 18 + 18 = 162`, not 180.
- variant: 12-gon with AC, BD, P, "?". variant-answer: L1 `10 × 180 = 1800`; L2 `1800 ÷ 12 = 150`; L3 15° at A, C, B, D; L4 `15 + 15`; L5 `30°`, chime.
- recap: L1 card "equal sides → equal angles → outside angle = the two far ones added"; L2 hexagon with AC and BD, no number, then SignOff "Happy drawing!".

## Traps
- 18 (A): angle PBC, a base angle. 144 (E): angle BPC, the neighbor. 72 (D): half of a 144° corner.
- 54 (C): no natural slip; BPC would be 126 and triangle PBC would total 162.

## Thumb
Hook "What Angle?" (chip "AMC 8 Practice"). Figure: the 10-gon with AC, BD, P and a red "?" arc in APB (zoom so it reads small). No angle numbers.
