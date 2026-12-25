# Build brief: 2026-12-24-two-train-cars-six-children

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_mixed_template:c1-149`.
Answer **60** (choice C, index 2). Variant (two buses, 5:3 and 1:3, 8 children) answer **64**. NEAR `2026-11-15-exactly-two-of-2-3-5` (unrelated, nothing reused).

Prompt (verbatim): "Two train cars have the same number of people. In the first car, adults and children are in the ratio \(3:2\). In the second car, they are in the ratio \(1:2\). After \(6\) children move from the second car to the first, the first car is half children. How many people are in the two cars in all?"
Choices A to E: 40, 50, 60, 70, 80.

## Figure
No bank figure. Draw two side-view train cars of equal length, "Car 1" left and "Car 2" right. Ratio bars sit in the windows: car 1 = 3 violet adult blocks + 2 green child blocks; car 2 = 1 violet + 2 green.
Blocks have no count on them before sol1 L5. Draw six child icons walking over, but no countable crowd in the cars before the pause.
Car 1's blocks are 1/5 of the car, car 2's 1/3: equal cars, so the two block sizes differ. Never give them the same width.

## Scenes
- intro: six children cross the gangway from car 2 to car 1; "half children" tag on car 1.
- question: L2 "same number" sign; L3 ratio chips 3:2 and 1:2; L4 the move, tag "half children"; L5 choices.
- asked: L1 car 1's five blocks light. L2 two equal bars, adults = children.
- sol1: L2 pin on the 3 adult blocks. L3 child bar goes from 2 blocks to 3. L4 the new block holds the six children. L5 "1 part = 6".
- sol1-answer: L1 5 × 6 = 30. L2 30 + 30 with an empty result box. L3 60, chip C. L4 18 | 12 + 6 = 18. L5 car 2: 10 | 20.
- sol2: rows, one per line: n; (3/5)n; n + 6; (3/5)n = ½(n + 6); 6n = 5n + 30; n = 30 and 2 × 30 = 60.
- traps: L1 header "children = adults?" over the first car. L2-L5 a four-row table (one car, adults, children, children + 6): 20: 12, 8, 14. 25: 15, 10, 16. 35: 21, 14, 20. 40: 24, 16, 22. Red gap badges +2, +1, −1, −2. L6 "30 = one car".
- variant: two buses, chips 5:3 and 1:3, 8 children crossing. variant-answer: 5 blocks fixed, children 3 → 5 blocks, 2 parts = 8, 1 part = 4, 8 × 4 = 32, then 64 on L5.

## Traps
A 40, B 50, D 70, E 80 have no natural slip behind them: each is tested and fails by the count above. 30 is one car (not a choice).

## Not before
"1 part = 6": sol1 L5. 30: sol1-answer L1. 60 as a result: sol1-answer L3. 4 and 32: variant-answer L2 and L3. 64: variant-answer L5.

## Thumb
Hook "Half Are Kids Now?" with two train cars and six children crossing. No totals, no part size.

## Global rules
- Caption line numbers are 1-based in each scene. Shown == said: a number appears when it is spoken, not before.
- Numbers at least 48 px, one step per row, no chained equations. Trap cards red `#ef4343`, correct green `#21c45d`.
- Full prompt + choice row on screen by about 8 s and kept through `try1` (countdown 5 s). `try2`: only the variant question, countdown 5 s.
- Reveal chimes land at the END of the reveal line. `recap` last line = `<SignOff>` with that line's last sentence.
