# Build brief: 2026-12-24-first-thirty-equal-steps

Question `amc_practice_amc8_arithmetic_template:c1-848` (Level 4). Answer **900** (index 3, choice D). Variant (50, 175) answer **375**.
Parent: 2026-11-29-step-lists-to-100 (NEAR: only stock lines and layout ideas; all figures are new).

Prompt (verbatim): In a list of numbers, each number is the same amount more than the one before. The first 10 numbers add up to \(100\), and the first 20 numbers add up to \(400\). What is the sum of the first 30 numbers?
Choices A-E: 600, 700, 800, 900, 1200

## Global
- Badge "AMC 8-style · Level 4". Prompt card and all five choices visible from question L2 on. App-only; `caption_digits` on, plus the `captions` map.
- Numbers on screen as they are spoken, >= 48 px; one equation per row, never chained. Traps red #ef4343, correct green #21c45d, accent purple #7b61ff.
- Line numbers are 1-based inside each scene. try1 / try2: PauseCard with a 5 s countdown, question still visible, no hint.
- The answer tile turns green only on the reveal line; chime at the end of that line.

## Not before
- No block split and no "300" before sol1-blocks L3; no 500 before sol1-third L2; 900 only on sol1-third L4.
- The list's own numbers (1, 3, 5 ...) not before sol2 L5. Variant: 375 only on variant-answer L5.
## Figure before the pause
A row of 30 blank tiles, equal heights (no staircase to measure: it would show the block totals). Brace over the first 10 = 100, brace over the first 20 = 400, brace over all 30 = "?". Both braces start at tile 1.
## Scenes
- intro: the three braces appear in turn: 100, 400, "?".
- question: L2 arrows "+ same amount" between tiles; L3 braces 100 and 400; L4 "?" brace; L5 choices.
- asked: L1 "first number ?" and "step ?" tags. L2 the 100 brace glows inside the 400 brace.
- sol1-blocks: L1 the row cuts into three rows of 10, stacked. L2 row 1 = 100. L3 `400 - 100 = 300` beside row 2. L4 column 1: arrow from tile 1 to tile 11, "+ 10 steps". L5 the same arrow from tile 2 to tile 12, then all ten columns. L6 the same ten arrows from row 2 to row 3.
- sol1-third: L1 `300 - 100 = 200`. L2 `300 + 200 = 500`. L3 `100 + 300 + 500`. L4 `= 900`, tile D green.
- sol2: L1 "block 2 - block 1 = 200". L2 `200 / 10 = 20`, `20 / 10 = 2` (step). L3 row 1 as first + 0, 1, 2 ... 9 steps. L4 `0 + 1 + ... + 9 = 45`, `45 x 2 = 90`. L5 `100 - 90 = 10`, `10 / 10 = 1`. L6 tiles fill 1, 3, 5, 7 ...; last tile `1 + 29 x 2 = 59`. L7 arcs `1 + 59 = 60`, `3 + 57 = 60`. L8 `15 x 60 = 900`.
- traps (cards):
  - A 600 (L1-L2): `400 / 20 = 20`, `20 x 30 = 600`; row 3 tiles are all above 20 (smallest is 41).
  - B 700 (L3): `400 + 300`; that repeats block 2.
  - C 800 (L4): `2 x 400`; leaves only 400 for block 3, which is 500.
  - E 1200 (L5): `3 x 400`; 400 already covers blocks 1 and 2.
- variant: 15 blank tiles, braces 5 -> 50, 10 -> 175, 15 -> "?".
- variant-answer: three rows of 5. L1 50. L2 `175 - 50 = 125`. L3 `125 - 50 = 75`, `125 + 75 = 200`. L4 `175 + 200`. L5 `= 375`. (The list is 4, 7, 10 ...; not spoken, keep it off screen.)
- recap: L1 three bars growing by equal jumps, no numbers. L2 running totals -> subtract -> blocks. L3 SignOff "Keep climbing!".
## Thumb
Hook "Sum of 30?". Two braces, "10 numbers: 100" and "20 numbers: 400", and a third "?" brace. No blocks 300 or 500, no odd numbers.
