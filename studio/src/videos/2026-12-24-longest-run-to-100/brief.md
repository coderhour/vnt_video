# Build brief: 2026-12-24-longest-run-to-100
Question `amc_practice_amc8_mock_test_template:c2-842`. Answer **8 (C, index 2)**: 9 + 10 + ... + 16. Variant (total 90) answer **12**: 2 + ... + 13.
Parent: **2026-11-17-consecutive-sum-150** (TWIN; its variant IS this question, so publish them far apart). Reuse its staircase, lift layers, pair arcs, run strip, count ledger (parts.tsx) and its brief's rules for them.
Prompt (verbatim): The number \(100\) is written as a sum of at least two consecutive positive whole numbers. What is the largest possible number of terms in the sum?
Choices: A \(5\) · B \(7\) · C \(8\) · D \(9\) · E \(10\)

## Global rules
- Line numbers are 1-based within a scene; `narration.json` + `verify.py` are the contract. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style · Level 4".
- Purple #7b61ff = unknown / in focus, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card and A-E choice row together from the "five choices" line at the latest and through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: value and choice chip appear on that line only (one strong beat + chime). recap last line = SignOff card.

## Scenes (parent scene -> change)
- **intro**: new. A chain of blank tiles grows link by link toward a big "100", its end fading out (no countable length, no numbers on tiles).
- **question** (parent question): L2 new prompt card; choices on L3.
- **asked** (parent asked): L1 strip 4, 5, 6 (parent had 7, 8, 9). L2 goal chip "longest run that adds to 100".
- **stairs** (parent stairs + lift L1-2): L1-3 as parent. L4 one purple layer of 10 under the ten columns. L5 readouts 55, 65, 75, last digit lit, against 100; ledger "10 fails".
- **longest** (parent longest): one staircase, right-hand rows "steps | holds | leaves".
  - L1 columns 11, 12, 13 append to the 1-10 staircase: 91. L2 ghost column 14: 105 > 100, ledger "14 or more fails".
  - L3 13 | 91 | 9, a dashed lift layer of 13 with 9 filled. L4 top column off: 12 | 78 | 22, marks 12, 24. L5 11 | 66 | 34, mark 33.
  - L6 10 greyed; 9 | 45 | 55, mark 54. L7 next row "? | 36 | 64": the step count stays "?", layers fill exactly.
  - L8 columns pulse one by one. L9 reveal 8, chip C. L10 eight layers under, labels 9 ... 16, "= 100".
- **middle** (parent middle, first five lines): L1 3, 4, 5. L3 factors 5, 25 (1 crossed). L4 strip 18-22, middle 20. L5 middle 4, twelve tiles each side, those below 1 red.
- **pairs** (parent pairs): L2 odd / even tiles. L3 pair sums 25, 5 (1 crossed: too small). L4 strip 9-16 with 4 arcs of 25. L5 "20 pairs, 40 terms", red. L6 chip "list the odd factors".
- **traps**: A strip 18-22, green tick "works" + "not the longest". B and D cards together: 100 / 7 and 100 / 9 leave leftovers. E ten equal tiles of 10, red "not in a row".
- **variant / try2** (parent variant): total 90. **variant-answer**: L1 13 columns, 91. L2 top column off, 78, one purple layer slides under every step (no count shown). L3 strip 2 ... 13. L4 reveal 12.
- **recap**: staircase + lift; sign-off.

## Not on screen
"8 terms", run 9-16 or an 8-column label before longest L9; 5 or 18-22 as working before middle L4; 90 before variant L1; the count 12, 2 ... 13 before variant-answer L3-4 (longest L4's "12 steps" is fine).

## Traps
A 5 works, not longest. B 7 and D 9: odd counts must divide 100. E ten equal tens.

## Thumb
Chip "AMC 8 Practice", hook "Longest Chain?" (last word red), blank tiles with "+" between them leading to "= 100", the row running off the edge. No staircase, no count.

## As built
- intro: 13 blank tiles with "+" (right end fades), "100" on "one hundred". stairs: no pre-pause lift scene split (parent's lift scene is merged: lift L4 + readouts L5). longest: stairs x0 80 / colW 68, table steps | holds | leaves | lifts + verdict icons, persistent "14 or more" row, table fades at L9 (index 8); partial dashed lift layers for 13 (9 filled), 12 (10), 11 (1), 9 (1).
- middle L2 chips 1 (crossed), 5, 25; L5 braces 12 + 12, tiles below 1 red. pairs: 8 blank tiles + 4 arcs, labels 9-16 and "25" on the arcs only in L4; L5 text rows (no strip). traps B + D side by side; E ten tiles of 10.
- variant-answer: stairs 13 → 12 + one purple layer, then strip 2…13 (12 tiles, no count shown), answer 12 on the last line. recap: staircase of 8 + 8 lifts.
- After review: question card + choices up by frame 220 (own `ChoiceRow`, 48+ px). stairs: goal line on screen from the start, labels follow the lifts (2-11, 3-12). longest: no numbers under the steps while the count is "?" (they return with the answer).
  middle title "an odd count must divide 100". traps: B + D cards stay up, E row below them. variant-answer: no strip; "91 - 13 = 78", labels off until they return as 2 ... 13.
