# 2026-12-24-sevens-digit-sum-seven (amc_practice_amc8_mixed_template:c1-444)
**Answer:** 6, choice D (index 3). **Variant** (multiples of 8 below 500, digit sum 8): 5.

**Prompt (verbatim):** How many multiples of \(7\) less than \(1000\) have digits that add up to \(7\)?
**Choices:** A 3, B 4, C 5, D 6, E 7

**Nearest video:** 2026-12-21-five-digits-make-twenty (NEAR: digit sums only; no scene is reused). All scenes below are new and simple.
Colours: kept numbers green #0cc281, second test violet #7b61ff, traps and struck numbers red #ef4343. Line numbers start at 0.

## Not on screen before
- The count 6 (except the choices row), or choice D lit: sol1-list:6. No running counter of kept numbers, and don't number the kept tiles.
- Before the pause: only 70 (intro) and 14 (asked) as examples. No 63, no 9, no list.
- Variant count 5: variant-answer:4.

## Scenes
- intro:0 a big tile 70; "7 × 10 = 70" on the left, "7 + 0 = 7" on the right.
- question:0 full prompt card + choices row at once, name line; :1 mark "multiples of 7" and "less than 1000"; :2 mark "digits add up to 7"; :3 choices pulse.
- asked:0 two test chips: "7 divides it" (green), "digits add to 7" (violet); :1 tile 14: first chip ticks, second shows 1 + 4 = 5 and a red cross.
- try1:0 pause card, 5 s, prompt + choices visible.
- sol1-nine:0 a long faint strip 7, 14, 21, 28, … 994; :1 "number ÷ 9" and "digit sum ÷ 9" with "same remainder";
  :2 10 = 9 + 1, 100 = 99 + 1; :3 the 9 and 99 blocks fade, only the 1s stay (example 133: 1 + 3 + 3 ones); :4 "number = 7 + a multiple of 9".
- sol1-jump:0 "number − 7": chip "7 divides it"; :1 second chip "9 divides it", the chips join into "63 divides it"; :2 number line, start 7, arrow "+63".
- sol1-list: 16 tiles in two rows of 8: 7 70 133 196 259 322 385 448 / 511 574 637 700 763 826 889 952. Tiles appear as spoken, digit sum under each.
  :0 7, 70, 133 green; :1 196, 259 (16) greyed, 322 green; :2 385, 448 (16) greyed, 511 green; :3 574, 637 (16) greyed, 700 green;
  :4 763, 826 (16), 889 (25), 952 (16) greyed; :5 next tile 1015 past a red line "1000"; :6 reveal 6, badge D (strong beat).
- sol2:0 100 = 98 + 2, 98 = 7 × 14; :1 10 = 7 + 3, chips "hundred → 2", "ten → 3"; :2 "2 × hundreds + 3 × tens + ones" with "7 divides it";
  :3 below it "− (hundreds + tens + ones) = − 7"; :4 "hundreds + 2 × tens = 0, 7 or 14"; :5 "all 7 in the tens place: 2 × 7 = 14, the most";
  :6 row "0 → 7", row "14 → 70"; :7 row "7": table tens 0, 1, 2, 3 → hundreds 7, 5, 3, 1, ones fill up to 7 → 700, 511, 322, 133, then tens 4 → 2 × 4 = 8 > 7, struck;
  :8 1 + 1 + 4 = 6, tick, tip card.
- traps:0 card C, the list cut after 511, 700 blinking; :1 card B, 133, 322, 511, 700 kept, 7 and 70 faded; :2 card A, 133, 322, 511 kept, 7, 70, 700 faded;
  :3 card E, tile 1015 past the red 1000 line, 1 + 0 + 1 + 5 = 7, struck.
- variant:0 card "multiples of 8, less than 500, digits add up to 8". No choices. try2:0 pause card, 5 s.
- variant-answer:0 "number − 8": 8 × 9 = 72, arrow "+72"; :1 tiles 8, 80, 152, 224 green; :2 296, 368 (17) greyed, 440 green, next 512 past a 500 line;
  :3 "count = ?"; :4 reveal 5.
- recap:0 "number ↔ digit sum: same remainder ÷ 9"; :1 the long strip shrinks to the 16 jump tiles; :2 SignOff "Go hunting!".

## Traps
- C 5 (bank note): stopping the list at 511 loses 700.
- B 4: only the three-digit numbers 133, 322, 511, 700. A 3: only 133, 322, 511 (no 7, 70, 700).
- E 7: also counts 1015, which has both properties but is over 1000.

**Thumb:** chip "AMC 8 Practice", hook "Lucky Sevens?" (last word red). Figure: tile "? ? ?" with two tags, "÷ 7" and "sum 7". No list, no 63, no count.
