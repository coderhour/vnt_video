# Build brief: 2026-12-24-divisors-total-91

Question `amc_practice_amc8_number_theory_template:c1-226` (difficulty 4), badge "AMC 8-style · Level 4". NEAR: no parent scene is reused.
`narration.json` and `verify.py` are the contract. Line numbers (L1…) are 1-based within a scene.
**Answer 36 (Choice C, index 2). Variant answer 72.**
Prompt (verbatim): "A number has no prime factors other than \(2\) and \(3\), and the sum of all its positive divisors is \(91\). What is the number?"
Choices A–E: 18, 24, 36, 48, 54.

## Visual system
Divisor grid of number tiles: columns = powers of 2, rows = powers of 3. Twos teal `#0cc281`, threes violet `#7b61ff`. "Totals" as tiles in two shelves (twos shelf, threes shelf).

## Must not be on screen early
- Before the pause: no grid, no divisors of any choice, no 7 × 13.
- 36 as a result / ✓ on C: only from sol1-answer L2. The 3 × 3 grid of 36's divisors must not appear before that line (show it there: 1 2 4 / 3 6 12 / 9 18 36, total 91).
- 72 only at variant-answer L6; 13 × 15 from variant-answer L1.

## Scenes
- intro: divisor tiles with "?" on every face sliding into a sum "= 91".
- question: full prompt + choices from L1. L2 prime chips 2 and 3 only; L3 "divisor sum = 91"; L4 choices pulse.
- asked: L1 "? = 2 × … × 3 × …" (no exponents); L2 mystery tiles from "1" to "the number".
- sol1-grid (n = 12): L2 rows 1 2 4 / 3 6 12. L3 row sums 7 and 3 × 7. L4 7 × 4 = 28. L5 (1 + 2 + 4)(1 + 3), coloured.
- sol1-match: L1 "twos total × threes total". L2 shelf (1, 1 + 2, 1 + 2 + 4, …) 1, 3, 7, 15, 31, 63 (next: "> 91"). L3 shelf (1, 1 + 3, 1 + 3 + 9, …) 1, 4, 13, 40 (next: "> 91"). L4 1 × 91, 7 × 13. L5 91 ✗ on both shelves; 7 and 13 light up. L6 7 = 1 + 2 + 4 → 4; L7 13 = 1 + 3 + 9 → 9.
- sol1-answer: L1 4 × 9 = ?; L2 36 + its full grid; L3 C green.
- sol2: L1 "91 odd = odd × odd". L2 1 + 2 + 4 + … odd. L3 1, 3, 9, 27 all odd, odd count needed. L4 one 3 → 1 + 3 (2 numbers, even); three 3s → 1 + 3 + 9 + 27 (4 numbers, even). L5 cross out 24, 48, 54. L6 18 → 39 ✗, 36 ✓.
- traps: red cards A 3 × 13 = 39, B 15 × 4 = 60, D 31 × 4 = 124, E 3 × 40 = 120.
- variant: card "only 2s and 3s, divisor sum 195". No choices.
- variant-answer: L1 1 × 195, 3 × 65, 5 × 39, 13 × 15; L2 twos shelf 127 → 255, threes shelf 121 → 364, 195 ✗ on both; L3 15 and 13 light up; L4 15 → 8, 13 → 9; L5 8 × 9 = ?; L6 72.
- recap: L1 "divisor sum = twos total × threes total" (numbers built from 2s and 3s); L2 split + match; L3 SignOff "Keep exploring!"

## Thumb
Hook "Mystery number?" with "?" divisor tiles, chips 2 and 3, and "sum = 91". No grid, no 7 × 13, no 36.
