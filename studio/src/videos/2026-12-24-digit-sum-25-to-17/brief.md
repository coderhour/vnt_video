# 2026-12-24-digit-sum-25-to-17 (amc_practice_amc8_number_theory_template:c1-694)
**Answer:** 59, choice B (index 1). **Variant** (three-digit n, digit sum 19, then 11 after adding 1): 8.

**Prompt (verbatim):** Let \(S(n)\) be the sum of the digits of \(n\). How many four-digit numbers \(n\) have \(S(n) = 25\) and \(S(n+1) = 17\)?
**Choices:** A 52, B 59, C 62, D 66, E 69

**Parent:** 2026-11-16-digit-sum-drop-8 (TWIN). Same key idea (a drop of 8 = exactly one 9 at the end), same odometer: digit boxes for n,
a "+1" arrow, digit boxes for n + 1, a sum pill on each row, a signed drop chip. A 9 that rolls over flashes red and becomes 0.
Everything that counts numbers is new: the parent counted 1 to 1000 by blocks of a hundred, here we count four-digit numbers by first digit.
Digit slots from sol1-count on: `[a][b][c][9]`, last box locked green with 9.

## Scenes (scene:line, lines from 0)
- intro:0 frame 0: two sum pills 25 → 17 with four BLANK digit boxes on each row and "+1" between; red chip −8 must NOT show (just the arrow).
- question:0 name line; :1 S(n) = sum of the digits of n; :2 full question card, 25 and 17 marked; :3 choice row A–E.
- asked:0 blank odometer: four boxes with sum 25, "+1", boxes with sum 17. try1:0 pause card + Countdown 5.
- sol1-explore:0–5 = parent sol1-explore unchanged (23 → 24: 5 → 6; 29 → 30: 11 → 3, −8; −9 + 1 = −8).
- sol1-more:0–2 = parent lines 0–2 unchanged (99 → 100: 18 → 1, −17); :3 25 − 17 = 8, rule card: "…9" green check, "…99" red cross.
- sol1-count:0 [a][b][c][9], 25 − 9 = 16, brace "sum 16" on a, b, c; :1 a: "not 0", c: "not 9"; :2 a = 1, b + c = 15; :3 chips 1969, 1879, 1789
  green, 1699 red and crossed; :4 a = 2, b + c = 14, chips 2959, 2869, 2779, 2689; :5 table row a = 1…7 over counts 3, 4, 5, 6, 7, 8, 9;
  :6 a = 8 → 9 (b + c = 8), a = 9 → 8 (b + c = 7); :7 42 + 9 + 8; :8 reveal 59, B, chime.
- sol2:0 "count too many, then remove"; :1 [a][b][c][9] with c "any digit", sum 16; :2 counts for a = 1…7: 4, 5, 6, 7, 8, 9, 10 → 49;
  :3 a = 8 → 9, a = 9 → 8, 49 + 9 + 8 = 66; :4 "…99 drops by 17 or more"; :5 [a][b][9][9], a + b = 16 − 9 = 7: 1699, 2599, 3499, 4399, 5299, 6199,
  7099, all crossed; :6 66 − 7 = 59; :7 chip "unwanted ones are easy to count".
- traps:0 card D; :1 odometer 1699 → 1700, sums 25 → 8; :2 card E; :3 0889, 0799, 0979 with the leading 0 struck red; :4 card C: 69 − 7 = 62;
  :5 card A: 66 − 7 − 7 = 52, second −7 struck.
- variant:0 card. try2:0 pause card + Countdown 5.
- variant-sol:0 19 − 11 = 8, [a][b][9]; :1 19 − 9 = 10, a + b = 10; :2 199, 289, 379, 469, 559, 649, 739, 829, 919; :3 199 red and crossed;
  :4 reveal 8, chime.
- recap:0–1 = parent recap lines 0–1 unchanged; :2 SignOff "Watch out for the nines!"

## Traps
- D 66 (bank note): the 7 numbers ending in 99 were not ruled out (they drop by 17).
- E 69: 66 plus the 3 "numbers" 0889, 0799, 0979 with first digit 0.
- C 62: 69 − 7, the three leading-zero ones left in.
- A 52: 66 − 7 − 7, the same seven removed twice.

## Not on screen before
- "drop of 8", −8 for this question, or a 9 in the last box: before sol1-more:3 (the 29 → 30 example shows its own −8 earlier).
- 59 as a result: before sol1-count:8 (choice chip is fine). 66: before sol2:3, except as a choice chip.
- The nine variant numbers: before variant-sol:2; 8 as the total: before variant-sol:4.
No figure in the bank, nothing drawn to scale.

## Thumb
Chip "AMC 8 Practice", hook "+1, but smaller?" ("smaller?" red). Figure: four blank digit boxes, "+1" arrow, pills 25 → 17. No choices, no 59.
