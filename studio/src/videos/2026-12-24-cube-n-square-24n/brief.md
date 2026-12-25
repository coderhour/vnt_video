# 2026-12-24-cube-n-square-24n (amc_practice_amc8_number_theory_template:c1-269)
**Answer:** 216, choice D (index 3). **Variant** (n a cube, 20n a square): 125.
**Parent:** 2026-10-30-square-and-cube (TWIN). Siblings with the same layout: 2026-12-24-half-square-third-cube, 2026-12-24-double-square-triple-cube.
Difference from the parent: the cube rule is for n ITSELF; only the square rule is for a multiple (24n).

**Prompt (verbatim):** What is the smallest positive integer \(n\) such that \(n\) is a perfect cube and \(24n\) is a perfect square?
**Choices:** A \(6\), B \(36\), C \(54\), D \(216\), E \(1296\)

Prime balls: 2 blue, 3 violet, 5 orange (5 only in the 1000 example and the variant). Square green, cube colour as in the parent.
No geometric figure, so nothing has a scale. Numbers ≥ 48 px. Badge "AMC 8-style · Level 4".

## Scenes (scene:line, lines from 0)
- intro:0 a closed cube box "n", arrow "× 24 → square" (parent Intro, new labels).
- question: parent Question; :0 card with the prompt; :1 light up "n cube", then "24n square"; :2 choice row; :3 name line.
- asked: parent Asked unchanged (9, 400; 8, 1000). try1: pause card, countdown 5.
- list (parent List, rebuilt as a table with columns n and 6n):
  :1 24 = 4 × 6, the 4 gets a "square" stamp; :2 "24n square ⇔ 6n square" (words, not the symbol); :3 column n: 1, 8, 27, 64, 125;
  :4 column 6n: 6, 48, 162, 384, 750, each ✗; :5 next row n = 6³, and 6 × 6³ as four 6-tiles; :6 tiles pair up, 36 × 36 ✓;
  :7 "smallest first" bracket; :8 REVEAL 216, choice D, chime.
- primes (parent Primes): :1 square rule card; :2 cube rule card with 1000 = 2³ × 5³; :3 n = 2^x × 3^y; :4 greyed-out 5, 7, 11.
- twos (parent Twos): :0 24 as balls 2, 2, 2, 3; 24n has x + 3 twos; :1 strip "x odd": 1, 3, 5; strip "x a multiple of 3": 0, 3, 6; x = 3.
- threes (parent Fives): :0 24n has y + 1 threes, strip "y odd" 1, 3, 5; :1 strip 0, 3, 6; y = 3; :2 2³ × 3³, next row 8 × 27 = 216 ✓;
  :3 List / Count primes cards.
- traps (parent TRAPS cards, columns "n cube?" and "24n square?"):
  A 6: ✗, 144 ✓ (:0) · C 54: ✗, ✓ (:1, both A and C lit; 24 × 54 = 1296 small or left out) · B 36: ✗, ✗ (:2; 864 not spoken, leave out) ·
  E 1296: ✗, ✗, big arrow "1296 = 6n, not n" (:3).
- variant, try2: parent Variant / Pause with "n cube" and "20n square" (countdown 5, no choices).
- variant-answer: :0 balls 2, 2 (paired, ✓), 5; :1 the 5 looks for partners, "odd"; :2 "odd and a multiple of 3" → 3; :3 5 × 5 × 5;
  :4 REVEAL 125; :5 20 × 125 = 2500, next row 50 × 50.
- recap: parent Recap; :0 primes; :1 even / multiple of 3; :2 two test tubes "n" and "24n", SignOff "Keep stacking those cubes!".

## Traps
- A 6 = 2 × 3: one of each prime; 24n is a square, n is no cube (bank note).
- B 36: a square itself; fails both rules (no bank note).
- C 54 = 2 × 3³: threes right, twos wrong; 24n is a square, n is no cube (bank note).
- E 1296 = 6 × 216: "what you'd get if" you gave 6n (no bank note).

## Not on screen early
- 216 before list:8; at list:5 write 6³ only. 36 × 36 not multiplied out. 2³ × 3³ before threes:2.
- 125 as the variant's answer before variant-answer:4 (it does appear as a cube in list:3; don't point at it).

## Thumb
Hook "Cube In, Square Out". Figure: a cube icon "?" going into a "× 24" machine, a green square coming out. No choice numbers, no 6³.
The parent's thumb uses 20 and 50: replace the labels.
