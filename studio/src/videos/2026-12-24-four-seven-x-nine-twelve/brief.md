# 2026-12-24-four-seven-x-nine-twelve (amc_practice_amc8_mock_test_template:c3-150)
**Answer:** 24, choice B (index 1); x = 3, 8, 13
**Variant:** x = 19 only (list 2, 10, x, 11, 13)
**Parent:** 2026-11-29-mean-meets-median (TWIN: same three-middles and seesaw solutions). Sibling: 2026-12-24-replace-the-21.

**Prompt (verbatim):** The numbers \(4\), \(7\), \(x\), \(9\) and \(12\) have a mean equal to their median. What is the sum of all possible values of \(x\)?
**Choices:** A \(21\), B \(24\), C \(27\), D \(32\), E \(45\)

References are scene:line, lines counted from 0. Numbers on screen at 48 px or more; fractions with `\dfrac`.
x violet #7b61ff everywhere. Differences from the parent: x may be any number (drop every "x is positive" tag), and all THREE cases work here.
The prompt writes x in the middle: before the pause keep the tiles in the printed order 4, 7, x, 9, 12 and never sort them.

## Scenes
- intro:0 (parent intro) printed tiles 4, 7, x, 9, 12; pills "mean" and "median" with "= ?" between them. No number line position for x.
- question: :0 card appears, choices dimmed; :1 tiles light up; :2 highlight "mean equal to their median", then "sum of all possible values"; :3 choices light up.
- asked (parent): :0 rows for mean and median; :1 goal row "every x with mean = median → add them". try1:0 pause, countdown 5.
- sol1-setup (parent): :0 4 + 7 + 9 + 12 = 32; :1 \dfrac{32 + x}{5}; :2 the x tile lifts out of the row and floats above it;
  :3 three small sorted strips: x left of 7 (7 glows), x right of 9 (9 glows), x between 7 and 9 (x glows).
- sol1-seven (parent sol1-eleven layout): :0 5 × 7 = 35; :1 32 + x = 35, x = 3; :2 strip 3, 4, 7, 9, 12, mean 7 = median 7, green pill 3.
- sol1-x (parent sol1-x): :0 total = 5x; :1 32 + x = 5x, 32 = 4x, x = 8; :2 strip 4, 7, 8, 9, 12, green pill 8.
- sol1-nine (parent sol1-eleven): :0 5 × 9 = 45; :1 32 + x = 45, x = 13; :2 strip 4, 7, 9, 12, 13, green pill 13.
- sol1-sum: :0 pills 3 + 8 + 13 = with empty slot; :1 REVEAL 24, B chip, chime.
- sol2 (parent seesaw, beam 0 to 15): :0 weights 4, 7, 9, 12; :1 "below = above"; :2 pivot 7: 3 below, 2 and 5 above; :3 3 vs 7, x drops 4 below at 3;
  :4 pivot 8: 32 ÷ 4 = 8; :5 pivot 9: 5 and 2 below, 3 above; :6 7 vs 3, x drops 4 above at 13; :7 parent's closing pill.
- traps: :0 A, 8 + 13 = 21 with 3 greyed; :1 printed tiles, x stuck in the middle, only 8; :2 C, 3 + 8 + 13 + 3 = 27; :3 D, 4 + 7 + 9 + 12 = 32, then E, 32 + 13 = 45.
- variant: :0 tiles 2, 10, x, 11, 13; :1 "every x that works?". try2:0 pause, countdown 5.
- variant-answer: :0 2 + 10 + 11 + 13 = 36; :1 50 − 36 = 14, strip 2, 10, 11, 13, 14 with 11 in the middle ✗; :2 36 ÷ 4 = 9, strip 2, 9, 10, 11, 13 with 10 in the middle ✗;
  :3 55 − 36 = with empty slot; :4 REVEAL 19, chime; :5 strip 2, 10, 11, 13, 19, mean 11 = median 11 ✓.
- recap: :0 parent card; :1 "solve → sort → keep", SignOff "Happy sorting!".

## Built differently
- sol1 cases: the check (sorted strip, middle, mean) sits on the right, equations on the left; no number line.
- sol2: with only the four known weights the beam balances at 8 (scene start), labelled "only the 4 known numbers so far", so the pivot stays off 8 in line 4 until "eight" is said. The "Same three" pill stays to the scene end.
- traps: D and E share the fourth card. variant-answer: three columns, one per possible middle.

## Traps
- A 21: missed x = 3. C 27: added 3 twice. D 32: total of the four known numbers. E 45: whole list's total when x = 13.
- Unlisted slip: leaving x where it is printed gives only 8.

## Not on screen early
- 32 (outside choice D) before sol1-setup:0; 3, 8, 13 as values of x before their scenes; "three values" before sol1-sum:0; 24 (outside the choices) before sol1-sum:1; 19 before variant-answer:4.

## Thumb
Hook "Where Does x Go?"; chip "AMC 8 Practice"; tiles 4, 7, x, 9, 12 with the x tile floating. No seesaw, no value of x.
