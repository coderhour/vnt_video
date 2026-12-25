# Build brief: 2026-12-24-five-spaced-to-hundred
AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-869` (level 4). Answer **9** (choice B, index 1). Variant (seven numbers, sum 105): **4**.
Parent: `2026-11-29-three-prime-products` (NEAR, unrelated maths): nothing to reuse. Same topic: `2026-11-29-step-lists-to-100`, `2026-12-01-hundred-can-stacks`; keep the look different.
Prompt (verbatim): "Five different positive whole numbers are evenly spaced and add up to \(100\). How many such sets of five numbers are there?"
Choices A–E: 8, 9, 10, 18, 20.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. No bank figure. Main visual: five beads on a horizontal line, middle bead fixed, the others slide out evenly. Reveal lines: chime at line end. try1 / try2: PauseCard, countdown 5, question card still visible (try1 with choices, variant without).

## Not on screen before
- 20 as the middle number: `sol1-middle` L4. Any set that adds to 100: `sol1-steps`. Before the pause the beads for our set are blank, with no numbers and no scale.
- **9 as the count, ✓ on B: `sol1-steps` L8** (L7 shows "steps 1, 2, … 9 → ? sets"). 9 as a step or a bead value is fine.
- Variant: 15 as the middle, steps and 4 as the count only in `variant-answer`; **4 as the count only on L5**.

## Scenes
- **intro**: five blank beads, equal gaps, bracket "= 100".
- **question**: L1 card. L2 "evenly spaced" pulses with the gap arrows. L3 bracket "= 100". L4 chips pulse as read.
- **asked**: L1 beads 3, 5, 7, 9, 11 with "+2" arrows. L2 `3 + 5 + 7 + 9 + 11 = 35`, red ✗. L3 "smallest ≥ 1"; 3 … 11 and 11 … 3 tagged "same set".
- **sol1-middle**: L1 middle bead glows. L2 neighbours "−1 step", "+1 step" cancel. L3 ends "−2 steps", "+2 steps" cancel. L4 `5 · middle = 100`, `100 ÷ 5 = 20`. L5 `20` locked on the middle bead.
- **sol1-steps**: table, step / five numbers. L2 1: 18 19 20 21 22. L3 2: 16 18 20 22 24. L4 smallest column "−2" arrows; rows 3–8 stay blank. L5 9: 2 11 20 29 38, `20 − 18 = 2`. L6 row 10: `20 − 20 = 0` red, struck. L7 bracket steps 1 to 9, "? sets". L8 `9` green, ✓ on B.
- **sol2**: L1 five equal bars (smallest) in a staircase. L2 step blocks 1, 2, 3, 4 on top, `1 + 2 + 3 + 4 = 10`. L3 `5 · smallest + 10 · step = 100`. L4 `smallest + 2 · step = 20`. L5 "even + even = 20". L6 strip 2, 4, 6, …, 18, then 20 struck "step 0". L7 `9` green. L8 pill "no middle number".
- **traps** (red cards): L1 C 0, 10, 20, 30, 40, the 0 red. L2 D `9 · 2 = 18`, one set with arrows both ways. L3 E `10 · 2 = 20`. L4 A row "step 1" missing. L5 18, 19, 20, 21, 22 slides back in.
- **variant**: seven blank beads, bracket "= 105".
- **variant-answer**: L1 `105 ÷ 7 = 15` on the middle bead. L2 "−3 steps" to the left end. L3 `15 − 12 = 3` ✓, `15 − 15 = 0` ✗. L4 steps 1, 2, 3, 4, "? sets". L5 `4` green.
- **recap**: L1 beads with the middle one glowing, "middle = average". L2 beads slide out until the left one meets 0. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy stepping!" />`.

## Traps, one line each
A 8 = step 1 left out · C 10 = step 10, smallest is 0 · D 18 = up and down counted · E 20 = both slips.

## Thumb
Chip "AMC 8 Practice", hook **"Slide Them Apart?"** (last word red). Five blank beads on a line, equal gaps, "= 100". No 20, no numbers on the beads, no count.
