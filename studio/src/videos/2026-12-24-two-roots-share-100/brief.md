# 2026-12-24-two-roots-share-100 (amc_practice_amc8_arithmetic_template:c1-686)
**Answer:** 4, choice C (index 2): n = 0, 36, 64, 100. **Variant** (√n + √(50 − n), 0 to 50): 3 (n = 1, 25, 49).

**Prompt (verbatim):** For how many whole numbers \(n\) from 0 to 100 is \(\sqrt{n} + \sqrt{100 - n}\) a whole number?
**Choices:** A 2, B 3, C 4, D 5, E 11
**Parent:** none (NEAR). All scenes are new.

Colours: matches green #0cc281, hops and helpers violet #7b61ff, traps red #ef4343. Math at 48 px or more. Line numbers start at 0 in each scene.

## Not on screen before
- 4 as the count, choice C lit: sol1-list:8. The list 0, 36, 64, 100 complete: sol1-list:7. "Perfect squares" as a method: sol1-list:0.
- The right triangle: sol2:0. Variant 3: variant-answer:4 (list 1, 25, 49 not summed before).

## Scenes
- intro:0 a bar of 100 cut at a sliding, unlabelled place, a root sign over each part, "+", "= whole?".
- question:1 mark "0 to 100"; :2 big √n + √(100 − n); :3 choices.
- asked:0 bar: n | 100 − n, total 100; :1 n = 1: √1 = 1 tick, √99 "not whole" cross.
- try1 pause 5 s, prompt + choices visible.
- sol1-whole:0 "messy + messy = whole?"; :1 √n + √(100 − n) = T, then √(100 − n) = T − √n; :2 100 − n = T² − 2T√n + n; :3 all but √n tinted "whole",
  then √n = (T² + 2n − 100) / (2T) = whole or fraction; :4 (3/2)² = 9/4 "still not whole"; :5 √n whole, √(100 − n) whole.
- sol1-list: two rows, squares 0 to 100 above, 100 minus each below: 100 99 96 91 84 75 64 51 36 19 0. Reveal in spoken order, tick or cross:
  :1 0; :2 1, 4, 9; :3 16, 25; :4 36 with 6 + 8 = 14; :5 49, 81; :6 64, 100, arcs join each pair to its mirror; :7 list; :8 reveal 4, badge C (strong beat).
- sol2:0 right triangle, legs √n and √(100 − n); :1 hypotenuse² = 100, side 10; :2 longer leg² ≥ 50; :3 7² = 49 crossed, 8 9 10;
  :4 6-8-10 tick, 9 → 19 cross; :5 leg 10, triangle flattens to a segment, √0 = 0; :6 6 | 8 and 0 | 10, each with a swap arrow, 2 × 2 = 4; :7 chip.
- traps:0 A the ends only, then 36 and 64 light between them; :1 E all 11 squares, e.g. 1 with 99 crossed; :2 B 0 missing, √0 = 0; :3 D 50 added in the middle;
  :4 (√50 + √50)² = 200, 14² = 196 and 15² = 225 around it.
- variant card; try2 pause 5 s.
- variant-answer:0 "square + square = 50"; :1 0 4 9 16 36 with partners 50 46 41 34 14, crosses; :2 1 + 49, two values; :3 25 + 25, one value; :4 reveal 3.
- recap:0 whole + whole; :1 the row of squares, 0 marked; :2 SignOff "Keep rooting for squares!".

## Traps
- A 2: only n = 0 and 100. B 3: leaves out n = 0. D 5: adds n = 50, but the total squared is 200. E 11: every square from 0 to 100, partner not checked.

**Thumb:** chip "AMC 8 Practice", hook "Two roots, one whole?" (last word red), figure √▢ + √▢ over a bar labelled 100. No squares, no triangle, no 4.
