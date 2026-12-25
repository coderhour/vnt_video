# Build brief: 2026-12-24-counting-list-restarts

Question `amc_practice_amc8_arithmetic_template:c1-926` (difficulty 4), badge "AMC 8-style · Level 4". NEAR: no parent scene is reused.
`narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based within a scene.
**Answer 500 (Choice C, index 2). Variant answer 130.**
Prompt (verbatim): "Noah writes \(1\), then \(1, 2\), then \(1, 2, 3\), then \(1, 2, 3, 4\), and so on, all in one list: \(1, 1, 2, 1, 2, 3, 1, 2, 3, 4, \ldots\) What is the sum of the first \(100\) numbers in his list?"
Choices A–E: 455, 495, 500, 510, 560.

## Visual system
Number tiles. The list as one long tape, then cut into runs stacked as left-aligned rows (a staircase): row k = 1…k. Full runs teal `#0cc281`, the unfinished run 14 (1–9) violet `#7b61ff`.

## Must not be on screen early
- Before the pause: the tape and runs 1–4 only. No "13 runs", 91, 9 left, no staircase to row 14.
- 500 as a result / ✓ on C: only from sol1-answer L3. 390 and 110: sol2 L4 and L6.
- Variant: 36, 4 left, 120, 130 only at their variant-answer lines.

## Scenes
- intro: the tape 1 1 2 1 2 3 1 2 3 4 … sliding, the 1s blink "starts over", tag "first 100 numbers".
- question: full prompt + choices from L1; L2 writes 1 | 1 2 | 1 2 3 | 1 2 3 4 group by group. L5 choices pulse.
- asked: L1 brackets "run 1, run 2, run 3"; L2 counter "100 numbers, stop".
- sol1-where: staircase grows, counter 1 + 2 + 3 + …; L3 13 × 14 / 2 = 91; L4 91 + 14 = 105 red ✗; violet row 1–9 with "9 more".
- sol1-sums: a sum tag at the end of each row (L1: 1 3 6 10 15 21 28; L2: 36 45 55 66 78 91). L3 pairs 1+3=4, 6+10=16, 15+21=36; L4 28+36=64, 45+55=100, 66+78=144; L5 sum 364, + 91 = 455.
- sol1-answer: L1 1 + … + 9 = 45; L2 455 + 45 = ?; L3 500, C green.
- sol2: same staircase read by COLUMNS: heights 14, 13, 12, 11, 10, 9, 8, 7, 6 | 4, 3, 2, 1. L4 column totals (count × number: 14 × 1, 13 × 2, …) 14, 26, 36, 44, 50, 54, 56, 56, 54 → 390. L5–L6 totals 40, 33, 24, 13 → 110. L7 390 + 110 = 500.
- traps: red cards A (violet row missing, 455), B (5 missing in the violet row, 495), D (a 10 added, "101 numbers", 510), E (row 14 finished, "105 numbers", 560).
- variant: tape with "first 40 numbers". No choices.
- variant-answer: 8 rows + violet 1 2 3 4; L1 36 + 4 = 40; L2 4 + 16 + 36 + 64 = 120; L3 + 10 = ?; L4 130.
- recap: L1 staircase with "full runs + the rest"; L2 counter; L3 SignOff "Happy counting!"

## Thumb
Hook "It keeps restarting!" with the tape 1 | 1 2 | 1 2 3 | 1 2 3 4 …. No 13, no 91, no 500.
