# Build brief: 2026-12-24-power-minus-smaller-power
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-640` (level 4). Answer **21** (choice B, index 1). Variant (powers of 3, a ≤ 4): **10**.
Parent: `2026-11-29-square-minus-square` (NEAR, wording only): new visuals, no squares.
Prompt (verbatim): "How many different numbers can be written as \(2^{a} - 2^{b}\), where \(a\) and \(b\) are whole numbers with \(0 \le b < a \le 6\)?"
Choices A–E: 15, 21, 22, 36, 42.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure, nothing drawn to scale. Variables a, b italic purple `#7b61ff`; choices are capital chips. Reveal lines: chime at line end. try1 / try2: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- Any row of results or a row count: `sol1-list`. Before the pause the only result shown is 8 − 2 = 6.
- **21 as a result, ✓ on B: `sol1-repeats` L6** (L5 shows `1 + 2 + 3 + 4 + 5 + 6 = ?`). 21 as a plain chip value is fine. Binary and 7 · 6: `sol2`.
- Variant: its powers, rows and 10 only in `variant-answer`; **10 only on L5** (L4 shows `1 + 2 + 3 + 4 = ?`).

## Scenes
- **intro**: seven blank tiles, two lift out with a minus sign between them, result tile "?". No numbers and no count of tiles.
- **question**: L1 card. L2 `2^a − 2^b`. L3 `0 ≤ b < a ≤ 6` pulses part by part. L4 "different" pulses. L5 chips pulse as read.
- **asked**: L1 exponent strip 0 … 6, `2^0 = 1`. L2 the seven power tiles 1, 2, 4, 8, 16, 32, 64. L3 `8 − 2 = 6`. L4 word "different" with "a repeat counts once".
- **sol1-list**: staircase table, one row per bigger power, row counter at the right. L2 row 2: `1`. L3 row 4: `3, 2`. L4 row 8: `7, 6, 4`. L5 counters 1, 2, 3 glow. L6 rows 16, 32, 64 with counters 4, 5, 6 and blank cells (their values are not read).
- **sol1-repeats**: number line cut into bands (schematic widths). L1 row 8 band "4 to 7". L2 on it: `8 − 4 = 4`, `8 − 1 = 7`. L3 bands "8 to 15" and "16 to 31". L4 bands end to end, never overlapping; row 8 shows `7, 6, 4`, all different. L5 sum with "?". L6 `21` green, ✓ on B.
- **sol2**: L1 seven tiles, two picked. L2 `7 · 6 = 42`, `42 ÷ 2 = 21` (two rows). L3 "binary: only 1s and 0s". L4 `64 − 4 = 60 = 32 + 16 + 8 + 4`, under it `111100` (four 1s green, two 0s grey). L5 a second example `8 − 1 = 7 → 111` (no zeros). L6 brackets on `111100`: 2 zeros → b = 2, length 6 → a = 6. L7 pill "when the list would get long".
- **traps** (red cards): L1 E: `8 − 2` kept, `2 − 8` struck. L2 A: tile 1 (2^0) greyed, six tiles left. L3 D: 6 × 6 grid, a = 1…6, b = 0…5. L4 the cell a = 2, b = 5 red. L5 C: 0 added to the results. L6 `a = b` struck.
- **variant**: card `3^a − 3^b`, `0 ≤ b < a ≤ 4`, "how many different numbers?".
- **variant-answer**: L1 tiles 1, 3, 9, 27, 81. L2 rows 3: `2`; 9: `8, 6`; 27: `26, 24, 18`. L3 row 81: `80, 78, 72, 54`. L4 sum "?". L5 `10` green.
- **recap**: L1 "different choices → different results → count the choices" with the 21 cells of the staircase. L2 `<SignOff start={at(scene, 1, 0.1)} text="See you next time!" />`.

## Traps, one line each
A 15 = six powers, not seven · C 22 = the 21 results plus 0 (a = b) · D 36 = 6 choices × 6 choices, b may beat a · E 42 = both orders.

## Thumb
Chip "AMC 8 Practice", hook **"All Different?"** (last word red). Two tiles `2^a` and `2^b` with a minus sign, "= ?". No list, no binary, no count.

## As built
Choices are lettered chips (A 15 … E 42). `asked` and the pause card show the question, the chips and the power tiles. sol1-list: rows 2…64 with counters; sol2 L1 highlights 8 and 32 (bigger one "first"). Traps are one red card per choice (D and C keep the grid / sum across two lines). variant-answer shows counters 1–4 with the sum. Recap: three tags beside the 21-cell staircase.
After review: both tables have a header row with the power taken away (− 1, − 2, − 4 …); sol1-list L1 shows the seven power tiles, sol1-repeats L1 an "any repeats?" pill; row 8 stays under the sum until the 21; sol2 L4–L5 show the place values 32 … 1 under 111100.
