# Build brief: 2026-12-28-square-products-ordered-to-30

Question `amc_practice_amc10_number_theory_template:c4-039` (level 4). Answer **C = 68** (index 2). Variant (1 to 40) answer **96**.
Parent: `2026-12-21-two-picks-square` (AMC 8 probability: two DIFFERENT numbers from 1–20, answer 11/190). App-only repeat.
`narration.json` and `verify.py` are the contract. `captions` holds a few digit overrides. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line
(sol1-answer L1, variant-answer L5). The bank has no figure, so there is no scale issue.

Prompt (verbatim): "How many ordered pairs \((a,b)\) of integers with \(1\le a,b\le30\) have \(ab\) a perfect square?"
Choices: A \(55\), B \(60\), C \(68\), D \(72\), E \(90\).

## What differs from the parent
- A count of ordered pairs, not a probability: no 190, 380 or fractions anywhere. a = b is allowed, so loners count (parent: they don't).
- Group count is size x size, not n(n-1)/2: draw a small a-by-b square grid per group, NOT the parent's arcs between tiles.
- Board is 1–30. New members: 25 (leftover 1), 27 (leftover 3), 6 & 24, 7 & 28. **7 is not a loner here.** The loner example is 10.
- Solution 2, all traps, variant and recap are new. Reused word for word: name line, asked L0, both pause lines, sol1-leftover L1–L3, sol1-rule, sol1-groups L1, recap L0.

## Shared visual: tile board
30 tiles in reading order, 5 rows x 6 columns, 110 px tiles, 16 px gaps (740 x 614; full size at x 120–860, y 150–764). Light grey, `#333` numbers >= 48 px.
Group colours, from sol1-groups on: leftover 1 `#0cc281`, 2 `#7b61ff`, 3 `#f5a524`, 5 `#3aa0ff`, 6 `#e0569b`, 7 `#14b8a6`; loners stay grey.

## Not on screen too early
- Before sol1: no group colours, no "leftover", no listed square pairs except 6 x 24 (intro) and 2, 8 (asked L1).
- asked L2: show only "a = b is allowed"; no example product.
- sol1-groups shows sizes only as tiles; 25, 18, 12, 13 as pair counts only in sol1-count. 68 or a tick on C not before sol1-answer L1 (L0 shows `= ?`).
- 96 not before variant-answer L5 (L4 shows `= ?`). variant / try2 cards show no groups and no choices.

## Scenes
- **intro**: board from frame 0. L0 tiles 6 and 24 lift out, `6 x 24 = 12 x 12`. L1 the whole board glows, "How many pairs?".
- **question**: L0 full prompt card and choice row already up. L1 marks `1 <= a, b <= 30`. L2 marks "ordered pairs" and "ab a perfect square". L3 chips A–E pulse as read.
- **asked**: L0 `36 = 6 x 6`. L1 `(2, 8)` and `(8, 2)` as two cards, "2 pairs". L2 "a = b is allowed".
- **sol1-leftover**: L0 `a x b = square?`. L1 machine: a number goes in, a square block drops out, the leftover stays. L2 `18 = 9 x 2`, leftover 2. L3 `12 = 4 x 3`, leftover 3; `16 = 16 x 1`, leftover 1.
- **sol1-rule**: L0 blocks (square part)(square part) = square, the two leftovers stay. L1 "Square product <=> equal leftovers".
- **sol1-groups**: tiles fly from the board into rows, each on its spoken number. L0 1, 4, 9, 16, 25. L1 2, 8, 18. L2 3, 12, 27. L3 5, 20 / 6, 24 / 7, 28. L4 counter 17, then the 13 others (10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30) go small and faded to an "alone" shelf; 10 pulses.
- **sol1-count**: L0 a 5 x 5 grid, rows a and columns b, both labelled 1, 4, 9, 16, 25. L1 it fills, `5 x 5 = 25`. L2 two 3 x 3 grids, `9 + 9 = 18`. L3 three 2 x 2 grids, `4 + 4 + 4 = 12`. L4 `10 x 10`, thirteen single cells, `13`.
- **sol1-answer**: L0 `25 + 18 + 12 + 13 = ?`. L1 `= 68`, C green.
- **sol2**: left column = running tally, right = families. L0 `a = b`: 30. L1 `12 = 3 x 4`, `27 = 3 x 9`, so (4, 9). L2 "divide by the greatest common factor -> two squares".
  L3 family 1 : 4, all seven matches (1, 4) (2, 8) (3, 12) (4, 16) (5, 20) (6, 24) (7, 28), all in full colour. L4 tally 7; family 1 : 9 (1, 9) (2, 18) (3, 27), tally 3; then family 4 : 9 (4, 9) (8, 18) (12, 27), tally 3.
  L5 (1, 16) (1, 25) (4, 25). L6 (9, 16) (9, 25) (16, 25), tally 6.
  L7 `7 + 3 + 3 + 6 = 19`, `19 x 2 = 38`. L8 `38 + 30 = 68`. L9 "double-check your groups". In this scene call them "matches" (no order yet), never "pairs", until L7 (L0's a = b pairs are the exception).
- **traps** (red cards): L0 A, `68 - 13 = 55`. L1 `10 x 10 = 100`. L2 B, tile 25 slides to the loner shelf. L3 `4 x 4 + 1 = 17`, not 25, 8 too few. L4 D, tile 24 slides into the leftover 3 row. L5 `24 = 8 x 3` crossed, `24 = 4 x 6` ticked.
  L6 E, `30 x 3 = 90`, then the 13 loners, "1 partner each: itself". L7 49 card (not a choice, grey), (2, 8) and (8, 2) with one crossed.
- **variant**: card "How many ordered pairs (a, b) with 1 <= a, b <= 40 have ab a perfect square?".
- **variant-answer**: L0 1, 4, 9, 16, 25 + new 36, `6 x 6 = 36`. L1 2, 8, 18 + new 32, `4 x 4 = 16`; 3, 12, 27, `9`. L2 10 + new 40, with 5 & 20, 6 & 24, 7 & 28, `4 x 4 = 16`. L3 `6 + 4 + 3 + 8 = 21`, `40 - 21 = 19`. L4 `36 + 16 + 9 + 16 + 19 = ?`. L5 `= 96`.
- **recap**: L0 "equal leftovers <=> square product". L1 "size x size, plus the loners". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each (all "what you'd get if…")
A 55: loners forgotten · B 60: 25 not seen as a square, 16 + 1 in place of 25 · D 72: 24 filed under leftover 3, 16 + 1 in place of 9 + 4 · E 90: would need 3 partners for every number · 49 (not a choice): order ignored.

## Thumb
Chip "AMC 10 Practice", hook **"Match Them Up"** ("Up" red). Figure: the 1–30 board with tiles 6 and 24 lit and joined by "x". No group colours, no 68.
Title beat "How Many Pairs Multiply to a Square?" because it opens with numbers from the problem and is not the parent's wording.

## As built (differences from the plan above)
- Board 6 columns x 5 rows, 110 px big / 76 px small (x 60-566). sol1-groups rows sit at x 960 with chips at x 600; loners shelf of 13 tiles at y 704.
- sol1-count: one 5 x 5 grid on the left (a / b labels), then 3x3, 2x2 and 13 single cells stacked on the right.
- sol2: families as soft chips `(a, b)` in rows with a green count circle (7, 3, 3, 6); left column holds 30, `7+3+3+6`, `= 19`, `19 x 2 = 38`, `38 + 30 = 68`.
- traps: A/B/D/E/49 cards; trap D shows `24 = 8 x 3`, "8 is not a square", `24 = 4 x 6`, and "16 + 1, not 9 + 4: 4 too many" (no X beside the true equation).
- Line 1 of recap reworded: "multiply the size of each group by itself" (was "each group's size"; the voice dropped the 's).
