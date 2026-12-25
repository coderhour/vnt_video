# 2026-12-24-double-square-triple-cube (amc_practice_amc8_mock_test_template:c1-021)
**Answer:** 72, choice C (index 2). **Variant** (2n a square, 5n a cube): 200.
**Parent:** 2026-10-30-square-and-cube (TWIN; this question is that video's variant). Sibling with the same layout: 2026-12-24-six-n-square-twelve-n-cube.

**Prompt (verbatim):** What is the smallest positive whole number \(n\) such that \(2n\) is a perfect square and \(3n\) is a perfect cube?
**Choices:** A \(36\), B \(54\), C \(72\), D \(108\), E \(216\)

Prime balls: 2 blue, 3 violet, 5 orange (5 only in the 1000 example and the variant). Square green, cube colour as in the parent.
No geometric figure, so nothing has a scale.

## Scenes (scene:line, lines from 0)
- intro:0 a "?" chip, arrows "× 2 → square", "× 3 → cube" (parent Intro, new labels).
- question: parent Question; :1 card with the prompt; :2 light up 2n square, 3n cube; :3 choice row; :4 name line.
- asked: parent Asked unchanged (9, 400; 8, 1000). try1: pause card, countdown 5.
- list (parent List, rebuilt):
  :1 2n = 2 × n, the ball 2 gets a partner 2; :2 n = 2 × □; :3 column n: 2, 8, 18, 32, 50 (2×1, 2×4, 2×9, 2×16, 2×25);
  :4 column 3n: 6, 24, 54, 96, 150; :5 cube strip 1, 8, 27, 64, 125 (216 not shown yet), every 3n gets ✗;
  :6 next row n = 2 × 36 (don't multiply it out); :7 3n = 216 = 6 × 6 × 6 ✓, 216 joins the strip; :8 "smallest first" bracket;
  :9 REVEAL 72, choice C, chime.
- primes (parent Primes): :1 square rule card; :2 cube rule card with 1000 = 2³ × 5³; :3 n = 2^x × 3^y; :4 greyed-out 5, 7, 11.
- twos (parent Twos): :0 2n has x + 1, 3n has x; :1 strip "x + 1 even": 1, 3, 5; strip "multiple of 3": 0, 3, 6; 0 struck; x = 3.
- threes (parent Fives): :0 2n has y, 3n has y + 1; :1 strip "y even": 0, 2, 4; strip "y + 1 multiple of 3": 2, 5, 8; y = 2;
  :2 2³ × 3² = 8 × 9 = 72 ✓; :3 144 = 12 × 12; :4 List / Count primes cards.
- traps (parent TRAPS cards, rows 2n and 3n):
  A 36: 72 ✗, 108 ✗ (:0, :1) · B 54: 108 ✗, 162 ✗ (:2) · D 108: 216 ✗ (6³), 324 ✗ (18²) (:3, :4, "jobs swapped") ·
  E 216: 432 ✗, 648 ✗; big arrow "216 = 3n, not n" (:5; 432 and 648 are not spoken, keep them small or leave them out).
- variant, try2: parent Variant / Pause with 2n and 5n (countdown 5).
- variant-answer: parent VariantAnswer; :0 n = 2^x × 5^y; :1 x = 3; :2 y = 2; :3 8 × 25; :4 REVEAL 200; :5 400 = 20 × 20, 1000 = 10 × 10 × 10.
- recap: parent Recap; :0 primes; :1 even / multiple of 3; :2 sign-off.

## Traps
- A 36: a square itself, but 72 is not a square and 108 is not a cube.
- B 54: 108 and 162, both fail.
- D 108: 216 is a cube and 324 is a square, so the two jobs are swapped.
- E 216: the cube 3n, given instead of n.

## Not on screen early
- 72 before list:9; 216 on the cube strip and 144 before list:7 / threes:3. In list:6 write 2 × 36 only.
- 200, 8 × 25 before variant-answer:3-4.

## Thumb
Hook "Two jobs, one number". Figure: a "?" chip with arrows ×2 → ■ (square) and ×3 → cube icon. Don't draw 72, 144, 216 or any choice.
The parent's thumb uses 20 and 50: replace both labels.
