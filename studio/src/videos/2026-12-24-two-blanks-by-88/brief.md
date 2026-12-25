# Build brief: 2026-12-24-two-blanks-by-88
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-090` (level 4). Answer **2** pairs (choice C, index 2): (a, b) = (4, 2) → 64328 and (0, 6) → 60368. Variant (9 _ 2 _ 2 by 88): **1** pair, (6, 7) → 96272.
Nearest videos: `2026-11-15-abcabc-div-88`, `2026-11-29-ababa-by-72` (NEAR, different forms). Borrow Tile, Strip, Brk, Split, Ending from ababa-by-72.
Prompt (verbatim): "For how many pairs of digits \((a, b)\) is the five-digit number \(\underline{6}\,\underline{a}\,\underline{3}\,\underline{b}\,\underline{8}\) divisible by \(88\)?"
Choices A–E: 0, 1, 2, 3, 4.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080.

## Core figure: five big digit tiles `6 a 3 b 8`
First blank a = violet #7b61ff, second blank b = amber, lowercase italic letters. The voice says "first blank" / "second blank": keep the two colours everywhere.
Before the pause the blanks hold smudges or the letters, never a trial digit.

## Not on screen before
- `8 × 11`: `sol1-split`. 328, 368: `sol1-eight` L2, L3. "b = 2 or 6": L5. a = 4, a = 0: `sol1-eleven` L4, L5. **Count 2 / ✓ on C: `sol1-eleven` L7.** 64328, 60368 in full: `sol2` L5.
- Variant: 232, 272 at `variant-answer` L1; a = 6 at L4; "1 pair" only at L5.

## Scenes
- **intro**: a price tag / label with the five tiles, the second and fourth smudged with ink.
- **question**: L1 card in. L2 tiles read left to right. L3 smudges turn into a and b. L4 "divisible by 88" pulses, tag "pairs (a, b)". L5 choice row pulses.
- **asked**: L1 digit wheel 0–9 beside each blank. L2 pair card `(a, b)`, goal chip "how many pairs?".  **try1**: PauseCard, countdown 5.
- **sol1-split**: L1 88 splits into 8 and 11. L2 two gates in a row: "÷ 8" and "÷ 11".
- **sol1-eight**: L1 `1000 = 8 × 125`, bracket on the last three tiles. L2 strip `320, 328`; 328 fits `3 b 8`. L3 a jump of 40 to 368. L4 jumps to 408 and back to 288, both red. L5 `b = 2 or 6`.
- **sol1-eleven**: L1 signs + − + − + drop over the tiles. L2 `6 − a + 3 − b + 8 = 17 − (a + b)`. L3 `17 − 6 = 11`, `17 − 17 = 0`, so `a + b = 6 or 17` (tag "18 at most").
  L4 b = 2: `a = 4` ✓, `a = 15` ✗. L5 b = 6: `a = 0` ✓, `a = 11` ✗. L6 the two rows glow, "how many?". L7 big **2 pairs**, ✓ on C, chime at line end.
- **sol2**: L1 heading "a + b = 6 or 17". L2 seven pair cards (0, 6) … (6, 0). L3 (8, 9), (9, 8), counter 9. L4 cards with b not 2 or 6 fade; (4, 2) and (0, 6) stay.
  L5 full numbers 64,328 and 60,368. L6 `88 × 731`, `88 × 686`. L7 pill "Stricter test first".
- **traps** (red cards): L1 B: only the b = 2 row. L2 A: `17 − (a + b) = 0` only; then b = 8 or 9, not 2 or 6. L3 E: the four first blanks tried: 4, 15, 0, 11. L4 15 and 11 don't fit in one tile.
  L5 D: tree b = 2 → one a, b = 6 → one a.
- **variant** / **try2**: tiles `9 _ 2 _ 2`. Countdown 5.
- **variant-answer**: L1 `2 b 2`: 232, 272, `b = 3 or 7`. L2 `9 + 2 + 2 = 13`, `a + b = 13 or 2`. L3 b = 3: `a = 10` ✗, `a = −1` ✗ (say "less than 0"). L4 b = 7: `a = 6` ✓. L5 **1 pair** (tile row 96272), chime at line end.
- **recap**: L1 88 → 8 and 11. L2 gate one fills b, gate two fills a. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy detecting!" />`.

## Traps, one line each
A 0 = only allowed the alternating sum to be 0 · B 1 = only b = 2 · D 3 = impossible: one a for each of two b's · E 4 = kept 15 and 11 as "digits".

## Thumb
Chip "AMC 8 Practice", hook **"What Got Smudged?"** (last word red). The tag with `6 ▒ 3 ▒ 8`, ink blots on the blanks, small "÷ 88". No digits in the blanks, no 8 × 11.
