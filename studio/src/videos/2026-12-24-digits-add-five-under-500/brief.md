# Build brief: 2026-12-24-digits-add-five-under-500
AMC 8-style, `amc_practice_amc8_mixed_template:c1-430` (level 4). Answer **20** (choice C, index 2). Variant (less than 600, digit sum 7): **33**.
Parent: `2026-12-14-digits-add-ten` (TWIN, app only). Reuse NumCard, NumChip, ChoiceRow, Marble, Divider, Jar, Chart, Triple, Overflow, Badge.
Prompt (verbatim): "How many whole numbers less than \(500\) have digits that add up to \(5\)?"
Choices A–E: 15, 19, 20, 21, 28.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No figure; bar heights are true counts, shown only after the pause.

## Not on screen before
- Row counts 6, 5, 4, 3, 2: `sol1-small` L3 / `sol1-rows`. **20 as a result, ✓ on C: `sol1-total` L2** (L1 shows `6 + 5 + 4 + 3 + 2 = ?`).
- "Zeros in front", jars, 7 spots: `sol2`. The special case 500: `sol1-rows` L5 at the earliest. No Ansel, 19, 208, 901 (parent's story).
- Variant: 9 spots, 36, the three removed numbers and 33 only in `variant-answer`, on their own lines.

## Scenes (parent scene → change)
- **intro** (new): an odometer-style counter flicks quickly from 0 towards 500 without stopping on any number; "digits add to 5?" tag. No tally.
- **question**: L1 card, L2 "less than 500" pulses, L3 "add up to 5" pulses, L4 choice row pulses as read.
- **asked**: L1 number cards `41` (4 + 1 = 5) and `203` (2 + 0 + 3 = 5). L2 range strip up to a wall at 500, "1, 2 or 3 digits".  **try1**: PauseCard, countdown 5.
- **sol1-small** (Small): L1 empty row chart, x = hundreds digit. L2 chips 5, 14, 23, 32, 41, 50 step in over column "none". L3 bar height 6.
- **sol1-rows** (Rows): L1 tiles `? □ □`, "share what's left". L2 hundreds 1, "add to 4": 104, 113, 122, 131, 140, bar 5. L3 hundreds 2, "add to 3": 203, 212, 221, 230, bar 4, "−1" arrow.
  L4 bars 3 and 2; chips 401, 410. L5 hundreds 5: `500` hits the wall, column struck out.
- **sol1-total** (Total): L1 bar labels lift into `6 + 5 + 4 + 3 + 2 = ?`. L2 `20` green, ✓ on C, chime at line end.
- **sol2** (Sol2): L2 `41 → 041`, `0 + 4 + 1 = 5`. L3 three jars, 5 marbles (0 / 4 / 1). L4 unrolled row with two dividers (first divider at the very front: the hundreds jar is empty).
  L5 `5 + 2 = 7`. L6 divider 1 "7 choices", divider 2 "6 choices", swap → "÷ 2". L7 `\dfrac{7 \times 6}{2} = 21`. L8 hundreds jar with all 5 marbles → `500`, red. L9 `21 − 1 = 20`. L10 pill.
- **traps** (red cards): L1 D: `500` still in the list. L2 B: the list with `5` missing. L3 A: three-digit rows only, 5 + 4 + 3 + 2 and `500`: `14 + 1 = 15`. L4 E: a row of 8 spots,
  `\dfrac{8 \times 7}{2} = 28`. L5 three jars side by side, two walls between them glow; the third divider falls off.
- **variant** / **try2**: card "less than 600, digits add up to 7". Countdown 5.
- **variant-answer** (VarAnswer): L1 `7 + 2 = 9` spots. L2 `\dfrac{9 \times 8}{2} = 36`. L3 cards 601, 610, 700 past a wall at 600. L4 `36 − 3 = ?`. L5 `33` green, chime at line end.
- **recap**: L1 `□ □ □` and jars. L2 wall with the too-big numbers bouncing off. L3 a clock face reading 3:20 may appear, then `<SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />`.

## Traps, one line each
A 15 = three-digit numbers only, 500 included · B 19 = missed the number 5 · D 21 = kept 500 · E 28 = three dividers (8 spots) instead of two.

## Thumb
Chip "AMC 8 Practice", hook **"Which Ones Make Five?"** (last word red). Number cards 41 and 203 with a "< 500" sign. No jars, no 500 card (trap D), no counts.
