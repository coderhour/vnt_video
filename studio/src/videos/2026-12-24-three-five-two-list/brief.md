# Build brief: 2026-12-24-three-five-two-list

Question `amc_practice_amc8_arithmetic_template:c1-898` (level 4). Answer **7** (choice **D**, index 3). Variant answer **11**.
Nearest video: `2026-11-29-list-adds-its-place` (NEAR: same topic, other problem; borrow chip and tile styles only).
Line numbers (L1, L2…) are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.
Badge "AMC 8-style · Level 4".

Prompt (verbatim): "A list starts \(3, 5\). After that, each number is the one before it minus the one before that, so the list goes \(3, 5, 2, -3, \ldots\) What is the sum of the first \(100\) numbers?"
Choices: A 0, B 2, C 5, D 7, E 10. No bank figure.

## Not on screen too early
- 7 as a result and the check mark on D: only from sol1-sum L6. Before the pause: nothing past the fourth number, no block, no "repeats".
- 11: only from variant-answer L4 (L3 shows `2 + 9 = ?`).

## Scenes
- **intro** (1): tiles 3, 5, 2, −3 on a wavy path that dips below a zero line, then a "?" tile.
- **question** (5): card; L2 tiles 3, 5; L3 rule strip `next = last − the one before`; L4 tiles 2, −3, …; L5 choices.
- **asked** (2), **try1**: L1 `5 − 3 = 2`, `2 − 5 = −3`; L2 "first 100 numbers: sum = ?".
- **sol1-repeat** (6): L2 `−3 − 2 = −5`, `−5 − (−3) = −2`; L3 `−2 − (−5) = 3`, `3 − (−2) = 5`; L4 the new 3, 5 line up under the first 3, 5; L5 arrows from the two before; L6 block `3, 5, 2, −3, −5, −2` boxed, "6 numbers".
- **sol1-sum** (6): L1 pairs 3/−3, 5/−5, 2/−2 cancel; L2 block = 0; L3 `100 = 16 × 6 + 4`, 16 small blocks and 4 loose tiles; L4 leftovers `3, 5, 2, −3`; L5 `3 + 5 + 2 − 3 = ?`; L6 7, big beat.
- **sol2** (9): L2 `3rd = 2nd − 1st`, `4th = 3rd − 2nd`; L3 2nd struck out, `3rd − 1st`; L4 column down to `100th = 99th − 98th`, strikes run down, `99th − 1st`; L5 bracket "numbers 3 to 100", then `+ 1st + 2nd`; L6 1st struck out, `2nd + 99th`; L7 `96 = 16 blocks`, the 97th, 98th, 99th = 3, 5, 2; L8 `5 + 2 = 7`; L9 strategy chip.
- **traps** (5): L1 A; L2 B `3 + 5 + 2 − 3 − 5 = 2`; L3 E `3 + 5 + 2 = 10`; L4 C, running-total row 3, 8, 10, 7, 2, 0; L5 the row loops, 5 not in it.
- **variant** (2), **try2**, **variant-answer** (4): L1 block `2, 9, 7, −2, −9, −7`; L2 block = 0, `50 = 8 × 6 + 2`; L3 tiles 2, 9, `2 + 9 = ?`; L4 11.
- **recap** (3): L2 16 grey blocks and 4 bright tiles; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Traps
- A 0: only the 16 full blocks. B 2: five leftovers instead of four. E 10: only three leftovers.
- C 5: no natural slip; the running totals 3, 8, 10, 7, 2, 0 repeat and are never 5.

## Thumb
Hook **"Up, Then Down"**. Tiles 3, 5, 2, −3, ? on the wavy path. No full block of six, no 0 sum.
