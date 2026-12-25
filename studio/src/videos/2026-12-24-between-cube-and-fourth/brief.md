# 2026-12-24-between-cube-and-fourth (amc_practice_amc8_arithmetic_template:c1-200)
**Answer:** 6, choice B (index 1): n = 10 to 15. **Variant** (n² < 2ⁿ < n³): 5 (n = 5 to 9).

**Prompt (verbatim):** For how many positive whole numbers \(n\) is \(n^3 < 2^n < n^4\)?
**Choices:** A 5, B 6, C 7, D 8, E 9
**Parent:** none (NEAR). All scenes are new. Three colours: n³ violet, 2ⁿ green, n⁴ blue.

Colours: matches green #0cc281, hops and helpers violet #7b61ff, traps red #ef4343. Math at 48 px or more. Line numbers start at 0 in each scene.

## Not on screen before
- 6 as the count, choice B lit: sol1-fourth:6. Rows 10 to 16 of the table: sol1-cube:4 (10) and sol1-fourth (11 to 16).
- The tie at 16: sol1-fourth:3. 16 = 2⁴: sol2:0. Variant 5: variant-answer:5. No row counter on the table.

## Table (n: n³, 2ⁿ, n⁴)
1: 1, 2, 1 | 2: 8, 4, 16 | 3: 27, 8, 81 | 4: 64, 16, 256 | 5: 125, 32, 625 | 6: 216, 64, 1296 | 7: 343, 128, 2401 | 8: 512, 256, 4096 | 9: 729, 512, 6561
10: 1000, 1024, 10000 | 11: 1331, 2048, 14641 | 12: 1728, 4096, 20736 | 13: 2197, 8192, 28561 | 14: 2744, 16384, 38416 | 15: 3375, 32768, 50625
16: 4096, 65536, 65536

## Scenes
- intro:0 three runners on lanes n³, 2ⁿ, n⁴, side by side, no values.
- question:2 big n³ < 2ⁿ < n⁴; :3 choices.
- asked:0 2ⁿ in a slot between the other two, "tie = no"; :1 n = 3: 27, 8, cross.
- try1 pause 5 s, prompt + choices visible.
- sol1-cube:0 empty table; :1 row 1, 2 > 1 cross; :2 rows 2 to 8, spotlight 5; :3 row 9; :4 row 10, 1024 lights; :5 "× 2" against "less than + 1/3".
- sol1-fourth:0 10,000 in row 10, tick; :1 rows 11 to 14, ticks; :2 row 15, tick; :3 row 16, "=" and cross; :4 "× 2" against "less than + 1/3";
  :5 rows 10 to 15 bracketed; :6 reveal 6, badge B (strong beat).
- sol2:0 16 = 2⁴; :1 2⁴ × 2⁴ × 2⁴ × 2⁴ = 2¹⁶; :2 tie at 16, arrow back; :3 "÷ 2" against "loses less than 1/3"; :4 15 down to 10 green, above 16 grey;
  :5 1024 > 1000, then 2ⁿ > n³ ticks on rows 11 to 15; :6 512 < 729; :7 rows 1 to 8 crossed; :8 chip.
- traps:0 C row 16 added; :1 A 15 − 10 = 5, rows 10 and 15 both circled; :2 D rows 2 to 9; :3 E rows 1 to 9.
- variant card n² < 2ⁿ < n³; try2 pause 5 s.
- variant-answer: table n², 2ⁿ, n³. :0 rows 2 to 9 kept (1 and 10 up grey); :1 4 = 4 tie, 9 > 8; :2 16 = 16 tie, 32 > 25; :3 "× 2" against "less than + 1/2";
  :4 rows 5 to 9; :5 reveal 5.
- recap:0 the overtaking point and a tie mark; :1 both ends circled; :2 SignOff "Keep doubling!".

## Traps
- A 5: 15 − 10 drops one end. C 7: counts the tie at 16. D 8: n = 2 to 9, where 2ⁿ < n³. E 9: n = 1 to 9, all before the list.

**Thumb:** chip "AMC 8 Practice", hook "Stuck in the middle?" (last word red), n³ < 2ⁿ < n⁴ big, 2ⁿ squeezed between the two. No values of n, no 6.
