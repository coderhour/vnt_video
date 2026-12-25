# 2026-12-24-eight-factorial-cube-cut (amc_practice_amc8_number_theory_template:c1-273)
**Answer:** 630, choice D (index 3). **Variant** (10!/n a cube): 2100.
**Parent:** NEAR; layout ideas from 2026-11-16-square-divisors-9-factorial (sol1-primes: factor tiles split into prime balls). Sibling: 2026-12-24-nine-factorial-square-cut (square instead of cube).

**Prompt (verbatim):** The number \(8!\) is \(1 \cdot 2 \cdot 3 \cdots 8\). What is the smallest positive integer \(n\) such that \(\frac{8!}{n}\) is a perfect cube?
**Choices:** A \(70\), B \(210\), C \(315\), D \(630\), E \(1260\)

Prime balls: 2 blue, 3 violet, 5 orange, 7 green, 11 grey. Use \dfrac. No geometric figure, so nothing has a scale.

## Scenes (scene:line, lines from 0)
- intro:0 "8!" ÷ "?" → a cube icon.
- question: :0 "8!"; :1 tiles 1 to 8 joined by ×; :2 prompt card with 8!/n; :3 choice row; :4 name line.
- asked: :0 8 = 2 × 2 × 2, 1000 = 10 × 10 × 10; :1 8!/n → "cube", n → "smallest". try1: countdown 5.
- sol1-primes: tiles 1 to 8. :1 blue balls drop from 2, 4, 6, 8 (1, 2, 1, 3); :2 1 + 2 + 1 + 3 = 7; :3 violet from 3 and 6, total 2; :4 one 5, one 7.
- sol1-cut: :0 three equal boxes; :1 "0, 3, 6, 9, …"; :2 six 2s go into the boxes (two each), one 2 slides out into the n tray;
  :3 both 3s, the 5 and the 7 slide out; :4 n = 2 × 9 × 5 × 7; :5 REVEAL 630, choice D, chime; :6 left: 2⁶ = 64 = 4 × 4 × 4.
- sol2: :0 seesaw "small n, big cube"; :1 cube = root × root × root; :2 root 3 needs 3³ ✗ (we have 3²), 5 ✗, 7 ✗; :3 root 4 → 2⁶ ✓, root 8 → 2⁹ ✗;
  :4 64 and 8! = 40320; :5 40320 ÷ 8 = 5040, ÷ 8 = 630 ✓ (5040 isn't spoken: keep it small); :6 sign card "few cubes fit".
- traps: one card per choice, showing what is left of 8!. :0, :1 A 2⁶ × 3² = 576 = 24 × 24; :2 B 2⁶ × 3; :3 C 2⁷; :4 E 2⁵. Not spoken: 192, 128, 32, leave them out.
- variant: tiles 1 to 10, 10!/n. try2: countdown 5.
- variant-answer: :0 tile 9 gives two 3s, tile 10 gives a 2 and a 5; :1 2⁸ × 3⁴ × 5² × 7; :2 keep 2⁶ and 3³, 2² and 3 slide out; :3 5² and 7 slide out;
  :4 4 × 3 × 25 × 7; :5 REVEAL 2100; :6 64 × 27 = 12 × 12 × 12.
- recap: :0 three boxes; :1 the extra balls leave; :2 sign-off.

## Traps
- A 70: forgets the threes; 576 is a square, not a cube.
- B 210: takes out one 3 of two; a single 3 is left.
- C 315: forgets the twos; seven 2s are left.
- E 1260: takes out two 2s; five are left.

## Not on screen early
- 630 before sol1-cut:5 (in :4 write 2 × 9 × 5 × 7). 64 or 4 × 4 × 4 before sol1-cut:6. No prime counts before sol1-primes.
- 2100 before variant-answer:5, 12 before variant-answer:6.

## Thumb
Hook "Find the hidden cube". Figure: tiles 1 to 8 in a row above a cube icon with "?" on it. No 64, 630, 2⁷ or any choice.

