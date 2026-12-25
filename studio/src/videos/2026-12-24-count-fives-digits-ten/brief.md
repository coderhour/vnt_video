# Build brief: 2026-12-24-count-fives-digits-ten
AMC 8-style, question `amc_practice_amc8_mixed_template:c1-301` (Level 4). Answer **15** (choice D, index 3). Variant answer **13**.
Nearest by wording `2026-12-01-base-six-digit-sum-ten` (NEAR: base 6, another range and method).
Prompt (verbatim): "How many positive whole numbers less than \(1000\) are divisible by \(5\) and have digits that add up to \(10\)?"
Choices A-E: 9, 10, 14, 15, 19. The bank has no figure. Line numbers are 1-based inside each scene.

## Must not be on screen early
- Before sol1: no piles, no split by last digit, no 55. In sol1-five the 55 (and any empty hundreds slot) appears only at L4.
- No total 15 before sol1-answer L2. Variant: no 80 before variant-answer L2, no 13 before L5.

## Scenes
- intro: a counter ticks 5, 10, 15, 20 with its digit sum beside it, then blurs.
- question: prompt card with two test chips: "divisible by 5", "digits add to 10". L4 choice row.
- asked: L1 325 = 5 x 65, 3 + 2 + 5 = 10, two ticks. L2 330, 3 + 3 + 0 = 6, one tick, one cross.
- try1: countdown 5 s, question visible.
- sol1-split: three digit slots; the last slot flips 0 / 5; two trays "ends in 0" (green), "ends in 5" (violet).
- sol1-zero: L1 _ _ 0 with "add to 10". L3 190, 280, 370, ..., 910. L4 all nine tiles, "9".
- sol1-five: L1 _ _ 5 with "add to 5". L2 145, 235, 325, 415, 505. L3 6 _ 5 crossed. L4 hundreds slot empties, 55 drops in. L5 "6".
- sol1-answer: L1 trays side by side, "9 + 6". L2 15, tick on D.
- sol2: table, one row per hundreds digit (none, 1 to 9), columns "ends in 0", "ends in 5". L2 55. L3 190 | 145. L4 280 | 235, 370 | 325, 460 | 415, 550 | 505.
  L5 640. L6 730, 820, 910. L7 brackets 5 x 2 = 10, 5 x 1 = 5, 10 + 5 = 15.
- traps: A only the green tray. C the 55 tile greyed out. B "digits add to 10" chip ringed. E (L4-L5) 19 - 9 = 10 beside the violet tray with 6 tiles.
- variant / try2: test chips "divisible by 5", "digits add to 8", "less than 1000".
- variant-answer: L1 170, 260, 350, 440, 530, 620, 710, 800. L2 80 joins, "9". L3 35, 125, 215, 305, "4". L4 "9 + 4". L5 13.
- recap: the two trays; L2 a short two-digit tile hops in. Sign-off text "High five!".

## Thumb
Hook "Fives that fit?" (last word red). Figure: tile 3 2 5 with "3 + 2 + 5 = 10". No 55, no trays, no slots with 0 or 5 marked.
