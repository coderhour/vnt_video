# Build brief: 2026-12-24-threes-list-end-zeros

Question `amc_practice_amc8_number_theory_template:c1-617`. Answer **7** (choice C, index 2). Variant (multiples of 7 from 7 to 350) answer **12**.
Parent: `2026-12-14-thousand-divisors-zeros` (NEAR: same tool, twos and fives, other product).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Numbers at least 48 px, stage above y = 860.
Card, choices, pause, trap-card, variant and sign-off layouts: as in the parent. Each spoken number is on screen when it is said. Answer chime at the END of the reveal line.

Prompt (verbatim): "How many zeros are at the end of the product of all the multiples of \(3\) from \(3\) to \(90\)?"
Choices: A 3, B 6, C 7, D 9, E 30.

## Not on screen too early
- Before the pause: no 15, 30, 45, 60, 75 (draw the list as `3 × 6 × 9 × ⋯ × 90`), no count of the list, no fives.
- 7 or a tick on C not before sol1-list L6 (L5 shows `6 + 1 =`). Variant's 12 not before variant-answer L5.

## Scenes
- **intro** (1): cards 3, 6, 9, …, 90 slide into a "×" machine.
- **question** (4): L2 `3 × 6 × 9 × ⋯ × 90`. L3 mark "zeros at the end". L4 chips.
- **asked** (2): L1 the product with a long blurred number. L2 its tail glows, "0…0 ?".
- **sol1-tens** (4): L1 `10 = 2 × 5`. L2 the list as 30 cards (3 rows of 10). L3 `90 ÷ 3 = 30` cards; the 15 even ones (6, 12, 18, …) get a 2 badge, "at least 15 twos". L4 magnifier.
- **sol1-list** (6): L1 `3 × 5 = 15`. L2 light 15 30 45 60 75 90, a 5 badge each. L3 `75 = 3 × 5 × 5`, a second 5 badge. L4 150 beyond the end mark. L5 `6 + 1 =`. L6 `= 7`, C ticked.
- **sol2** (6): L1 `3 = 3 × 1`, `6 = 3 × 2`, `90 = 3 × 30`. L2 the 3s lift out, leaving `1 × 2 × 3 × ⋯ × 30`. L3 `30!` and the pile of threes, "no 2, no 5". L4 chips 5 10 15 20 25 30, two badges on 25. L5 `7 fives → 7 zeros`. L6 pill.
- **traps** (6): L1–L2 A 3: only 30 60 90; `15 × 6 = 90`. L3 B 6: misses the second 5 in 75. L4–L5 D 9: `3 + 6`, 30 60 90 counted twice. L6 E 30: a zero for each number; 3, 6, 9 have no 5.
- **variant** (2): `7 × 14 × 21 × ⋯ × 350`. **try2**: pause.
- **variant-answer** (5): L1 `350 = 7 × 50`, `50!`. L2 "10 fives". L3 25 and 50, "+2". L4 `10 + 2 =`. L5 `= 12`.
- **recap** (3): L1 a 2 and a 5 make a 0, fives run out first. L2 "count the fives, watch for doubles". L3 SignOff "Stay curious!".

## Thumb
Chip "AMC 8 Practice", hook **"How Does It End?"**, `3 × 6 × 9 × ⋯ × 90 = …???`. No zeros drawn that could be counted, no 7.
