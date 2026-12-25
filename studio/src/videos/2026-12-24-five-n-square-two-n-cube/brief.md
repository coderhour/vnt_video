# 2026-12-24-five-n-square-two-n-cube (amc_practice_amc8_number_theory_template:c1-255)
**Answer:** 500, choice D (index 3). **Variant** (3n a square, 5n a cube): 675.
**Parent:** 2026-10-30-square-and-cube (TWIN). Siblings with the same layout: 2026-12-24-double-square-triple-cube, 2026-12-24-half-square-third-cube.

**Prompt (verbatim):** What is the smallest positive integer \(n\) such that \(5n\) is a perfect square and \(2n\) is a perfect cube?
**Choices:** A \(50\), B \(100\), C \(200\), D \(500\), E \(1000\)

Prime balls: 2 blue, 5 orange, 3 violet (3 only in the variant). Square green, cube colour as in the parent.
No geometric figure, so nothing has a scale. Numbers ≥ 48 px. Badge "AMC 8-style · Level 4".

## Scenes (scene:line, lines from 0)
- intro:0 a "?" chip, arrows "× 5 → square", "× 2 → cube" (parent Intro, new labels).
- question: parent Question; :0 card with the prompt; :1 light up 5n square, 2n cube; :2 choice row; :3 name line.
- asked: parent Asked, but the second cube example is 27 = 3 × 3 × 3, NOT 1000 (1000 is choice E and is 2n here). try1: pause card, countdown 5.
- list (parent List, rebuilt as a table: 2n = cube, n = half, 5n):
  :1 "2n = 2³, 4³, 6³, …"; :2 8, 4, 20 ✗; :3 64, 32, 160 ✗; :4 216, 108, 540 ✗; :5 512, 256, 1280 ✗;
  :6 1000, n cell shows "?" (not the value), 2500 = 50 × 50 ✓; :7 "smallest first" bracket; :8 the "?" flips: REVEAL 500, choice D, chime.
- primes (parent Primes): :1 square rule card; :2 cube rule card with 1000 = 2³ × 5³; :3 n = 2^x × 5^y; :4 greyed-out 3, 7, 11.
- twos (parent Twos): :0 5n has x, 2n has x + 1; :1 strip "x even": 0, 2, 4; strip "x + 1 a multiple of 3": 2, 5, 8; 0 struck; x = 2.
- fives (parent Fives): :0 5n has y + 1, 2n has y; :1 strip "y + 1 even": 1, 3, 5; strip "multiple of 3": 0, 3, 6; 0 struck; y = 3;
  :2 2² × 5³, next row 4 × 125 = 500 ✓; :3 List / Count primes cards.
- traps (parent TRAPS cards, rows 5n and 2n):
  C 200: 1000 ✗ (10³), 400 ✗ (20²) (:0, :1, "jobs swapped") · E 1000: big arrow "1000 = 2n, not n" (:2; 5000 ✗, 2000 ✗ not spoken, leave out) ·
  A 50: 250 ✗, 100 ✗ (:3) · B 100: 500 ✗, 200 ✗ (:4).
- variant, try2: parent Variant / Pause with 3n and 5n (countdown 5, no choices).
- variant-answer: parent VariantAnswer; :0 n = 3^x × 5^y; :1 x = 3; :2 y = 2; :3 27 × 25; :4 REVEAL 675; :5 2025 = 45 × 45, 5n = 15 × 15 × 15.
- recap: parent Recap; :0 primes; :1 even / multiple of 3; :2 SignOff "See you soon!".

## Traps (the bank gives no notes)
- A 50: 250 and 100; fails both rules.
- B 100: a square itself, but 500 is no square and 200 is no cube.
- C 200: 1000 is a cube and 400 is a square, so the two jobs are swapped.
- E 1000: "what you'd get if" you gave the cube 2n instead of n.

## Not on screen early
- 500 before list:8 (choice row excepted); 1000 = 10³ before list:6. 2² × 5³ before fives:2.
- 675, 27 × 25 before variant-answer:3-4.

## Thumb
Hook "Who Is n?". Figure: a "?" chip with arrows ×5 → green square and ×2 → cube icon. No 1000, no choice.
The parent's thumb uses 20 and 50: replace both labels.
