# 2026-12-24-ten-numbers-pick-signs (amc_practice_amc8_number_theory_template:c1-864)
**Answer:** 56, choice C (index 2): every odd number from -55 to 55. **Variant answer:** 37 (numbers 1 to 8: every even number from -36 to 36)

**Prompt (verbatim):** Each of the numbers \(1, 2, 3, \ldots, 10\) gets a plus sign or a minus sign in front of it, and then all ten are added. How many different results are possible?
**Choices:** A \(28\), B \(55\), C \(56\), D \(110\), E \(111\)

**Parent:** none (NEAR; 2026-12-01-plus-minus-boxes has numbers 1 to 7 and its 1 has no sign, so its counting has two gaps; here there are none). All scenes are new.
Lines are scene:line, counted from 0. No figure to scale.
Number tiles 1 to 10 in a row, each with a sign button: plus green #0cc281, minus violet #7b61ff.

## Not on screen before
- The total 55: sol1-start:0. Drop 8: :2. 0 and 55 as sums: sol1-sums:0. -55 and "odd": sol2:0, :1. 28: sol2:6, 28 + 28: sol2:7. The count 56: sol1-count:2.
  (The choice row shows its numbers from question:4, no emphasis.) Variant: 36 variant-answer:0, the count 37 only :3.

## Scenes
- intro:0 ten tiles, their signs flicker, "= ?".
- question:1 tiles 1 to 10; :2 sign buttons pop on; :3 "how many different results?"; :4 choice row.
- asked:0 tile 1's sign toggles, a number line reaches below 0; :1 "results, not sign patterns". try1 pause card.
- sol1-start:0 all plus, 55; :1 tile 4 flips, "-4" then "-4"; :2 "55 -> 47: down 8 = 2 x 4"; :3 "which sums can be switched?".
- sol1-sums:0 none switched "0", all switched "55"; :1 target bar 38; :2 blocks 10, 9, 8, 7 fill to 34, 4 left, blocks 6 and 5 stick out; :3 block 4 fits, 38;
  :4 general bar: block k too big, the gap shorter than k; :5 the blocks smaller than k light up, one fits.
- sol1-count:0 row of sums 0 ... 55; :1 each sum linked to one result, the 0 glows, counter shows "?"; :2 reveal 56 results, badge C.
- sol2:0 number line with ends -55 and 55; :1 only odd ticks stay; :2 all minus, marker at -55; :3 tile 1 flips, marker +2; :4 with signs "+ - -": swap tiles 1 and 2 (the first minus and the plus just before it), marker +2;
  :5 fast climb to 55; :6 right half, odd and even alternate, "28 odd"; :7 left half joins, "28 + 28 = 56".
- traps, one red card per line (A, B, E, D): :0 right half of the line only; :1 the end tick 55; :2 all whole numbers from -55 to 55, even ones crossed out; :3 the same without 0, evens still there.
- variant:0 tiles 1 to 8; :1 "how many results?". No choices. try2 pause.
- variant-answer:0 all plus 36, "even"; :1 sums 0 ... 36; :2 each sum linked to a result, the 0 glows; :3 reveal 37 results.
- recap:0 "+k to -k: down 2k"; :1 checklist "ends, odd or even, no gaps"; :2 SignOff "Happy sign switching!".

## Traps (from the bank's notes)
- A 28: only the results above zero. B 55: the biggest result, taken as the count.
- D 110: every whole number from -55 to 55 except zero. E 111: every whole number from -55 to 55.

**Thumb:** chip "AMC 8 Practice", hook "Pick every SIGN" (last word red); tiles 1, 2, 3, ..., 10 with plus / minus switches. No 55, no "odd".
