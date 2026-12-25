# Build brief: 2026-12-24-ava-evens-to-fifty

Question `amc_practice_amc8_number_theory_template:c1-660` (level 4). Answer **10** (choice **B**, index 1). Variant answer **14**.
Nearest video: `2026-11-18-threes-in-100-to-200` (NEAR: same topic, other problem; borrow chip and tile styles only).
Line numbers (L1, L2…) are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.
Badge "AMC 8-style · Level 4".

Prompt (verbatim): "Ava multiplies all the even numbers from \(2\) to \(50\). What is the largest whole number \(k\) such that \(3^k\) divides her product?"
Choices: A 8, B 10, C 12, D 16, E 25. No bank figure.

## Not on screen too early
- 10 as a result and the check mark on B: only from sol1-count L5 (L4 shows `8 + 2 = ?`). Before the pause: no 2s pulled out, no multiples of 3 lit; 45 is only an example of repeats.
- 14 as the variant's result: only from variant-answer L5 (L4 shows `10 + 3 + 1 = ?`).

## Scenes
- **intro** (1): even tiles 2, 4, 6, 8, … with a shy "3" peeking from behind the row (behind no particular tile).
- **question** (4): card; L2 `2 × 4 × 6 × … × 50`; L3 `3^k` with k = ?; L4 choices.
- **asked** (3), **try1**: L1 `3 × 3 × … × 3`, "k threes"; L2 "k = how many 3s hide?"; L3 `45 = 3 × 3 × 5`, two 3-dots.
- **sol1-split** (4): L1 a 2 lifts out of each tile; L2 `2 = 2 × 1`, `4 = 2 × 2`, `6 = 2 × 3`, `50 = 2 × 25`; L3 pile "25 twos" times row `1 × 2 × 3 × … × 25`; L4 the pile greys out.
- **sol1-count** (5): L1 3, 6, 9, 12, 15, 18, 21, 24 get one 3-dot, `24 = 3 × 8`, "8"; L2 second dot on 9 and 18, "+2"; L3 `27 = 3 × 3 × 3 > 25`; L4 `8 + 2 = ?`; L5 10, big beat.
- **sol2** (6): L2 row 6, 12, 18, 24, 30, 36, 42, 48; L3 second dot on 18 and 36; L4 54 past 50, cross; L5 `8 + 2 = 10`; L6 strategy chip.
- **traps** (5): A L1, C L2, D L3–L4, E L5.
- **variant** (2), **try2**, **variant-answer** (5): L1 `120 = 4 × 30`, 4s lift out, row 1 … 30; L2 "10 multiples of 3"; L3 9, 18, 27, "+3"; L4 `27 = 3 × 3 × 3`, `10 + 3 + 1 = ?`; L5 14.
- **recap** (3): L1 shared factor lifts out; L2 layers 3, 9, …; L3 `<SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />`.

## Traps
- A 8: one 3 per multiple of 3. C 12: the 3s in 1 × 3 × 5 × … × 49 (the odd numbers).
- D 16: multiples of 3 from 1 to 50, one each. E 25: how many numbers she multiplies.

## Thumb
Hook **"Evens Only!"**. Tiles 2, 4, 6, …, 50 and a "3?" bubble. No 2s pulled out, no dots, no k value.
