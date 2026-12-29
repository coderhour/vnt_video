# Build brief: 2026-12-24-pentagon-diagonals-cross

AMC 8-style, Level 4, question `amc_practice_amc8_mixed_template:c1-670`. Answer **72** (choice C, index 2). Variant answer **60**.
NEAR (new script); reuse the pentagon and scene `sol1-corner` (and the first line of `asked`) of `2026-11-18-pentagon-equilateral`, word for word. Drop its equilateral triangle and point F.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "\(ABCDE\) is a regular pentagon. Diagonals \(AC\) and \(BE\) cross at \(P\), as shown. What is the measure, in degrees, of angle \(APE\)?"
Choices: A 36, B 54, C 72, D 90, E 108.

## Not on screen before its line
- 72 and ✓ on C: sol1-cross L4. Do NOT write `180 − 108 = 72` in sol1-iso: show `(180 − 108) ÷ 2 = 36` in one step.
- 108: sol1-corner L4. 36: sol1-iso L3. Before the pause no angle numbers on the figure, only the "?" arc between PA and PE. 60: variant-answer L5.

## Figure
Bank SVG (regular pentagon): A (70.7, 216.6), B (189.3, 216.6), C (226, 103.7), D (130, 34), E (34, 103.7); P (130, 173.5). Scale ×3 around the panel center.
Diagonals AC and BE only (sol1-corner L2 draws AC and AD for a moment, then drops AD). No lengths are given, so nothing to draw off-scale; the regular
shape must stay regular. Hexagon: regular, side AB at the bottom, letters counterclockwise like the pentagon; diagonals AC and BF, P above the middle of AB.
Wanted angle green, triangle ABC violet, triangle EAB teal, triangle APB yellow.

## Scenes
- intro: pentagon draws on, then the diagonals; "?" at P. question: L1 name, L2 pentagon, L3 diagonals and P, L4 the arc APE, L5 choice row.
- asked: L1 sides, then corners pulse (parent scene); L2 PA and PE glow. try1 / try2: PauseCard.
- sol1-corner: the parent scene, unchanged: 3 triangles, `3 × 180 = 540`, `540 ÷ 5 = 108`.
- sol1-iso: L1 triangle ABC, equal ticks on AB and BC, equal arcs at A and C; L2 `(180 − 108) ÷ 2`; L3 `36°` at PAB; L4 triangle EAB, 36° at PBA.
- sol1-cross: L1 triangle APB with two 36°; L2 `180 − 36 − 36 = 108` at APB; L3 line B–P–E glows, `180 − 108 = ?`; L4 `72°` + ✓ C, chime.
- sol2: L1 triangle APE fills; L2 corner A `108 − 36`; L3 `72°` at PAE, `36°` at AEP; L4 `180 − 72 − 36 = 72`; L5 EP and EA get equal ticks.
- traps: a card per choice with the angle lit; L4 `90 + 36 + 36 = 162`, not 180; L6 corner A split 36 | 72.
- variant-answer: L1 four triangles from A, `4 × 180 = 720`; L2 `720 ÷ 6 = 120`; L3 30° at A, C, F, B; L4 `180 − 30 − 30 = 120` at APB,
  line B–P–F glows; L5 `60°`, chime.
- recap: L1 card "equal sides → equal angles → straight line"; L2 all five diagonals make the star, then SignOff "A star is waiting!".

## Traps
- 36 (A): angle PAB. 108 (E): angle APB, the neighbor on line BE. 90 (D): a right-angle crossing; triangle APB would total 162.
- 54 (B): half of a 108° corner; the diagonals cut a corner 36 | 72.

## Thumb
Hook "Crossing Lines" (chip "AMC 8 Practice"). Figure: the pentagon with AC, BE, P and a red "?" arc in APE. No angle numbers.

## As built (differences from the plan above)
- sol1-corner is rebuilt for this figure (not copied): `?` at B, 2 diagonals from A, 3 triangles, `3 × 180 = 540`, `540 ÷ 5 = 108`; the 180° tags sit clear of the `?`.
- sol1-iso / sol1-cross: all 36° and 108° tags sit low in their wedges; in sol1-cross the two 36° tags fade when 108° appears (they stay in the formula).
- sol2: triangle APE is also drawn enlarged on the right (A, P, E, 72°, 36°, 72°, equal ticks), so the pentagon keeps only the 108°/36° tags for line 2 and the final 72° at P.
- Note "Don't measure: work it out!" on question, asked, variant and both pause cards (the regular shapes are true to scale).
- traps: choice B shows the dashed bisector with a 54° tag on each half, diagonals dimmed, until "They cut"; choice D shows `90° + 36° + 36° = 162°` and `162° ≠ 180°`.
- variant-answer: bigger hexagon; the two 30° tags at A and B fade when 120° appears.
- recap: SignOff "A star is waiting!" starts at the end of line 2, after the star has been on screen.
- Thumb hook: "Where lines meet?" (chip "AMC 8 Practice"); meta.json now holds the chapter lines.
