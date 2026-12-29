# Build brief: 2026-12-24-jar-three-coins-25
Question `amc_practice_amc8_counting_template:c1-652`, AMC 8-style, level 4. Relation NEAR; nearest by wording 2026-11-29-straw-two-snips (unrelated: nothing to reuse).
Answer **3/20 (choice C, index 2)**. Variant answer **8/35** (4 nickels, 2 dimes, 1 quarter; exactly 40 cents).
Prompt (verbatim): A jar holds \(3\) nickels, \(2\) dimes and \(1\) quarter. Three coins are taken out at random. What is the probability that they are worth exactly \(25\) cents?
Choices A to E: 1/20, 1/10, 3/20, 1/5, 3/10.
The numbers in `narration.json` are checked by `verify.py`. Numbers appear when spoken, not earlier.
## Look
A glass jar with six coins: nickels grey "5", dimes smaller, silver-blue "10", quarter largest, gold-grey "25". The three nickels carry small tags N1, N2, N3 and the dimes D1, D2 from sol1-total L1 on (before that: no tags). No lengths, so no scale concern.
## Scenes (line numbers are 1-based)
- intro: the jar, six coins; three empty slots with "25¢?".
- question: the prompt card is up from L1. L2 the three kinds pulse. L3 three empty slots. L4 pill "exactly 25¢". L5 the choices.
- asked: L1 values 5¢, 10¢, 25¢ under one coin of each kind. L2 `good groups / all groups` in words, no numbers.
- try1: PauseCard, Countdown 5.
- sol1-total: L1 name tags appear. L2 slots 6, 5, 4, then `6 × 5 × 4 = 120`. L3 `3 × 2 × 1 = 6 orders`. L4 `120 ÷ 6 = 20 groups`.
- sol1-hit: L1 the quarter lifts. L2 quarter + two blank coins, "more than 25¢", quarter goes back greyed. L3 5 + 5 + 5 = 15. L4 10 + 5 + 5 = 20, then 10 + 10 + 5 = 25 in green (coins in spoken order). L5 D1 D2 fixed, N1, N2, N3 take turns in the third slot. L6 "3 good groups", fraction with an empty slot. L7 big 3/20, chime at line end. L8 tick on C.
- sol2: L1 three slots N, D, D. L2 under them 3/6, 2/5, 1/4 one by one. L3 `3/6 × 2/5 × 1/4 = 6/120`. L4 `= 1/20`, then rows D N D and D D N. L5 the tops 3, 2, 1 and the bottoms 6, 5, 4 glow in each row (D N D = 2/6 × 3/5 × 1/4; D D N = 2/6 × 1/5 × 3/4). L6 `3 × 1/20 = 3/20`. L7 pill.
- traps: one red card per choice, see below.
- variant: a new jar: 4 nickels, 2 dimes, 1 quarter, pill "exactly 40¢".
- try2: PauseCard, Countdown 5.
- variant-answer: L1 `7 × 6 × 5 = 210`, `210 ÷ 6 = 35`. L2 10 + 10 + 5 = 25 "too little". L3 quarter fixed, "15¢ left" = 5 + 10. L4 a 4 by 2 grid of nickel and dime pairs, `4 × 2 = 8`. L5 big 8/35.
- recap: L1 `good groups / all groups`; L2 three tagged nickels; L3 SignOff "See you next time!".
## Traps
A 1/20: counts the three nickels as one way (bank note). B 1/10 = 2/20: no natural slip; shown one group short. D 1/5 = 4/20: adds the quarter alone as a fourth way. E 3/10 = 6/20: 3 nickels × 2 dimes, only one dime taken.
## Not before
No 20 groups, no "both dimes" pair, no coin sums before solution 1. 3/20 as the result and the tick on C only from sol1-hit L7 and L8. 8/35 only on variant-answer L5.
## Thumb
Chip "AMC 8 Practice". Hook "Hit the Target?" (last word red). Figure: the jar with the six coins and three empty round slots. No chosen group, no fraction.

## As built (differs from the plan above)
- sol1-total L3: the six orders of one group (N1, N2, D1) are listed. sol1-hit L2: the quarter goes back at "nickels", so "more than 25¢" stays up over 2 s; L5: the three good groups stay side by side instead of taking turns in one slot; L6 fraction in words, `good groups / all groups`.
- sol2: each order is one row (coins, then fractions, `= 6/120 = 1/20`); coins fade out of the jar as they are drawn.
- traps: choice row on top, one red card below it; card and red chip switch together.
- No parent: figures and helpers written for this video, frame from `2026-12-24-ada-coins-in-bag`.
- After review: sol1-hit L3 shows three rows of empty places that the coins fill; sol2's first row sits mid-height until "but"; trap A shows `1 way / 20`; trap E's six pairs come at "six".
