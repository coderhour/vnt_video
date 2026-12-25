# Build brief: 2026-12-24-crossed-lines-on-dots

AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-619` (Level 4 of 5). Answer **3/7, choice B (index 1)**. Variant answer **5/8**.
Relation: NEAR. `2026-11-29-midpoint-lines-diagonal` has a bowtie drawing worth looking at; no scene is reused.
`narration.json` and `verify.py` are the contract. Title: Where Do the Two Lines Cross? | AMC 8 Similar Triangles

Prompt (verbatim): The dots are \(1\) unit apart. Segments \(AB\) and \(CD\) cross at \(P\). What fraction of \(AB\) is \(AP\)?
Choices: A \(\frac{2}{5}\), B \(\frac{3}{7}\), C \(\frac{1}{2}\), D \(\frac{4}{7}\), E \(\frac{3}{4}\)

## Global rules
- Line numbers are 1-based within each scene. Stage above y = 860 (captions own the bottom). Numbers at least 48 px. Shown == said.
- Full question card with the A–E chips from the first question line on, through try1. The pause card's countdown = 5.
- Reveal: chime at the END of the reveal line; answer chip green `#21c45d`. Trap cards red `#ef4343`.

## Figure
Dots 7 across, 5 up. A (0, 0), D (6, 0), C (0, 3), B (6, 4). px = 140 + 140x, py = 760 − 140y. P = (18/7, 12/7): compute it, don't place it by eye.
AB green `#0cc281`, CD violet `#7b61ff`, P orange dot. Labels A, B, C, D, P. The dots are the data, so the figure is exact; no length or part is labelled before the pause.

## Scenes
- **intro**: both lines cross, P pulses. No number.
- **question** L2 dots; L3 AB then CD draw, P pops; L4 AP thick, chips light as read (KaTeX `\dfrac`).
- **asked** L1 a walker dot goes A → P along AB, then the rest of AB faint; L2 the dots nearest P flash, P sits between them.
- **sol1-walls** L1 dashed walls AC and DB; L2 left wall `3`; L3 right wall `4`.
- **sol1-bowtie** L1 parallel marks on both walls; L2 triangles PAC (green tint) and PBD (violet tint) fill; L3 equal arcs at P; L4 equal arcs at A and B; L5 the small one grows onto the big one (half turn + scale 4/3 about P: exact).
- **sol1-parts** L1 `3 : 4`; L2 brackets on AB: AP `3 parts`, PB `4 parts`; L3 AB cut into 7 equal ticks, `3 + 4 = 7`; L4 `AP/AB = 3/7`, chip B.
- **sol2** a vertical gap bar slides from x = 0 to 6. L2 gap `3` (CD above); L3 `4` (CD below); L4 number strip 3 → −4, `7 units`; L5 bar slides steadily; L6 it stops at P, 3 of the 7 units used, `3/7`.
- **traps** L1 card 1/2; L2 midpoint dot (3, 2) glows on AB, CD passes below it at height 1.5 (don't show 1.5); L3 card 4/7 with PB glowing; L4 card 3/4: left wall over right wall, AP next to PB; L5 card 2/5: `2 : 3` crossed out, `3 : 4`.
- **variant** grid 8 across, 6 up: A (0, 0), D (7, 0), C (0, 5), B (7, 3); P = (35/8, 15/8). L2 labels `5` on AC and `3` on DB; L3 P and AP glow, `AP/AB = ?`.
- **variant-answer** L1 walls 5 and 3; L2 `5 : 3`; L3 `5 + 3 = 8`; L4 `5/8`.
- **recap** L1 bowtie icon; L2 "splits both lines like the walls"; L3 the grid stretches wider, the 3 : 4 ticks stay; SignOff "See you at the next crossing!".

## Traps
A 2/5: a 2 to 3 split (the walls are 3 to 4). C 1/2: P taken as the midpoint. D 4/7: PB instead of AP. E 3/4: AC over DB, part to part.

## Not on screen before
Walls, `3`, `4`: sol1-walls. Seven ticks: sol1-parts L3. `3/7` as a result: sol1-parts L4. Variant `8` parts: variant-answer L3; `5/8`: L4.

## Thumb
Hook "How Far to P?" (P red). The two crossing lines on dots, P big, AP thick. No walls, no wall lengths, no fraction.
