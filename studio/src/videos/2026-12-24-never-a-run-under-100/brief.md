# Brief: 2026-12-24-never-a-run-under-100
Question `amc_practice_amc8_number_theory_template:c1-911`. Answer **7, choice C (index 2)**: 1, 2, 4, 8, 16, 32, 64. Variant (less than 1000) answer **10**.
Parent `2026-10-30-consecutive-sums` (TWIN of its variant). **The parent counts the numbers that CAN be built from 1 to 50; we count those that CANNOT, under 100.**
So nothing is subtracted from a total here: delete "50 − 6", 44 as an answer and 93. Lines are 1-based within each scene.
Prompt (verbatim): "How many positive integers less than \(100\) cannot be written as the sum of two or more consecutive positive integers?"
Choices A–E: 5, 6, 7, 8, 9. No bank figure.

## The board: **99** cells (rows of 10, last row 91–99, no cell 100). New cells per run length
- 2: all odd numbers 3…99 · 3: even multiples of 3, 6…96 · 4: 10, 14, 22, 26, 34, 38, 46, 50, 58, 62, 70, 74, 82, 86, 94, 98
- 5: 20, 40, 80 · 6: none · 7: 28, 56 · 8: 44, 52, 68, 76, 92 · 9, 10: none · 11: 88 · 12, 13: none · 14: smallest is 105, off the board
- Dark at the end: 1, 2, 4, 8, 16, 32, 64.

## Not on screen too early
- No counter of dark cells. 7 as a count and ✓ on chip C: board2 L7. Dark cells get no highlight before board2 L6 (board L7 may outline all dark cells of that moment).
- "powers of 2" / "odd factor": not before blocks / rule. Variant: 128, 256, 512 and 10 as a count only in variant-answer.

## Scenes
- **intro**: loose number tiles; two neighbour tiles try to click under an empty frame "?" and slide apart. No number in the frame.
- **question**: card + chips A 5 · B 6 · C 7 · D 8 · E 9 up by frame 240. L2 mark "less than 100" and "cannot". L3 mark "two or more consecutive positive". L4 chips pulse.
- **asked** (parent `asked`) L1 tiles 4, 5, 6. L2 a lone 5 crossed out. L3 0 and −1 crossed out. L4 (new) "cannot" underlined in red.
- **try1**: pause card, 5 s countdown.
- **board** (parent `board`, 99 cells): L1 empty board. L2 1 + 2 = 3, 2 + 3 = 5. L3 odd + even = odd. L4 odd cells light. L5 multiples of 3 from 6. L6 10, 14, …, 98.
  L7 outline what is dark: 1, 2 and 4, 8, 16, 20, 28, 32, 40, 44, 52, 56, 64, 68, 76, 80, 88, 92.
- **board2** (parent `board2`): L1 length 5 steps 15, 20, 25, …, new cells 20, 40, 80 light. L2 length 7 from 28. L3 length 8 from 36. L4 length 11 from 66; `3 + 4 + … + 13 = 88`.
  L5 note "6, 9, 10, 12, 13: nothing new", then `1 + … + 14 = 105` past the edge. L6 the seven dark cells pulse as said. L7 "7 numbers", ✓ on chip C, chime at line end.
- **blocks** (parent `blocks` without its last line; "seven" for "six"): L1 the seven tiles, "Why do these fail?". L2–L4 stacks 4, 5, 6 level to 5, 5, 5; 3 × 5 = 15. L5–L6 stacks 2, 3, 4, 5; pairs 2 + 5 and 3 + 4,
  both 7. L7 odd + even = odd.
- **rule** (parent `rule`, shorter): L1 cards "odd length", "odd pair sum". L2 2, 4, 8, 16, 32, 64 as products of 2s, 1 as "no 2s"; "only odd factor: 1". L3 "odd factor > 1 → build a run".
  L4 18 = 3 × 6 → 5 + 6 + 7. L5 44 = 4 × 11, a run starting at −1, crossed out. L6–L7 pairs 2 + 9, 3 + 8, 4 + 7, 5 + 6. L8 the seven fails, "7 numbers".
- **traps**: L1 A: 1 and 2 missing from the list, "1 + 2 = 3 is the smallest run". L2 B: 1 missing. L3 D: 64 → 128 struck, "over 100". L4 E: two empty slots with ✗.
- **variant**: card "How many positive integers less than 1000 cannot be written as the sum of two or more consecutive positive integers?". **try2**: pause card, 5 s.
- **variant-answer**: L1 the seven tiles, ×2 arrow from 64. L2 128, 256, 512; small note 1024 struck. L3 `7 + 3`. L4 "10 numbers", chime.
- **recap**: L1 "run's total → odd factor > 1", power of 2 crossed out. L2 SignOff "Catch you next time!".

## Traps (the bank gives no notes)
A 5: forgot 1 and 2 · B 6: forgot 1 · D 8: let in 128 · E 9: no natural slip, so the line shows why nothing else can fail.

## Off-scale
No measured figure.

## Thumb
Hook "Unbuildable Numbers". Two neighbour tiles with a crack between them under an empty frame "?". No board, no power of 2 shown, no count.

## As built
- No bank figure, so the pause cards show the example run 4 + 5 + 6 = 15 with the question (and choices in try1).
- Old panels stay into the next line until its first picture (board2, blocks, rule, traps), so a spoken result is up for about 2 s.
- rule L1 cards are written as sums: 4 + 5 + 6 = 3 × 5 and 2 + 3 + 4 + 5 = 2 × 7. recap L2 shows 13 = ? + ? before the SignOff.
- intro and Thumb tiles are 12 and 13.
- Unlit board cells are dark slate, so "light up" and "still dark" are true on screen. The intro "?" frame turns red, the 12 and 13 tiles stay green (12 + 13 is a fine run).
- rule L3 shows 6 = 2 × 3, 20 = 4 × 5, 28 = 4 × 7 (odd factor in violet) until 18 is said.
