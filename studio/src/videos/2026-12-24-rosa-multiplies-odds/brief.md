# Build brief: 2026-12-24-rosa-multiplies-odds

Question `amc_practice_amc8_number_theory_template:c1-649` (level 4). Answer **12** (choice **C**, index 2). Variant answer **10**.
Nearest video: `2026-11-18-threes-in-100-to-200` (NEAR: same topic, other problem; borrow chip and tile styles only).
Line numbers (L1, L2…) are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.
Badge "AMC 8-style · Level 4".

Prompt (verbatim): "Rosa multiplies all the odd numbers from \(1\) to \(49\). What is the largest whole number \(k\) such that \(3^k\) divides her product?"
Choices: A 8, B 11, C 12, D 16, E 22. No bank figure.

## Not on screen too early
- 12 as a result and the check mark on C: only from sol1-more L6 (L5 shows `8 + 3 + 1 = ?`). Before the pause: no multiples of 3 lit, no count; 18 is only an example of repeats.
- 10 as the variant's result: only from variant-answer L4 (L3 shows `8 + 2 = ?`). (10 also appears in sol2 L5–L6: that is the evens' count.)

## Scenes
- **intro** (1): `1 × 3 × 5 × … × 49` as a long row of closed boxes, magnifying glass passing over.
- **question** (4): card; L2 the row; L3 `3^k` with k = ?; L4 choices.
- **asked** (3), **try1**: L1 `3 × 3 × … × 3`, "k threes"; L2 "k = how many 3s hide?"; L3 `18 = 2 × 3 × 3`, two 3-dots.
- **sol1-first** (3): L2 boxes 3, 9, 15, 21, 27, 33, 39, 45, one 3-dot each; L3 51 fades past 49, "8 numbers".
- **sol1-more** (6): L1 `9 = 3 × 3`; L2 a second dot on 9, 27, 45, "+3"; L3 `27 = 3 × 3 × 3`, third dot, "+1"; L4 `81 = 3 × 3 × 3 × 3 > 49`; L5 `8 + 3 + 1 = ?`; L6 12, big beat.
- **sol2** (7): L1 full bar 1–49 = odds + evens; L2 rows 16, 5, 1; L3 `16 + 5 + 1 = 22`; L4 `2, 4, …, 48 = 2 × 1, 2 × 2, …, 2 × 24`; L5 1–24: `8 + 2 = 10`; L6 `22 − 10 = 12`; L7 strategy chip.
- **traps** (4): letters A, B, D, E, one per line, each with its dots (A: first dots only; B: 27 with two dots).
- **variant** (2), **try2**, **variant-answer** (4): L1 boxes 5, 15, 25, 35, 45, 55, 65, 75, one 5-dot each; L2 `25 = 5 × 5`, second dots on 25 and 75; L3 `125 > 79`, `8 + 2 = ?`; L4 10.
- **recap** (3): L1 layers 3, 9, 27; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps
- A 8: one 3 per odd multiple of 3. B 11: 27 counted as two 3s.
- D 16: all multiples of 3 up to 49, one each. E 22: the 3s in 1 × 2 × … × 49.

## Thumb
Hook **"Count Every Three"**. `1 × 3 × 5 × … × 49` with a magnifying glass. No 3-dots on any number, no k value.
