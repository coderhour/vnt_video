# Brief: 2026-12-24-ring-grid-three-colors

Question `amc_practice_amc8_counting_template:c1-743`. Answer **258, choice E (index 4)**. Variant answer **240**.
Parent `2026-10-30-grid-coloring` (listed as TWIN, but there the center is RED, so its edges are only blue or green and its answer is 82).
Here the center is blank and rules nothing out: the parent's argument does **not** carry over. Reuse only its grid drawing and
color swatches; the scenes are new. Lines are 1-based within each scene.

Prompt (verbatim): "In the \(3 \times 3\) grid shown, the shaded center square is left blank. Each of the other \(8\) squares is colored red,
blue or green. Squares that share a side must be different colors. Not every color has to be used. How many colorings are there?"
Choices A–E: 126, 128, 192, 256, 258. Bank figure: 3 × 3 grid, center square grey.

## Shared visuals
- `Grid`: 3 × 3 squares, center light grey and always empty. Colors red, blue, green, each with a letter R / B / G ≥ 48 px (color-blind safe).
- Ring order (walk): top left, top middle, top right, right middle, bottom right, bottom middle, bottom left, left middle. The cut is
  between left middle (8th) and top left (1st).
- Climb table: columns "ring", "rows", "minus", "colorings":
  3: 6 · 4: 24 − 6 = 18 · 5: 48 − 18 = 30 · 6: 96 − 30 = 66 · 7: 192 − 66 = 126 · 8: 384 − 126 = 258.

## Not on screen too early
- 384 not before sol1-cut L4; 126 as a result not before sol1-climb L5; 258 and ✓ on chip E not before sol1-reveal L2.
- No ring arrow, unrolled row or word "ring" before asked L1 (there: only a finger dot walking round the squares).
- Any full coloring shown before the pause must be legal, for example R B G R B G R B in ring order.
- Variant: 324, 24, 108, 84 and 240 only in variant-answer.

## Scenes
- **intro** L1: grid pops in, center stays grey, the other squares flicker through colors, "?".
- **question** L1: full card + choice row by frame 240, grid beside it. L2 center pulses. L3 swatches R, B, G. L4 a shared side with two equal
  colors gets a red mark, then is fixed. L5 "How many?".
- **asked** L1: a dot walks round the 8 squares; one square's two neighbors light up. L2: a coloring and its quarter-turn, "≠".
- **try1**: pause card with the blank grid, 5 s.
- **sol1-cut** L1: ring outline, last and first squares touch. L2: cut between left middle and top left, unroll into a row of 8.
  L3: "3" on square one, "2" on each other. L4: 3 × 2⁷ = 384.
- **sol1-glue** L1: a row with both ends red bends round and the ends clash. L2: the two red ends merge into one square. L3: 7 squares close into
  a ring; the merged square splits back. L4: rule card "ring = rows − ring one smaller".
- **sol1-climb** L1: triangle of 3 touching squares, 3 × 2 × 1 = 6. L2–L5: one table row per line, with a small ring of 4, 5, 6, 7.
- **sol1-reveal** L1: 384 − 126. L2: 258, ✓ on chip E, chime at line end.
- **sol2-match** L1: left middle and right middle outlined; top row and bottom row in two tints. L2: left R, right R, top middle R: corners B/G
  each, 2 × 2 = 4. L3: top middle B with G corners, top middle G with B corners: 4 + 1 + 1 = 6. L4: 3 × 6 × 6 = 108.
- **sol2-differ** L1: left R, right B, top middle R: left corner B/G, right corner G: 2. L2: top middle B: 2; top middle G: 1; 2 + 2 + 1 = 5.
  L3: 3 × 2 = 6 pairs, 6 × 5 × 5 = 150. L4: 108 + 150 = 258. L5: "when to use" note.
- **traps** L1 card A. L2 card C. L3–L4 card B. L5–L6 card D.
- **variant** L1: five stones round a pond, four swatches (red, blue, green, yellow). L2: rule and "?". No choices. **try2**: pause card, 5 s.
- **variant-answer** L1: ring cut into a row of 5: 4, 3, 3, 3, 3. L2: 4 × 3⁴ = 324. L3: 4 × 3 × 2 = 24. L4: 4 × 3 × 3 × 3 = 108, then 108 − 24 = 84. L5: 324 − 84. L6: 240, chime.
- **recap** L1: ring → row, matching ends crossed out. L2: SignOff "Happy coloring!".

## Traps
- A 126: the rows whose ends match, the ones to take away (bank note). C 192: one of the eight squares left out, 3 × 2⁶ (bank note).
- B 128: what you'd get if you forgot the first square's three colors, 2⁷.
- D 256: what you'd get if you gave all eight squares two choices, 2⁸.

## Thumb
Hook "Neighbors Can't Match". Blank grid, grey center, two or three legal colored squares, no choices, no 258.
