# 2026-12-24-half-square-third-cube (amc_practice_amc8_mixed_template:c1-384)
**Answer:** 648, choice C (index 2). **Variant** (n/2 a square, n/5 a cube): 5000.
**Parent:** 2026-10-30-square-and-cube (TWIN, but with division: counts go DOWN by one, not up). Sibling: 2026-12-24-double-square-triple-cube.

**Prompt (verbatim):** What is the smallest positive whole number \(n\) such that \(\frac{n}{2}\) is a perfect square and \(\frac{n}{3}\) is a perfect cube?
**Choices:** A \(72\), B \(216\), C \(648\), D \(1296\), E \(1944\)

Prime balls: 2 blue, 3 violet, 5 orange (5 only in the 1000 example and the variant). Use \dfrac. No geometric figure, so nothing has a scale.

## Scenes (scene:line, lines from 0)
- intro:0 a "?" chip, arrows "÷ 2 → square", "÷ 3 → cube" (parent Intro, new labels).
- question: parent Question; :0 prompt card; :1 light up n/2 square, n/3 cube; :2 choice row; :3 name line.
- asked: parent Asked, first two lines (9, 400; 8, 1000). try1: pause card, countdown 5.
- list (new table, columns: cube | n = 3 × cube | n/2 | square?):
  :1 n = 3 × cube; :2 odd 3 × even cube = even n; :3 rows 2³, 4³, 6³ appear in the cube column (values not yet);
  :4 8 | 24 | 12 ✗; :5 64 | 192 | 96 ✗; :6 216 | "3 × 216" (not multiplied out) | 324; :7 324 = 18 × 18 ✓, n = 3 × 216;
  :8 REVEAL 648, choice C, chime.
- primes (parent Primes): :1 square rule card; :2 cube rule card, 1000 = 2³ × 5³; :3 n = 2^x × 3^y; :4 greyed-out 5, 7, 11.
- twos (parent Twos): :0 one blue ball leaves for n/2 (x − 1), n/3 keeps x; :1 strips "x − 1 even": 1, 3, 5 and "x multiple of 3": 0, 3, 6; x = 3.
- threes (parent Fives): :0 n/2 has y, n/3 has y − 1; :1 strips "y even": 0, 2, 4, 6 and "y − 1 multiple of 3": 1, 4, 7; :2 y = 4;
  :3 2³ × 3⁴ = 8 × 81; :4 = 648 ✓; :5 List / Count primes cards.
- traps (parent TRAPS cards, rows n/2 and n/3):
  A 72: 36 ✓, 24 ✗ (:0) · B 216: "216 = 6³" chip, 108 ✗, 72 ✗ (:1) · D 1296: "1296 = 36²" chip, 648 ✗, 432 ✗ (:2) ·
  E 1944: 972 ✗, 648 ✗ (:3). 108, 432, 6³, 36² are not spoken: small, or leave them out.
- variant, try2: parent Variant / Pause with n/2 and n/5 (countdown 5).
- variant-answer: parent VariantAnswer; :0 n = 2^x × 5^y; :1 x = 3; :2 y = 4; :3 8 × 625; :4 REVEAL 5000; :5 2500 = 50 × 50, 1000 = 10³.
- recap: parent Recap; :0 primes; :1 even / multiple of 3; :2 a ball leaves when we divide; :3 sign-off.

## Traps
- A 72 = 2³ × 3²: two threes, not four. Square passes, cube fails.
- B 216 = 2³ × 3³: three threes. It is a cube itself, but n/3 = 72 is not.
- D 1296 = 2⁴ × 3⁴: one two too many. It is a square itself, but n/2 = 648 is not.
- E 1944 = 2³ × 3⁵: one three too many. n/2 = 972 is not a square, n/3 = 648 is not a cube.

## Not on screen early
- 648 before list:8 (in list:6 and :7 write 3 × 216). 18 × 18 before list:7.
- 5000 before variant-answer:4.

## Thumb
Hook "Cut it two ways". Figure: a "?" chip with arrows ÷2 → ■ (square) and ÷3 → cube icon. Don't draw 648, 324, 216 or any choice.

## As built (where it differs from the plan above)
- Own composition (word-cued), using the parent's ideas and figures; a "squares / cubes up to 100" strip opens the list.
- The table's reason column shows 3² < 12 < 4² and 9² < 96 < 10²; the choices are up with the question card (before frame 240).
- twos / threes: balls are drawn as "2 2 … 2" so the count isn't given away.
- traps: one big card per choice (prime balls, missing = dashed, extra = ringed) and only the spoken test; 36, 108, 432 and D's 648 are left out.
  A card and its chip change when the next choice's number is spoken.
- variant-answer: the two rules stay on top; the cards come with x and y.
- recap: the balls are n, n/2 and n/3 of the answer (648, 324, 216).
- Thumb hook: "Cut it two ways".
