# Build brief: 2026-12-24-five-slice-circle-colors

AMC 8-style, question `amc_practice_amc8_counting_template:c1-730` (difficulty 5). Answer **30** (choice A, index 0).
Variant (same circle, 4 colors, every color used at least once) answer **120**.
Parent slug: `2026-12-01-round-table-hats` (TWIN: 6 seats, 3 colors; its sol2 chain passes through this case).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "A circle is cut into \(5\) equal parts, as shown. Each part is colored red, yellow or blue. Regions that share a
border must be different colors. Regions that meet at only one point may be the same color. Not every color has to be used.
How many colorings are there?"
Choices: A 30, B 32, C 48, D 96, E 243.

## Not on screen before its line
- 30, ✓ on A, "= 30": sol1-total L2. "2 + 2 + 1": sol1-split L2. "× 2 ways": sol1-build L4.
- Cut / row / glue pictures: sol2. "48 − 18 = 30": sol2-chain L4.
- Before the pause: no color counts per part, no "row", no lonely part highlighted. The intro may show uncolored slices only.
- 120: variant-answer L6. "5 pairs": L3. The variant cards show only the variant question.

## Shared visual (replaces the parent's table and hats)
The bank SVG: circle center (110,110) r 90, border lines at 0°, 72°, 144°, 216°, 288° clockwise from the top. Scale ×3.1 → r 280 at
(560, 470); small copy r 210 at (420, 470) in solution scenes, equations at x 820–1880. Part k = the sector from 72°(k−1) to 72°k.
No part numbers in the bank figure: don't number the parts. Puzzle colors red `#f2555a`, yellow `#f5b82e`, blue `#4a7cf6`, plus green
`#2fb36b` in the variant; a small letter R/Y/B/G in each colored part. No lengths; parts truly equal, nothing to draw off-scale.
Row strip (sol2): five touching squares 150 px centred on (900, 320). One helper, `band`, draws circle and row: the circle opens at the
top border and bends straight; in the glue scene five pieces of 90° each lay the last end exactly on the first (circle of four).

## Scenes (parent scene → change)
- intro → big empty circle, three crayons (red, yellow, blue) beside it.
- question → parent card + choice row. L2 parts pulse; L3 three swatches, one border glows "≠"; L4 the center point glows; L5 pulse choices.
- asked L1: one part violet, its two side borders glow. L2: the two parts it meets only at the center get "may match". L3: a colored
  circle and the same one turned by one part, "2 different colorings".
- try1 → PauseCard with card and choices.
- sol1-twice (new): L1 "red: how many?". L2 an arrow runs clockwise; one part red, the next one marked "not red". L3 try three reds on a
  straight track R – R – R – (6 boxes), "needs 6, we have 5" ✗ (never paint an invalid circle). L4 chip "each color ≤ 2 times".
- sol1-split (new): L1 `2 + 2 = 4`, "4 < 5"; L2 `2 + 2 + 1 = 5`, the 1 circled, tag "lonely".
- sol1-build (new): L1 the "lonely" marker steps through all 5 parts, "5"; L2 it cycles red/yellow/blue, "3", stays red; L3 the other four
  parts outlined as an arc; L4 fill Y B Y B, then B Y B Y, "2".
- sol1-total → parent TotalScene: L1 `5 × 3 × 2 = ?`; L2 `= 30`, chip A green ✓, chime at line end.
- sol2-row → parent RowScene, 5 pieces: L1 cut and unroll; L2 "3 2 2 2 2"; L3 `3 × 2^{4} = 48`.
- sol2-glue → parent GlueScene: L1 row R B Y B R, red ends, ✗; L2 the row curls until the two red ends lie on each other, circle of four R B Y B; L3 "row(5) − circle(4)".
- sol2-chain → parent ChainScene, stop at five: L1 `3 × 2 × 1 = 6`; L2 `3 × 2^{3} = 24`, `24 − 6 = 18`; L3 `48 − 18 = ?` with "rows of 5 − circles of 4" under it; L4 `30` green.
- sol2-when → parent WhenScene, pills "more parts" / "more colors".
- traps → parent TrapsScene cards. L1 C `3 × 2^{4} = 48`, ends may match. L2 E `3^{5} = 243`. L3–L4 B `2^{5} = 32`, first factor red
  ("really 3"), last part with both its sides marked red. L5 D `3 × 2^{5} = 96`, a row of six boxes, the sixth struck.
- variant → the same circle, four swatches, "use all 4". try2 → PauseCard.
- variant-answer: L1 `2 + 1 + 1 + 1 = 5`; L2 one part and its two far parts linked, `5 × 2 = 10`; L3 `10 ÷ 2 = 5`; L4 color of the matching pair "4",
  then `3 × 2 × 1 = 6` on the last three parts; L5 `5 × 4 × 6 = ?`; L6 `120` green, chime.
- recap: L1 card "2 + 2 + 1". L2 SignOff "Enjoy every slice!".

## Traps
- 48 (C): counted as a row, ends may match. 243 (E): no border rule, 3⁵.
- 32 (B): 2 choices for all five parts. 96 (D): 3 × 2⁵, a row of six parts.

## Thumb
Hook "No Matching Neighbors" (the title already says "3 Crayons") (chip "AMC 8 Practice"). Figure: the five-part circle, two touching parts colored red and blue, the others white
with "?", three crayons. No number, no lonely marker, no full coloring, no hats.
