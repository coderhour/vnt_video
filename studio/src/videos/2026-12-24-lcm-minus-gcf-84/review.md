# Review: lcm-minus-gcf-84
1. MUST traps:3 (choice D): "24 − 24 = 0" is up for 0.7 s and "not 84" for 0.5 s before the E card; the voice never says "not 84". Fix: end the line "the second clue gives zero, not eighty-four", chip right after the 0.
2. MUST sol1-list:3: "3 + 5 = 8" is up for 1.8 s, then the panel goes blank until "fixed" in sol1-others:0. Fix: keep the same panel at the start of sol1-others.
3. MUST captions break inside a sum ("11 × / 37 = 407", "2 × / 10 = 20", "7 + 1 / = 8"). Fix: no-break spaces around every operator.
4. NICE more bad caption breaks: "C / is 560", "g times / y", "factor / × two". Fix: no-break spaces.
5. NICE asked:1 caption drops the spoken "That's". Fix: put it back.
6. NICE traps:0: the arc is complete for only 0.7 s. Fix: start it as 432 lands.
7. NICE traps:1 and :2: "second clue: skipped" is up for 1.4 s, "not 84" for 1.1 s. Fix: keep the first until the 140 row needs its place, show the second on "apart".
8. NICE sol1-others:4 and variant-answer:2: the last ✗ is up for 1.5 s and 1.1 s. Fix: show it right after the last product.
9. NICE sol2:2: the list of g values is up for 1.7 s. Fix: keep it through the g = 4 line.

## Fixed
1. Line reworded and re-voiced (check passed); "= 0" now stays 2 s, "not 84" 1.6 s. Chapter lines in meta.json updated.
2. The 3 × 5 panel stays about 2.5 s into sol1-others.
3. No-break spaces around + × − = in every caption; no sum breaks now.
4. "C is 560", "g times y" and "factor × two" stay together.
5. "That's" is back; still 2 lines.
6. The arc starts 6 frames after 432 and is complete for 1.3 s.
7. "skipped" stays 3 s; "not 84" shows on "apart", 2.4 s.
8. The last ✗ shows 12 frames after the last product: 2 s and 1.7 s.
9. The list of g values stays through the g = 4 line.
