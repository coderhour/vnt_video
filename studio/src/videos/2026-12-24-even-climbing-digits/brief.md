# Builder brief: 2026-12-24-even-climbing-digits
Question `amc_practice_amc8_mock_test_template:c2-528`. Answer **C = 46** (index 2). Variant answer **50**. Parent `2026-11-18-multiples-9-increasing` (NEAR: digit tiles on a staircase, `parts.tsx`).
Prompt (verbatim): "How many four-digit even numbers have digits that increase from left to right, like \(1246\)?"
Choices (fixed order): A 35, B 45, C 46, D 56, E 63. Line numbers are 0-indexed. 49 lines.

## Global
- Digit tiles climb a staircase (parent Figure S: tile ~130×150, each 40 px higher). No candies, no dividers, no multiples of 9, no sums of digits.
- Colors: ending in 4 = blue `#3c83f6`, in 6 = green `#0cc281`, in 8 = violet `#7b61ff`; third digit = amber `#f59f0a`; odd or ruled-out = grey; traps `#ef4343`.
- **Not on screen early:** 46 (except its chip) before end-eight L5, no running total 11 or 45 in the solution; 10 before small-ends L5; 35 (except its chip) before end-eight L3; 50 before variant-answer L5.
- No figure to measure; nothing needs to be off-scale.

## Scenes
- **intro**: four `?` tiles climb from frame 0; the last one glows with tag "even". No count.
- **question** (parent `question`, new card text): L0 card + 5 chips. L1 mark "four-digit", "even", "increase from left to right"; tiles `1 2 4 6`. L2 chips pulse.
- **asked**: L0 parent `asked` L0 (tiles 1 2 4 6: a repeat drops level and greys, a `0` in front is struck). L1 last tile glows, "even".
- **try1**: parent.
- **sets** (parent `sets` L0–L1 with other digits): L0 loose tiles `6 1 8 2`. L1 they climb as `1 2 6 8`, pill "1 set → 1 number". L2 last tile "biggest", three empty steps below it. L3 last-digit row `2 4 6 8`: 2 greys out (three smaller digits can't fit), 4, 6, 8 light in their colors.
- **small-ends**: L0 `4` on top, `1 2 3` drop in. L1 blue `1234`, badge "ends in 4: 1". L2 `6` on top, tiles 1–5 below, "pick 3 = leave out 2".
  L3 rows of tiles 1–5 with two greyed: (1,2) (1,3) (1,4) (1,5), `4`; (2,3) (2,4) (2,5), `3`. L4 (3,4) (3,5), `2`; (4,5), `1`. L5 `4 + 3 + 2 + 1 = 10`, badge "ends in 6: 10".
- **end-eight** (key visual): L0 `8` on top, tiles 1–7. L1 three slots `7 × 6 × 5 = 210`. L2 one set, e.g. 2 5 7, shown in its 6 orders, `3 × 2 × 1 = 6`; the six merge into the one that climbs. L3 `210 ÷ 6 = 35`, badge "ends in 8: 35".
  L4 `1 + 10 + 35`. L5 `= 46`, chip C green, chime at line end.
- **sol2** (new table; columns: pairs below | third digit | even endings above | numbers): L0 empty table, third tile amber.
  L1 `1 | 3 | 4 6 8 | 3`. L2 pairs `12, 13, 23 → 3 | 4 | 6 8 | 6`. L3 `3 + 2 + 1 = 6`: `6 | 5 | 6 8 | 12`. L4 `10 | 6 | 8 | 10` (the same ten pairs as small-ends). L5 `10 + 5 = 15`: `15 | 7 | 8 | 15` (new pairs: 6 with 1…5).
  L6 a row `8` greys out (only 9 above it, odd), then the last column adds: `3 + 6 + 12 + 10 + 15 = 46`. L7 tip card "small pairs, not big groups".
- **traps** (red cards): L0 **A 35** only the violet badge lit; blue and green greyed, "forgot 4 and 6". L1 **B 45** ghost `1234`, `10 + 35 = 45`. L2–L3 **D 56** last tile `9`, `8 × 7 × 6 ÷ 6 = 56`, "9 is odd".
  L4–L6 **E 63** `9 × 8 × 7 × 6 ÷ 24 = 126`, `126 ÷ 2 = 63`; L6 bars: 56 end in 9 vs all even, the even bar shorter ("not half").
- **variant**: card "How many three-digit odd numbers have digits that rise from left to right, like 259?", tiles `2 5 9`. No choices.
- **try2**: parent.
- **variant-answer**: L0 last of three tiles "biggest", two empty steps. L1 `123`, 1. L2 ends in 5: `3 + 2 + 1 = 6`; ends in 7: 15 (as in sol2). L3 `8 × 7 ÷ 2 = 28`. L4 `1 + 6 + 15 + 28`. L5 `= 50`, chime.
- **recap**: L0 parent recap card "1 set → 1 number". L1 "Rule on the ending? Fix the last digit first." L2 `<SignOff text="Happy counting!" />`.

## Traps in one line each
A 35 = only endings in 8 (bank). B 45 = forgot 1234. D 56 = last digit 9. E 63 = half of all 126 rising four-digit numbers.

## Thumb
Chip "AMC 8 Practice". Hook **"Always Going Up?"** (last word red). Four climbing tiles `1 2 4 ?`, last one glowing. No count, no choices.
Title pick: `Climbing Digits, Even Ending: How Many? | AMC 8 Counting`.
