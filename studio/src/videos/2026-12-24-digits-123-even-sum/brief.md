# Build brief: 2026-12-24-digits-123-even-sum
AMC 8-style · Level 4, `amc_practice_amc8_counting_template:c1-096`. Answer **365** (choice C, index 2). Variant (three-digit numbers using only 1, 2, 3 and 5, even digit sum: **28**).
Nearest video: `2026-12-14-ones-twos-by-twelve` (NEAR, only the topic).
Prompt (verbatim): "How many six-digit numbers use only the digits \(1, 2\) and \(3\) and have an even digit sum?"
Choices A–E: 243, 364, 365, 486, 729.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860. No bank figure, nothing measured, so no off-scale concern.
NEAR: new scenes; digit tiles in the style of `2026-12-21-palindromes-by-nine` (its Composition has tiles and trap cards). Letters a, b, c, d are lower-case italic so they never look like choice letters.

The parent's table sorted by remainder after ÷ 3 (three columns); ours has TWO columns, "even sum" (green) and "odd sum" (purple).

## Not on screen before
- `sol1-rule`: even/odd sorting of the digits or the sums. `sol1-table` L7: 365 as a result, check on C. `sol1-table` never shows the odd count for six digits.
- `sol2` L5: the all threes number. `variant-answer` L5: 28. Variant and try2 cards: question only.

## Scenes
- **intro**: three digit tiles 1, 2, 3 (one neutral color) over six empty slots.
- **question**: L3 question card; L4 choice row A–E, chips pulse in order.
- **asked**: L1 tiles `1 1 2 3 3 2`, `1 + 1 + 2 + 3 + 3 + 2 = 12`, "even". L2 "repeats OK" and "no need to use all three".
- **try1**: PauseCard, countdown 5.
- **sol1-rule**: L1 two bins "evens" and "odds". L2 tiles 1 and 3 tagged "flips", 2 tagged "keeps". L3 arrow evens → evens labelled `2` (1 way). L4 two arrows odds → evens labelled `1` and `3` (2 ways). L5 `new evens = old evens + 2 × old odds`. L6 `new odds = old odds + 2 × old evens`.
- **sol1-table**: a table, columns "digits", "evens", "odds". L1 `1 | 1 | 2`. L2 `1 + 2 × 2 = 5`, `2 + 2 × 1 = 4`. L3 `5 + 2 × 4 = 13`, `4 + 2 × 5 = 14`. L4 `13 + 2 × 14 = 41`, `14 + 2 × 13 = 40`. L5 `41 + 2 × 40 = 121`, `40 + 2 × 41 = 122`. L6 row 6, evens only: `121 + 2 × 122 =`. L7 `365`, C green, strong beat, chime at line end. L4 and L5 speak only the products 28, 26, 80, 82: show each one under its `2 ×` term.
- **sol2**: L1 `3 × 3 × 3 × 3 × 3 × 3 = 729`. L2 swap badge `1 ↔ 2` on the first tile that isn't 3. L3 `312231 ↔ 322231`, second tile lit. L4 sums `12` even and `13` odd. L5 `333333`, `6 × 3 = 18`, "even". L6 `729 − 1 = 728`, `728 ÷ 2 = 364`. L7 `364 + 1 = 365`. L8 pill "when to use it".
- **traps**: L1 A five slots filled, the sixth empty, `243`. L2 E `729`, "no check". L3 D `2 × 243 = 486`. L4 even front → only `2`. L5 B `2 × 121 + 122 = 364`. L6 "odd sums: 364".
- **variant / try2**: tiles 1, 2, 3, 5 over three empty slots. Countdown 5.
- **variant-answer**: L1 `1 | 1 | 3`, tags flips/keeps. L2 `1 + 3 × 3 = 10`, `3 + 3 × 1 = 6`. L3 arrows ×1 and ×3. L4 `10 + 3 × 6 =`. L5 `28`, chime at line end.
- **recap**: L1 five tiles + a "last digit" slot; L2 the two bins; L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps, one line each (A, B, D, E all from the bank's notes)
A 243 = only the first five digits · B 364 = the rule reversed (counts the odd sums) · D 486 = 2·243, two endings every time · E 729 = no check.

## Thumb
Chip "AMC 8 Practice", hook **"Fill Six Spots!"** (last word red). Figure: tiles 1, 2, 3 above six slots, some filled `1 ? 3 ? ? 2`. No even/odd colors, no table, no count.
