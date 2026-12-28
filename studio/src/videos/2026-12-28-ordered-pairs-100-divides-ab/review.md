# Review

1. MUST sol1-table: the bottom row is headed "5 or more" (reads as the number 5; it means two fives) and the last column "2 or more". Fix: "two 5s", "two or more 2s".
2. MUST sol1-table: example numbers sit on the bottom border of every box, 1 × 100 = 100 fills its box edge to edge, the total touches the caption. Fix: new box grid, higher.
3. MUST sol1-table L1/L5: 40, 20, 20 and 8 appear without a "where from". Fix: a line under the table (50 odd − 10 with a 5 = 40 …; the eight numbers listed).
4. MUST traps: the red crosses stand after true sums (1 + 2 + … = 217). Fix: cross beside the choice chip.
5. MUST asked L3: the coins of 10 and 15 drop on the wrong words (10's five on "fifteen", 15's five on "is"). Fix: 2 and 5 on "ten", 5 on "fifteen".
6. MUST sol2-case2: "its partner is not a multiple of 5" touches the boxes below; the total row is 10 px under the boxes, the tip chip almost on the caption. Fix: respace.
7. NICE split equations have no space around + − ("160 +160"). Fix once in EqSplit.
8. NICE pause card breaks "1 ≤ / a ≤ 100" over two lines. Fix: unbreakable group.
9. NICE sol2-case1: "xy needs two 2 2 s" reads badly; the empty 20 × 20 grid is nearly invisible.
10. NICE trap A note "40 numbers have 1 partner, not one number" is unclear. Fix: "not just 1 number".
11. NICE asked: ticks and crosses float far from their equations; 20 × 5 = 100 shows during "two times two". Fix: closer, on "so".
12. NICE sol2-case2 L5: "multiple of 5 first" shows under a second. Fix: start on "with".
13. MUST question: the choices arrive near frame 400. Fix: card and choices up by frame 240.

## Fixed
1. Headers now "two 5s" and "two or more 2s".
2. Table rebuilt higher with wider boxes; examples and total clear of borders and caption.
3. Origin line under the table for 40, 20, 20 and 8 (checked in verify.py).
4. Crosses moved beside the choice chips.
5. Coins drop with their own number.
6. Case 2 respaced; tip chip clear of the caption.
7. EqSplit spaces its operators.
8. Inequalities no longer break.
9. "xy needs 2 2"; grid cells darker.
10. "not just 1 number".
11. Ticks and crosses next to their equations; 20 × 5 on "so".
12. Tag starts on "with".
13. Question card and all five choices visible at frame 240.
