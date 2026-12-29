# Build brief: 2026-12-24-hexagon-square-corner-odds

AMC 8-style, question `amc_practice_amc8_mock_test_template:c2-389` (difficulty 4). Answer **3/5** (choice E, index 4). Variant answer **1/5 (regular polygon with 16 sides)**.
Nearest video: `2026-11-18-octagon-acute-triangle` (NEAR: it asks for acute triangles in an octagon; siblings `2026-12-24-octagon-right-triangles` and `2026-12-14-twelve-gon-right-triangles` count right triangles, so their diameter visuals can be reused).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920x1080, stage above y = 860. Text at least 48 px,
one equation per row, a number appears when it is said. Badge "AMC 8-style · Level 4". Main green `#0cc281`, second color purple `#7b61ff`,
traps `#ef4343`, right answers `#21c45d`. Chime at the end of each reveal line. Pauses: PauseCard, countdown 5.

Prompt (verbatim): "Three different vertices of a regular hexagon are chosen at random. What is the probability that they are the vertices of a right triangle?"
Choices: A \(\frac{1}{5}\), B \(\frac{3}{10}\), C \(\frac{2}{5}\), D \(\frac{1}{2}\), E \(\frac{3}{5}\).

## Not on screen before its line
- 20: sol1-total L3. 12 right triangles: sol1-count L3. 3/5 or a tick on E: sol1-count L4. 1/5 for the variant: variant-answer L5.
- Before the pause: no long diagonal, no circle, no right-angle mark, no finished right triangle.

## Shared visual
Regular hexagon, radius 300, center (470,470), corners at 0, 60, ... 300 degrees, dots on the corners. A regular hexagon is drawn true; no length or angle is labelled before the pause.
Circle through the corners appears in sol1-angle L1. Equations x 900 to 1840.

## Scenes
- intro: three corner dots blink in random order, no triangle drawn. question: prompt card, L4 choice row. asked: L1 a right-angle sample in the side panel, not in the hexagon. L2 "right triangles / all triangles".
- sol1-total: L1 `6, 5, 4` slots. L2 `6 x 5 x 4 = 120`, then six orders of the same three dots. L3 `120 / 6 = 20`.
- sol1-angle: L1 circle fades in. L2 three long diagonals, then one stays as a side with a third corner. L3 radius from that corner, two small triangles, three equal radii ticked.
  L4 matching angles a, a (green) and b, b (purple). L5 `a + a + b + b = 180`, `a + b = 90`, right-angle mark. L6 the right angle faces the diameter.
- sol1-count: L1 the third corner hops through its 4 spots, x3 diagonals. L2 two diagonals meet at the center, dashed. L3 `3 x 4 = 12`, `12/20 = ?`. L4 `3/5`, chip E green.
- sol2: three panels, gaps 1-1-4, 2-2-2, 1-2-3 (step numbers on the hexagon's edge). L2-L4 first panel: angles 30, 120, 30, "6". L5 second: 60, 60, 60, "2" (the triangle and its neighbor-turned twin).
  L6 third: the 3-step gap lights as a diameter. L7 `20 - 6 - 2 = 12`, `12/20`.
- traps: below. variant: 16-sided polygon, dots only. No diagonal.
- variant-answer: L1 8 opposite pairs, "14". L2 `8 x 14 = 112`. L3 `16 x 15 x 14 / 6 = 560`. L4 `560 = 5 x 112`. L5 `1/5`.
- recap: hexagon with one diameter and the hopping third corner; L3 SignOff "Hunt for hexagons!".

## Traps
- 3/10 B: 3 x 2 = 6 of 20, only two third corners per diagonal (bank note). 1/5 A: 3 opposite pairs of 15, just two corners chosen (bank note).
- 2/5 C: 8 of 20, the triangles that are not right (bank note). 1/2 D: 10 of 20, but the count is 3 equal shares, a multiple of 3.

## Thumb
Hook "90° or Not?" (chip "AMC 8 Practice"). Figure: hexagon with three glowing corners that make a 30-30-120 triangle, "?" inside. No diameter, no right-angle mark, no fraction.

## As built (differs from the plan above)
- sol1-total: picked corners are P, Q, R; the six orders are listed as letters. sol1-count L3: 12 small hexagons (3 diagonals x 4 corners) replace the big one.
- sol1-count L1 "three" uses a fixed offset (frame 68 of the line): words.json puts it on "Each" (96), but the voice segments have it alone at 68-77.
- sol2: one big hexagon plus a table (gaps, angles, triangles) instead of three panels. traps: E stays green, the wrong chip is red.
- sol1-angle: the a + b = 90 panel stays up into L6 (until "On a circle"), because 90 is said at the very end of L5. Each trap is its own scene (traps, traps-pairs, traps-not-right, traps-half) with a hold, so each correction shows at its word and stays 2 s.
