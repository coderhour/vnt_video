# 2026-12-24-digit-sum-lands-square (amc_practice_amc8_number_theory_template:c1-681)
**Answer:** 21, choice C (index 2). **Variant** (digit sum a multiple of 5, 1 to 100): 19.

**Prompt (verbatim):** How many whole numbers from \(1\) to \(100\) have a digit sum that is a perfect square?
**Choices:** A 18, B 20, C 21, D 22, E 24
**Parent:** none (NEAR). All scenes are new.

Colours: matches green #0cc281, hops and helpers violet #7b61ff, traps red #ef4343. Math at 48 px or more. Line numbers start at 0 in each scene.

## Not on screen before
- 21, choice C lit: sol1-list:7. Digit sums 1, 4, 9, 16: sol1-sums:3. No running total that passes 18. The 10 by 10 grid: sol2:0.
- Variant 19 as a count: variant-answer:5 (19 is also a listed number on :2, that's fine).

## Scenes
- intro:0 two "?" digit cards, "+", arrow to a square tile "?²".
- question:2 prompt card, mark "1 to 100", "digit sum", "perfect square"; :3 choices.
- asked:0 35 → 3 + 5 = 8; :1 8 "not a square" cross; 7 → 7.
- try1 pause 5 s, prompt + choices visible.
- sol1-sums:0 squares 1 4 9 16 25 in grey; :1 99 → 18, a bar from 1 to 18; :2 left end 1; :3 1 4 9 16 green, 25 outside the bar, cross.
- sol1-list: four rows. :0 1 10 100, 3; :1 4 13 22 31 40, 5; :2 9 18 27 ... 90; :3 fill 36 45 54 63 72 81, tens digit 0 to 9, 10; :4 9 + 7 = 16, digits
  below 7 crossed; :5 79 88 97, 3; :6 3 + 5 + 10 + 3 = ?; :7 reveal 21, badge C (strong beat).
- sol2:0 grid 0 to 99, rows = tens (0 at the top), columns = ones; :1 one step down-left, 13 → 22, tens + 1, ones − 1; :2 slanted lines tint;
  :3 lines for 1 (2 boxes), 4 (5), 9 (10, corner to corner); :4 line for 16: 79 88 97; :5 2 + 5 + 10 + 3 = 20; :6 a 100 tile joins, 21; :7 chip.
- traps:0 A row 16 removed; :1 B 100 removed, 1 + 0 + 0 = 1; :2 D 0 tile added; :3 same tile, digit sum 0 = 0², cross "starts at 1";
  :4 E row 16 twice; :5 79 and 97 as two separate tiles.
- variant card; try2 pause 5 s.
- variant-answer:0 5 10 15 on the 1 to 18 bar; :1 5 14 23 32 41 50, 6; :2 19 28 37 46 55 64 73 82 91, 9; :3 69 78 87 96, 4; :4 100 crossed, 6 + 9 + 4 = ?; :5 reveal 19.
- recap:0 rows with their counts; :1 0 and 100 at the ends; :2 SignOff "Happy digit hunting!".

## Traps
- A 18: leaves out 79, 88, 97. B 20: leaves out 100. D 22: also counts 0. E 24: counts the three numbers with digit sum 16 twice.

**Thumb:** chip "AMC 8 Practice", hook "Add. Then square?" (last word red), digit cards 3 + 5 with an arrow to an empty square tile "?". No list, no 21.
