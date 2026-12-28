# Build brief: 2026-12-24-two-by-three-chance-coloring

AMC 8-style, question `amc_practice_amc8_counting_template:c1-739` (difficulty 5). Answer **2/27** (choice B, index 1).
Variant (same colors and rule, 2-by-5 grid) answer **2/243**.
Parent slug: `2026-12-14-two-by-three-colors` (TWIN: it asks for the count, 54, with red / blue / YELLOW; here GREEN, and a probability).
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "Each square of a \(2 \times 3\) grid is colored red, blue or green at random, each equally likely. What is the
probability that no two squares that share a side are the same color?"
Choices: A 1/27, B 2/27, C 1/9, D 4/27, E 2/9 (KaTeX `\frac`, digits ≥ 48 px).

## Not on screen before its line
- 2/27 (outside the choice row), ✓ on B: sol1-total L3. 54 and 54/729: sol1-total L1. 729: sol1-all L2. "6 ways": sol1-first L3.
  "3 fit": sol1-next L6.
- Before the pause: no column build, no 3⁶, no counts. The chances 2/3 and 1/3: sol2. 2/243, 243: variant-answer L2–L3.

## Colors
As the parent, with every yellow → green `#2fb36b`: puzzle red `#e8505b`, blue `#3b82f6`; letters R / B / G in the squares.
UI success green `#21c45d` only for ticks, outlines and text, never as a square's fill.
Board as in the parent: equal unit squares, no lengths, nothing to draw off-scale.

## Scenes (parent scene → change)
- intro → parent hero board without Walt and his bubble. Squares fill one by one at random: top R B B, bottom G R B (neighbors match in two
  places, so it isn't a good one; no ✗), then clear to "?". No number.
- question → parent card and chips with the new prompt and choices. L2 rows, then columns pulse; L3 three swatches, each "equally likely"
  (tiny 3-part spinner); L4 one shared side glows "≠"; L5 pulse each choice.
- asked, try1 → parent scenes, green for yellow; asked also shows the question card and the choices.
- sol1-all (new): L1 board with a 3 in each square, `3 × 3 × 3 × 3 × 3 × 3 = 3^{6}`; L2 `3^{6} = 729`, fraction frame "good colorings / 729".
- sol1-first → parent, L1 has no "Welcome back" and a big centered board. Six first columns RB RG BR BG GR GB, `3 × 2 = 6`.
- sol1-next → parent, Y → G: L3 blue / green; L4 red / green; L5 `2 × 2 = 4`, G over G gets ✗; L6 B/R, B/G, G/R stay, "3 fit".
- sol1-always → parent: other column blue over green → G/B, G/R, R/B; L2 third column "3".
- sol1-total → L1 `6 × 3 × 3 = 54`, then `\frac{54}{729}`; L2 "÷ 27" on top and bottom; L3 `\frac{2}{27}` green, chip B ✓, chime at line end.
- sol2 (new; not the parent's top-row method): board at the top, one fraction under each column. L1 board. L2 all 9 pairs as a 3 × 3 tray
  of mini-columns, `3 × 3 = 9`. L3 the 3 same-color pairs dim, `\frac{6}{9} = \frac{2}{3}` under column 1. L4 column 1 = R/B, 3 of the
  9 stay (B/R, B/G, G/R), `\frac{3}{9} = \frac{1}{3}` under column 2. L5 `\frac{1}{3}` under column 3.
  L6 `\frac{2}{3} × \frac{1}{3} × \frac{1}{3}`. L7 `\frac{2}{27}` green. L8 pill "Same chance at every new step".
- traps → parent card layout, board with fractions under the columns. L1 E `\frac{2}{3} × \frac{1}{3} = \frac{2}{9}`, column 3 dimmed.
  L2 C `\frac{1}{3} × \frac{1}{3} = \frac{1}{9}`, column 1 dimmed; L3 column 1 as R/R with ✗. L4 A `\frac{1}{3} × \frac{1}{3} × \frac{1}{3} = \frac{1}{27}`,
  first factor red; L5 "6 of 9, not 3 of 9". L6 D `\frac{2}{3} × \frac{1}{3} × \frac{2}{3} = \frac{4}{27}`, last factor red,
  column 3 = B/G; L7 the side between columns 2 and 3 glows, "Blue touches blue", "3 of 9 pairs work, not 6 of 9" (L7 starts with "6 of 9 pairs are fine inside").
- variant → parent card with a 2×5 empty board. try2 → same card + countdown, no choices.
- variant-answer: L1 `\frac{2}{3}` under column 1, `\frac{1}{3}` under columns 2–5; L2 `3 × 3 × 3 × 3 × 3 = 243`, `\frac{2 × 1 × 1 × 1 × 1}{243}`
  without a result; L3 `\frac{2}{243}` green, chime.
- recap: L1 card "good ÷ all, one column at a time". L2 SignOff "Good luck!".

## Traps
- 2/9 (E): stopped after two columns. 1/9 (C): first column left out. 1/27 (A): first column given 1/3.
- 4/27 (D): last column only checked inside itself (6 of 9 pairs), not against its neighbor.

## Thumb
Hook "Pure Luck?" (chip "AMC 8 Practice"). Figure: the 2×3 board, top row R B "?", bottom row all "?", a die beside it.
Not the parent's "Is It 96?". No number, no fraction, no fully colored board.
