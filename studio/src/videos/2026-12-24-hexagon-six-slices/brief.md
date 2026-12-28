# Build brief: 2026-12-24-hexagon-six-slices

AMC 8-style, question `amc_practice_amc8_counting_template:c1-741` (difficulty 5). Answer **66** (choice C, index 2).
Variant (a seven-sided shape cut into 7 triangles, same 3 colors and rule) answer **126**.
Parent slug: `2026-12-01-round-table-hats` (TWIN: the same count with hats; choice E is 192 here, 729 there; the variant is new).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "A hexagon is cut into \(6\) triangles, as shown. Each triangle is colored red, blue or green. Regions that share a border
must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used. How many colorings
are there?"
Choices: A 48, B 64, C 66, D 96, E 192.

## Not on screen before its line
- 66, ✓ on C, "24 + 36 + 6 = 66": sol1-total L2. Case totals 24 / 36 / 6: on their own lines.
- Triangle numbers 1–6: asked L1. Row, 96, glue picture, 30: sol2.
- Before the pause: no odd/even split, no choice counts, no "row". 126: variant-answer L5.

## Shared visual (replaces the parent's table and hats)
The bank SVG: regular hexagon, center (120,120), corners (120,20) (206.6,70) (206.6,170) (120,220) (33.4,170) (33.4,70), a line from the
center to each corner. Scale ×2.9 → radius 290 at (560, 470); small copy radius 215 at (420, 470), equations at x 820–1880.
Triangle 1 = between corners (120,20) and (206.6,70) (upper right), then clockwise; 6 = upper left. The 6–1 border is the vertical line up
from the center: the one to pulse. Fills = parent's `HR HB HG`, small letter R/B/G; numbers ≥ 48 px near the outer side.
No lengths; a true regular hexagon, nothing to draw off-scale. Option dots sit outside the triangle's outer side.
Row strip (sol2): six triangles alternating up / down (they really unroll to a strip), or six squares 120 px as in parent `RowScene`.

## Scenes (parent scene → change; same timing unless said)
- intro → big hexagon, triangles fill R B G R B G clockwise from triangle 1, borders glow.
- question → parent card + choice row. L2 the six lines draw out from the center, triangles pulse; L3 three swatches, one border "≠"; L4 the center point glows; L5 pulse choices.
- asked → L1 numbers 1–6 pop in clockwise, triangle 2's two borders glow; L2 the 6–1 border pulses; L3 a colored hexagon beside the
  same one turned by one triangle (R B G B G B → B R B G B G), "counted separately".
- try1 → PauseCard with card and choices.
- sol1-split → parent SplitScene: 1, 3, 5 violet, center point glows; 2, 4, 6 teal with their two neighbors as said.
- sol1-same / sol1-two / sol1-three / sol1-total → the parent scenes as they are, hats → fills. Same example colors
  (two: 1 R, 3 R, 5 B → triangle 2 has two dots, 4 and 6 one). Rows `3 × 2 × 2 × 2 = 24`, `3 × 2 × 3 = 18`, `18 × 2 = 36`, `3 × 2 × 1 = 6`.
- sol2-row → parent RowScene: L1 cut at the 6–1 border, unroll; L2 "3 2 2 2 2 2", `3 × 2^{5} = 96`.
- sol2-glue → parent GlueScene: L1 row R B G B G R, red ends, ✗ "share a border"; L2 the ends merge, a ring of five R B G B G closes
  (a pentagon cut into 5 triangles); L3 "ring(6) = row(6) − ring(5)".
- sol2-chain → parent ChainScene, label "ring(n)" for "table(n)", tiny pies of 3, 4, 5, 6 triangles. Same rows and numbers.
- sol2-when → parent WhenScene, pill "more triangles, or an odd number".
- traps → parent TrapsScene; only the second card changes: E `3 × 2^{6} = 192`, the extra ×2 struck. D `3 × 2^{5} = 96`; B `2^{6} = 64`,
  triangle 1 "really 3"; A `3 × 2^{4} × 1 = 48`; L5 triangles 1 and 5 red → triangle 6 has two dots (B, G).
- variant → regular 7-gon cut into 7 triangles, 1 at the top right, clockwise, three swatches. try2 → PauseCard.
- variant-answer: L1 the 7–1 border pulses, "odd + odd"; L2 `3 × 2^{6} = 192`; L3 ends glue, 7 pieces → 6, "66"; L4 `192 − 66 = ?`;
  L5 `126` green, chime.
- recap: L1 card "row − matching ends". L2 SignOff "May your neighbors never clash!".

## As built (where it differs from the plan above)
- asked: hexagon left, full question card and choices right, one chip below; L3 two small hexagons, "not the same". No "≠" in question L3.
- sol2-row: the cut runs down the 6–1 border, triangles 1..6 fly one by one into a strip of equilateral triangles; a dashed hexagon stays behind.
- sol2-glue: L1 the same coloring as hexagon (left) and strip (right), chip "they share a border"; L2 6 slides under the strip onto 1 ("1=6").
- sol2-chain: rows read "ring(4) = 24 − 6 = 18" with `row(4)` above. traps L5: "triangle 6: 2 choices, when 1 and 5 match".
- variant-answer: 7-gon → strip of 7 → 7 slides onto 1 → ring of 6 ("1=7"). recap L2: "Draw a hexagon", then SignOff at "May".

## Traps
- 96 (D): counted as a row, 6 may match 1. 192 (E): 3 × 2⁶, one doubling too many.
- 64 (B): 2 choices for all six. 48 (A): the last triangle always 1 choice; it has 2 when 1 and 5 match.

## Thumb
Hook "What Goes Here?" (chip "AMC 8 Practice"). Figure: the hexagon, triangle 1 red, 2 blue, 4 green, the rest white with "?".
Not the parent's hats or its hook. No number, no odd/even marks, no full coloring.
