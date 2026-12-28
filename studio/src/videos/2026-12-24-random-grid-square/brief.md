# 2026-12-24-random-grid-square (amc_practice_amc8_mock_test_template:c2-584)
**Answer:** 13/63, choice C (index 2). **Variant** (grid 5 across, 4 down): 4/15.
**Parent:** 2026-11-29-even-area-rectangles (TWIN; a 4 by 4 grid, other question). **Same problem:** Example 3 of 2026-11-19-grid-rectangles (figure E3, size table).

**Prompt (verbatim):** A \(6\) by \(6\) grid of small squares is drawn. One rectangle with sides on the grid lines is picked at random, with every such rectangle equally likely. What is the probability that it is a square?
**Choices:** A \(\frac{4}{49}\), B \(\frac{1}{6}\), C \(\frac{13}{63}\), D \(\frac{11}{45}\), E \(\frac{91}{225}\)

Off-scale rule: N/A (a unit grid, no labelled lengths). Draw every cell square. Captions carry fractions as a/b; on screen use \dfrac, digits at least 48 px.
Main figure: 6 by 6 grid, cell 90, x = 180 + 90i, y = 200 + 90j (i, j = 0..6). Rows and tables on the right (x 900 to 1860).
Colours: rectangles purple #7b61ff, squares amber, widths blue brackets, correct green, traps red.

## Scenes (scene:line, lines from 0)
- intro:0 plain grid from frame 0; two rectangles trace themselves (3 wide 2 tall, then 2 by 2), each with a "?" tag. No counts.
- question: grid left, prompt card and the 5 choice chips from :0. :1 grid pulses; :2 highlight "every such rectangle equally likely"; :3 chips sweep, none singled out.
- asked:0 a 1 by 1, a 4 wide 2 tall, a 3 by 3, then the whole grid outline in turn. :1 goal card "squares / all rectangles" (words only).
- try1:0 pause card, 5 s, prompt and choices visible, plain grid.
- sol1-widths (parent scene sol1-widths, 6 lines, widths 6 to 1): :0 bracket over the top edge; :1 the 7 upright lines glow, two turn purple;
  :2 table width 6: 1, width 5: 2 with the bracket stepping, then rows 4: 3, 3: 4, 2: 5, 1: 6 fill in on "each step down"; :3 1+2+3+4+5+6 = 21;
  :4 the same table turned to the left edge for heights, 21; :5 21 × 21 = 441.
- sol1-squares: :0 an amber 1 by 1 steps along the top row (6) and down the left column (6): 6 × 6 = 36; :1 a 2 by 2: 5 × 5 = 25;
  :2 rows 3 by 3: 16, 4 by 4: 9, 5 by 5: 4, 6 by 6: 1 (outlines the grid); :3 36 + 25 + 16 + 9 + 4 + 1 = 91.
- sol1-answer: :0 91/441; :1 ÷ 7 arrows top and bottom, no result; :2 REVEAL 13/63, chip C green, chime at line end.
- sol2 (new): :0 header "width first, then does the height match?"; :1 the 7 upright lines, numbered 1 to 7 by small dots; :2 arcs from one line to the other 6,
  7 × 6 = 42, 42 ÷ 2 = 21 pairs; :3 the 6 next-door arcs light: P(width 1) = 6/21; :4 6/21 × 6/21 = 36/441;
  :5 the 5 arcs two apart light: 5/21 × 5/21 = 25/441; :6 table of tops 36, 25, 16, 9, 4, 1, sum 91, then 91/441 = 13/63 (tick); :7 "when to use" pill.
- traps (parent card layout): :0 and :1 A, only the 1 by 1 row lit, 36/441 = 4/49, then the other five rows flash "forgot these";
  :2 B, six equal bars for widths 1 to 6, 6 matches of 36 = 1/6; :3 bars redrawn 6, 5, 4, 3, 2, 1;
  :4 and :5 D, a 5 by 5 grid (6 lines each way), 55/225 = 11/45; :6 and :7 E, 91 under a 6 by 6 grid over 225 under a 5 by 5 grid, "mixed up".
- variant: :0 plain grid 5 across, 4 down (cell 100); :1 card with the question. try2:0 pause, 5 s. No counts.
- variant-answer: :0 1+2+3+4+5 = 15, 1+2+3+4 = 10; :1 15 × 10 = 150; :2 1 by 1: 5 × 4 = 20, 2 by 2: 4 × 3 = 12; :3 3 by 3: 3 × 2 = 6, 4 by 4: 2 × 1 = 2;
  :4 a ghost 5 by 5 sticks out below the grid (red), 20 + 12 + 6 + 2 = 40; :5 40/150, ÷ 10, no result; :6 REVEAL 4/15, chime.
- recap: :0 card "squares / all rectangles"; :1 two cards "pairs of lines", "size by size"; :2 SignOff text "Happy square spotting!".

## Traps
- A 4/49: counts only the 1 by 1 squares, 36/441.
- B 1/6: treats all six widths and all six heights as equally likely.
- D 11/45: uses six lines each way, which is a 5 by 5 grid, 55/225.
- E 91/225: the 91 squares of the 6 by 6 grid over the 225 rectangles of the 5 by 5 grid.

## Not on screen early
- Line counts, 21, 441 before sol1-widths; 36 to 91 before sol1-squares; 13/63 outside the choice row, and any tick on C, before sol1-answer:2.
- 150, 40, 40/150 before variant-answer:1, :4, :5; 4/15 before variant-answer:6.

## Thumb
Hook "All Sides Equal?"; chip "AMC 8 Practice"; the plain 6 by 6 grid with one long purple rectangle (4 by 2) and one amber 3 by 3, each tagged "?". No numbers, no line dots, no fraction.

## As built (differs from the plan above)
- Grid positions: intro x 240, y 140, cell 112; question/asked x 90, y 400, cell 70 (full-width prompt card above, choices right); sol1 y 250/230, cell 90; sol2 x 160, y 330, cell 80 (arcs above the grid).
- sol1-widths: the brackets for widths 6 and 5 step in :2, the ones for 4 to 1 step in :3 while each row is lit; in :4 the table turns into "height" rows and the brackets sit on both edges.
- sol1-squares and variant-answer: a dot marks the centre of every spot, so the dots fill to 36, 25, 16, 9, 4, 1.
- sol2:6 shows the sum as one fraction (36 + 25 + 16 + 9 + 4 + 1 over 441), not a table; the matching arcs and square light on each number.
- traps: one full-width card per choice, A, B, D, E in turn. variant-answer:5 and :6 reuse the sol1-answer layout.
- After review: sol2 keeps "21 pairs" until the 6/21 row and the products until the sum starts; trap B shows the width axis at once, equal bars from "if", and 6 square sizes over 6 × 6 sizes; trap D lights 6 lines both ways and shows 25 + 16 + 9 + 4 + 1 = 55 and 15 × 15 = 225; asked:0 order is 4 by 2, 1 by 1, 3 by 3, whole grid.
