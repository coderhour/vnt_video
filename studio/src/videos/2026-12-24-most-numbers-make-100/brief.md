# Build brief: 2026-12-24-most-numbers-make-100
Question `amc_practice_amc8_number_theory_template:c1-896`. Answer **8 (C, index 2)**: 9 + 10 + … + 16. Variant (total 63) answer **9**: 3 + … + 11.
Parent: **2026-11-17-consecutive-sum-150** (TWIN; its variant is this total). Same question in other words: 2026-12-24-longest-run-to-100. Keep all three far apart when publishing.
Prompt (verbatim): The number \(100\) is written as a sum of consecutive positive integers using as many numbers as possible. How many numbers are used?
Choices: A \(5\) · B \(7\) · C \(8\) · D \(9\) · E \(10\)

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers are 1-based within a scene. Stage above y = 860, numbers >= 48 px, badge "AMC 8-style".
- Purple #7b61ff = in focus / unknown, green #0cc281 = found, red #ef4343 = trap or fails, #21c45d = correct choice. One `=` per row, no decimals.
- Question card with the A-E choice row on screen from the question scene through try1 (Countdown 5 s). try2 keeps the variant question, no choices.
- Reveal lines: the value and the choice chip appear on that line only (one strong beat + chime). Last recap line = SignOff card.
- No figure in the bank; nothing is drawn to scale before the pause.

## Main visual
The parent's run strip (tiles, middle tile green, pair arcs) for Solution 1 and its staircase with purple lift layers for Solution 2. The two solutions are in the opposite order from the parent.

## Scenes (parent scene -> change)
- **intro**: new. A big "100" with blank tiles sliding in from the side under it, the row running off the edge (no countable length).
- **question** (parent question): new prompt card, choices on L3. **asked** (parent asked): L1 name, L2 strip 7 8 9, L3 goal chip "longest run that adds to 100".
- **middle** (parent middle): L2 strip 3 4 5, 3 x 4. L3 rule card "count × middle". L4 divisors 1, 5, 25. L5 strip 18-22, middle 20, green tick. L6 middle 4 with twelve tiles each side, those below 1 red. L7 ledger "odd: 5", "even: ?".
- **pairs** (parent pairs): L1 arcs inward on blank tiles, no count readable (row fades in the middle). L2 "+1" on the left end, "−1" on the right end, tag "same sum" on the arcs. L3 odd / even tags. L4 rule card "pairs × pair sum = 100". L5 rows 25, 5, 1. L6 5: 20 pairs, 40 numbers, red. L7 1 struck; 25: 4 pairs, "numbers: ?". L8 reveal 8, chip C. L9 strip 9-16, middle pair 12 and 13, arcs of 25.
- **stairs** (parent stairs / lift / longest): L1 columns 1, 2, 3. L2 13 columns: 91; ghost column 14: 105 > 100. L3 one purple layer under all steps. L4 13 | leaves 9, a dashed layer of 13 with 9 filled. L5 table "steps | leaves": 12 | 22, 11 | 34, 10 | 45, 9 | 55. L6 all four rows red. L7 8 | 36 + 64, eight purple layers, labels 9 … 16. L8 chip "small total".
- **traps**: A strip 18-22, tick "works", tag "not the longest". B and D together: 100 / 7 and 100 / 9 leave leftovers. E ten blank tiles in 5 pairs, "pair sum 20, even", red.
- **variant / try2**: total 63.
- **variant-answer**: L1 11 columns, 66 > 63. L2 5 pairs, 63 / 5 not whole, red. L3 "? × 7 = 63". L4 strip 3 … 11 with 7 green, a brace "4" each side. L5 reveal 9.
- **recap**: the two rule cards side by side; sign-off.

## Not on screen
The run 9 … 16, "2 × 4 = 8" or 8 as a count before pairs L8; 5 or 18-22 as working before middle L5; 63 before variant L1; 9 as the variant count before variant-answer L5.

## Traps
A works, not longest. B 7 and D 9 are odd and don't divide 100. E 10 needs an even pair sum.

## Thumb
Chip "AMC 8 Practice", hook "Room for More?" (last word red). A big "100" over a row of blank tiles running off the edge. No numbers on tiles, no countable row.

## As built
Scene order follows narration.json (intro, question, asked, try1, middle, pairs, stairs, traps, variant, try2, variant-answer, recap). Copied `parts.tsx` from 2026-11-17-consecutive-sum-150 (Strip got `red`/`redAt`, Stairs `all`, labels ≥ 48 px); new Composition. Pairs L1-L3 show only the 3 outer tiles each side with "…" (no countable row), odd/even are printed inside the tiles; the reveal row "→ 8 numbers" and the answer badge + chime come at the end of "Eight numbers! Choice C." Stairs: columns drop away as 12, 11, 10, 9 steps are tried, then 8 steps with 8 lift layers labelled 9…16; table "steps | leaves" on the right. Thumb: "Room for More?" + green 100 over blank tiles running off the edge.
Changed in review: intro and thumb rows end in "…" inside the frame (nothing runs off the edge); middle L6 shows 100/25 = 4; the pairs table shows 100 ÷ 25 and 100 ÷ 5; the stairs table is "steps | hold | leaves" and the column labels follow the lifts; results are held into the next line (traps switch on "D" and "would").
