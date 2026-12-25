# Build brief: 2026-12-24-first-digit-walks-back

Question `amc_practice_amc8_number_theory_template:c1-730`. Answer **7** (choice C, index 2). Variant (207 larger) answer **6**.
Parent: `2026-12-01-last-digit-up-front` (NEAR: there the LAST digit moved to the front and the new number was a multiple; here the FIRST digit moves to the end and the gap is fixed).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Numbers at least 48 px, stage above y = 860.
Card, choices, pause, trap-card, variant and sign-off layouts: as in the parent. Each spoken number is on screen when it is said. Answer chime at the END of the reveal line.
Letters: F = first digit (green), R = the two digits behind it (purple). Write `100F + R`, `10R + F`.

Prompt (verbatim): "Moving the first digit of \(472\) to the end gives \(724\). For how many three-digit numbers does moving the first digit to the end give a number exactly \(135\) larger?"
Choices: A 5, B 6, C 7, D 8, E 9.

## Not on screen too early
- Before the pause: no number that works (126, 237, …), no F or R.
- The list has no counter; 7 or a tick on C not before sol1-list L7. Variant's 6 not before variant-answer L4.

## Scenes
- **intro** (1): three blank digit tiles, the first hops to the back. No digits.
- **question** (4): L2 tiles 4 7 2 → 7 2 4. L3 mark "exactly 135 larger". L4 chips.
- **asked** (1): `724 − 472 = 252`, crossed out, then `new − old = 135`.
- **sol1-split** (4): L1–L2 tiles 4 | 72 labelled F and R. L3 `old = 100F + R`. L4 the tile slides: `new = 10R + F`.
- **sol1-equation** (4): L1 `10R − R = 9R`. L2 `F − 100F = −99F`. L3 `9R − 99F = 135`, "÷ 9" tag. L4 `R − 11F = 15`, then `R = 11F + 15`.
- **sol1-list** (7): table with columns F, R, number, moved. L1 F 1, R 26. L2 `126 → 261`, `+135`. L3 "+11" arrow. L4 rows for R 26 37 48 59 70 81 92 appear one by one (numbers 126 237 348 459 570 681 792). L5 103 in red, crossed out. L6 frame the seven rows. L7 big 7, C ticked.
- **sol2** (8): column addition `1 b c + 135 = b c 1`. L2 units: `6 + 5 = 11`, c = 6, carry 1. L3 tens: `2 + 3 + 1 = 6`, b = 2. L4 hundreds `1 + 1 = 2`, `126`. L5 pill "one number at most per first digit". L6 hop +111 (first +1, rest +11). L7 the moved number: `10 × 11 + 1 = 111`, gap stays 135. L8 hops 126 … 792; then two small red column sums from the forced digits: `803 + 135 = 938`, not 038; `914 + 135 = 1049`, not 149.
- **traps** (6): L1 D 8: 103 let in. L2 E 9: F from 1 to 9. L3–L4 B 6: 570 thrown out for its zero, but `570 → 705`, +135. L5–L6 A 5: stopped at 570; 681 and 792 also work.
- **variant** (2): "exactly 207 larger". **try2**: pause.
- **variant-answer** (4): L1 `9R − 99F = 207`, `R = 11F + 23`. L2 R 34 45 56 67 78 89 (134 245 356 467 578 689). L3 100 crossed out. L4 big 6.
- **recap** (3): L1 the two place-value forms. L2 `gap = 9R − 99F`. L3 SignOff "Keep shuffling those digits!".

## Thumb
Chip "AMC 8 Practice", hook **"First Goes Last"**, tiles 4 7 2 with the 4 jumping over to the end. Never show 126 or another number that works.
