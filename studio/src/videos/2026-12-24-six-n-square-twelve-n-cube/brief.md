# 2026-12-24-six-n-square-twelve-n-cube (amc_practice_amc8_number_theory_template:c1-280)
**Answer:** 486, choice D (index 3). **Variant** (2N a square, 3N a cube; the parent's variant): 72.
**Parent:** 2026-10-30-square-and-cube (TWIN)

**Prompt (verbatim):** What is the smallest positive integer \(N\) such that \(6N\) is a perfect square and \(12N\) is a perfect cube?
**Choices:** A \(54\), B \(162\), C \(243\), D \(486\), E \(972\)

Write a capital N everywhere on screen. Primes: 2 blue, 3 violet balls (no fives, except in the 1000 example); square green; cube colour as in the parent.

## Scenes (scene:line, lines from 0)
- intro:0 a "?" chip, arrows "× 6 → square", "× 12 → cube" (parent Intro, new labels).
- question: parent Question; :0 6N a perfect square; :1 12N a perfect cube; :2 name line. Choices above.
- asked: parent Asked unchanged (9, 400; 8, 1000), N capital. try1:0 pause card, countdown 5.
- list (parent List, rebuilt): :1 6N = 2 × 3 × N, N brings 2 × 3; :2 N = 6 × □; :3 12N = 12 × 6 × □ = 8 × 9 × □;
  :4 8 = 2×2×2 ✓ cube, so 9 × □ must be a cube, □ = 1, 4, 9, 16, …; also a cube strip 1, 8, 27, 64, 125, 216, 343, 512, 729 stays up from here;
  :5 9×1 = 9, 9×4 = 36, 9×9 = 81, 9×16 = 144, each ✗ against the strip; :6 9×25 = 225, 9×36 = 324, 9×49 = 441 ✗;
  :7 9×64 = 576 ✗, then 9×81 = 9×9×9 ✓ (729 on the strip lights up); :8 □ = 81, N = 6 × 81; :9 REVEAL 486, D, chime.
- primes (parent Primes): :1 6 = 2·3, 12 = 2·2·3 as balls; :2 square rule card (example 36 = 2² × 3², paired balls);
  :3 cube rule card, 1000 = 2³ × 5³ (three 2s, three 5s; the only place a 5 ball appears); :4 N = 2^x × 3^y, "other primes only make N bigger".
- twos (parent Twos): :0 6N = 2^(x+1) × 3^(y+1), 12N = 2^(x+2) × 3^(y+1); :1 strip 1, 3, 5, …; :2 strip 1, 4, 7, …; :3 x = 1.
- threes (parent Fives, changed): strips stay until line 2's first "three"; :0 both have y+1; :1 ONE strip for y+1: even 2, 4, 6 / multiples of three 3, 6, meet at 6;
  :1 also y + 1 = 6; :2 y = 5, 3×3×3×3×3 = 243; :3 2 × 243 = 486 ✓ same answer; :4 List / Count primes cards.
- traps (a five-row table: choice, 6N square?, 12N cube?, note):
  A 54: 324 ✓ (18²), 648 ✗ · B 162: 972 ✗, 1944 ✗ · C 243: 1458 ✗, 2916 ✗ · D 486: 2916 ✓ (54²), 5832 ✓ (18³) ·
  E 972: 5832 ✗ (18³, a cube), 11664 ✗ (108², a square).
  :0 A; :1 B; :2 C; :3 E; :4 "jobs swapped", CHECK BOTH RULES bar.
- variant, try2: parent Variant / Pause unchanged (countdown 5).
- variant-answer: parent VariantAnswer; :3 2³ × 3² = 8 × 9; :4 REVEAL 72 (now its own line); :5 144 = 12²; :6 216 = 6³.
- recap: parent Recap; :0 primes; :1 even / multiple of 3; :2 sign-off.

## Traps
- A 54 = 2 × 3³: stops at three threes; square passes, cube fails.
- B 162 = 2 × 3⁴: only four threes; fails both.
- C 243 = 3⁵: forgets the 2; fails both.
- E 972 = 2² × 3⁵: one extra 2, so 6N is the cube and 12N the square (jobs swapped).

## Not on screen early
- 81 as the winning square before list:7, 6 × 81 before list:8, 486 before list:9. The □ list in list:4 ends in "…" at 16.
- 72 before variant-answer:4 (also don't write 12 × 6 = 72 in `list`; show 8 × 9). Thumb: hook "One number, two jobs", chips ×6 and ×12, "?".
