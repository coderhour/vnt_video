# Builder brief: 2026-12-24-climbing-digits-sum-20
Question `amc_practice_amc8_number_theory_template:c1-698`. Answer **B = 6** (index 1): 12359, 12368, 12458, 12467, 13457, 23456. Variant answer **8**: 1249, 1258, 1267, 1348, 1357, 1456, 2347, 2356.
Parent `2026-11-18-multiples-9-increasing` (NEAR: digit tiles on a staircase, amber extra blocks, `parts.tsx`).
Prompt (verbatim): "How many five-digit numbers have digits that get larger from left to right and add up to \(20\)?"
Choices (fixed order): A 5, B 6, C 7, D 8, E 12. Line numbers are 0-indexed. 48 lines.

## Global
- Colors as in the parent: tiles blue `#3c83f6`, winning sets green `#0cc281`, extra steps amber `#f59f0a`, ruled-out grey `#9aa3ad`, traps `#ef4343`. No multiples of 9, no 18 / 27.
- **Not on screen early:** a count of 6 (except its chip) before list20 L7: no running total beside the list, and never six empty slots waiting for sets.
  "Biggest digit 6" is a row label, not a count: always show the word "biggest". 8 as a count only at variant-answer L7. Never show 7 splits next to the variant.
- No figure to measure; nothing needs to be off-scale.

## Scenes
- **intro**: five `?` tiles climb from frame 0, tag "sum = 20". No real digits.
- **question** (parent `question`, new card text): full card + 5 chips at L0. L1 mark "five-digit". L2 mark "larger from left to right", "add up to 20". L3 chips pulse.
- **asked**: L0 parent `asked` L0, on generic tiles `1 3 5 7 8` (sum 24, not a solution): a repeat drops level and greys, a `0` in front is struck. L1 digit row 1…9, "pick 5, sum 20".
- **try1**: parent.
- **sets** (parent `sets` L0–L1): L0 loose tiles `6 1 9 2 4`. L1 they climb as `1 2 4 6 9`, pill "1 set → 1 number" (sum 22, not a solution). L2 empty table, header "biggest digit | the others | sets".
- **list20** (parent `list18` table): L0 row 9, "others add to 11", `1 + 2 + 3 + 4 = 10`, "+1". L1 bumping 1, 2 or 3 makes a repeat (grey), 4 → 5: `1 2 3 5 | 9`, 1.
  L2 row 8, add to 12: `1 2 3 6 | 8`, `1 2 4 5 | 8`, 2. L3 row 7, add to 13: `1 2 4 6 | 7`, `1 3 4 5 | 7`, 2. L4 row 6, add to 14: `2 3 4 5 | 6`, 1.
  L5 row 5 struck: `1 + 2 + 3 + 4 + 5 = 15`, "too small". L6 `1 + 2 + 2 + 1`. L7 `= 6`, chip B green, chime at line end.
- **bottom** (parent `bottom`): L0 staircase `1 2 3 4 5`, "sum 15". L1 `20 − 15 = 5`, five amber blocks waiting. L2 rule "extras never go down, left to right"; why: 3 + 1 = 4 and 4 + 0 = 4, "a repeat!".
  L3 a sample stack grows to the right. L4 seven split chips: `5`, `4+1`, `3+2`, `3+1+1`, `2+2+1`, `2+1+1+1`, `1+1+1+1+1`.
- **bottom-check** (key visual): L0 "7 splits"; five blocks on the last tile: `5 + 5 = 10`, tile cracks, chip `5` struck. L1–L3 each chip stacks its blocks on `1 2 3 4 5` and becomes its number:
  4+1 → 12359, 3+2 → 12368, 3+1+1 → 12458, 2+2+1 → 12467, 2+1+1+1 → 13457, five ones → 23456. L4 `7 − 1 = 6`, the six match the table rows ✓. L5 parent's tip.
- **traps** (red cards): L0 **A 5** list with 12359 as a ghost. L1 **C 7** the split `5`: tiles `1 2 3 4 10`, 10 struck. L2–L3 **D 8** `6 + 2`: 12566 and 13466, the two 6s on the same step; sums `= 20` true, "doesn't rise". L4 **E 12** 12359 ↔ 95321, `6 + 6 = 12`, "falls".
- **variant**: card "How many four-digit numbers have rising digits that add up to 16?", four `?` tiles. No choices.
- **try2**: parent.
- **variant-answer**: L0 staircase `1 2 3 4`, sum 10, `16 − 10 = 6` amber blocks. L1 "at most 4 parts". L2 `4 + 5 = 9`, cap line, "max 5 extras" (parent `bottom` L2).
  L3 rows by biggest part: 5: `5+1`; 4: `4+2`, `4+1+1`. L4 3: `3+3`, `3+2+1`, `3+1+1+1`. L5 2: `2+2+2`, `2+2+1+1`; 1: six ones struck. L6 `1 + 2 + 3 + 2`. L7 `= 8`, chime. The eight numbers may appear small beside their splits at L7.
- **recap**: L0 parent recap card. L1 "Fixed sum? Start smallest, hand out the extras." with the amber staircase. L2 `<SignOff text="Keep climbing!" />`.

## Traps in one line each
A 5 = left out 12359 (bank). C 7 = kept the split that needs a digit 10. D 8 = let in a repeated 6 (12566, 13466). E 12 = counted the six falling numbers too.

## Thumb
Chip "AMC 8 Practice". Hook **"Climb to Twenty?"** (last word red). Five climbing `?` tiles, tag "sum 20". No real digits, no count.
Title pick: `Five Rising Digits That Add to 20 | AMC 8 Number Theory`.
