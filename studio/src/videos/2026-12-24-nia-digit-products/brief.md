# Build brief: 2026-12-24-nia-digit-products

Question `amc_practice_amc8_number_theory_template:c1-697` (level 4). Answer **C = 2070** (index 2). Variant (1 to 59) answer **720**.
Nearest video by wording `2026-11-30-cube-corner-products` is a different problem (NEAR); everything here is drawn new.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For each whole number from \(1\) to \(99\), Nia finds the product of its digits. For a one-digit number, the product is the number itself. What is the sum of all \(99\) products?"
Choices: A \(2025\), B \(2034\), C \(2070\), D \(2079\), E \(4050\).

## Not on screen too early
- Before sol1: no rows, no 45. 2070 as the answer not before sol1-total L4 (L3 shows `2025 + 45 = ?`; 2025 appears at L2).
- Variant: 720 not before variant-answer L3 (L2 shows `16 x 45 = ?`); 675 only on L4.

## Scenes
- **intro**: number cards stream past, 1, 2, 3 ... 99, with a "+" pile and a "?". **question**: L1 Nia's cards 1 ... 99. L2 the card `23 -> 2 x 3` is NOT shown; use blank boxes `_ x _`. L3 a one-digit card maps to itself. L4 "sum = ?". L5 choices as read.
- **asked**: L0 `47 -> 4 x 7 = 28`. L1 `20 -> 2 x 0 = 0`, `6 -> 6`.
- **sol1-rows**: 10-column grid, columns 0-9, rows by front digit. L0 the empty grid. L1 first row 1-9. L2 pair arcs, `4 x 10 + 5 = 45`. L3 the twenties row 2x0 ... 2x9. L4 pull the 2 out: `2 x (0 + 1 + ... + 9)`. L5 `2 x 45`.
- **sol1-total**: L0 row tags `1 x 45`, `3 x 45`, `9 x 45`, others fade in unsaid. L1 `1 + 2 + ... + 9 = 45` forty-fives. L2 `45 x 45 = 2025`. L3 `2025 + 45 = ?`. L4 `2070`, C green.
- **sol2**: L0 `6 = 1 x 6`. L1 front digit 1 slides before every one-digit card. L2 front digits `1 + (1 + 2 + ... + 9) = 46`. L3 `46 x 45`, one big rectangle 46 by 45. L4 split `40 x 45 = 1800`, `6 x 45 = 270`. L5 `= 2070`. L6 chip "every row = a number x the same sum".
- **traps**: cards below, on the grid (missing row red, extra 9 red).
- **variant**: cards 1 ... 59. **variant-answer**: L0 `1 x 45`. L1 `1 + 2 + 3 + 4 + 5 = 15`. L2 `15 + 1 = 16`, `16 x 45 = ?`. L3 `720`. L4 `15 x 45 = 675`, first row red.
- **recap**: L0 a front digit pulled out of its row. L1 a stack of 45 tiles. L2 `<SignOff text="Bye for now!" />`.

## Traps in one line each
A 2025: one-digit numbers left out · B 2034: only the 9 added back (`2025 + 9`) · D 2079: one-digit 9 counted twice (`2070 + 9`) · E 4050: two-digit products twice, one-digit left out (`2 x 2025`).

## Thumb
Chip "AMC 8 Practice", hook **"99 Little Products"** ("Products" red). Figure: cards `47 -> 4 x 7` and `20 -> 2 x 0` flying into a "+" pile with "?". No 45, no grid.

## As built
Pause card also shows `6 -> 6`. Recap tiles: eight 45s and "…". Grid (rows 1–9, 10s–90s, columns 0–9, cells `r×c`) stays on screen through sol1-rows, sol1-total and sol2 (until "whole sum"), then a 46 x 45 rectangle (45 wide, split 40 + 6). Right panel at x 1310. Traps: grid left, four cards right (strike on the chip at the end of each line). Variant answer: six row tags `n × 45` instead of the grid. Voice rewording: sol1-total L0 and variant-answer L0 ("a single forty-five"; "forty-five" after "one" was heard as 145).
