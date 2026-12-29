# Build brief: 2026-12-24-half-spinner-sum-six

AMC 8-style, question `amc_practice_amc8_mixed_template:c1-540` (level 4). Answer **13/64** (choice C, index 2). Variant (2 is half, 1 and 3 quarters, sum 5): **15/64**.
Prompt (verbatim): "In the spinner shown, the sector labeled 1 is half of the circle, and the sectors labeled 2 and 3 are each a quarter. It is spun 3 times. What is the probability that the sum of the three numbers is 6?"
Choices: A 1/64, B 3/32, C 13/64, D 1/4, E 7/27.
No parent (new scenes). Lines are 1-based inside a scene.

## Figure: the spinner
- Circle centre (430, 460), R 290 (smaller, at the left, in sol1, the pauses, variant-answer and recap), as the bank's: 1 = the right half, 2 = the lower left quarter, 3 = the upper left quarter; an arrow at the centre. These sizes are given facts, so the figure is true.
- 1 teal `#0cc281`, 2 violet `#7b61ff`, 3 orange `#f59e0b`, the same colours for result chips. Three result slots beside it: `_ + _ + _`.
- Before the pause: no slice line through the 1 sector, no "1/2" or "1/4" labels (words "half" and "a quarter" are fine: the prompt says them).

## Not on screen early
- 13 as a count, 12/64: 12/64 first on sol1-mixed L4; L5 shows `12/64 + 1/64 =` with no result; `13/64` and ✓ chip C on L6.
- The equal-slice cut: first on sol2 L1. Variant and try2: question and uncut spinner only. 15 only on variant-answer L6 (L5 shows `(3 + 12)/64 =`).

## Scenes
- **intro**: the arrow spins, three slots, chip "= 6?".
- **question** (6): prompt card and chips A–E by L2; L2 lights the 1 sector, L3 the 2 and 3 sectors, L4 `sum = 6`, L5–L6 pulse the chips.
- **asked** (2): prompt card, chips and spinner stay up. L1 `1 + 1 + 1 = 3` and `3 + 3 + 3 = 9`. L2 target pill 6.
- **try1**: pause card, countdown 5.
- **sol1** (4): L2 `3 + ? + ?` → 1, 2. L3 `2 + 2 + 2 = 6`, "no 3". L4 two rows, from the word "two" (hold 1.0 s): "2, 2, 2" and "1, 2, 3 in any order".
- **sol1-twos** (2): `1/4 × 1/4 × 1/4 = 1/64`.
- **sol1-mixed** (6): the spinner at the right until L4, its sector lit with each fraction. L1 `1/2 × 1/4 × 1/4 = 1/32`. L2 the six orders 123, 132, 213, 231, 312, 321 as chip rows, `3 × 2 × 1 = 6`. L3 the product row steps through the six orders (23 frames each, outlined in the grid), always `= 1/32`. L4 `6/32 = 12/64`. L5 the sum. L6 reveal.
- **sol2** (6): L1 a cut splits the 1 sector: slices 1, 1, 2, 3. L2 `4 × 4 × 4 = 64`. L3 "2, 2, 2: 1 way". L4 `6 × 2 = 12` (the two teal slices light up in turn). L5 `12 + 1 = 13`. L6 pill.
- **traps** (6): L1 A 1/64 only 2, 2, 2. L2–L3 E 7/27: a spinner with three equal sectors, "not this one", then the spinner morphs into the real one (1 = half); "If equal: 7 of 27 results make 6" stays up. L4–L5 B 3/32 = 6/64: six orders once (from "six"), two teal slices missed, 2, 2, 2 greyed. L6 (picture and chip switch on the letter "D") D 1/4 = 16/64, "only 13".
- **variant** (2), **try2**: a new spinner, 2 = half (right), 1 and 3 quarters; card "3 spins. Sum = 5?".
- **variant-answer** (6): L1 slices 1, 2, 2, 3, "64 results". L2 orders 311, 131, 113, "3 ways". L3 orders 122, 212, 221. L4 `3 × 2 × 2 = 12`. L5 `(3 + 12)/64 =`. L6 `15/64`, chime.
- **recap** (3): L1 "list orders, multiply inside". L2 "add them all; bigger sector, bigger chance". L3 `<SignOff text="Give it a whirl!" />`.

## Thumb
Hook **"Not a Fair Wheel"**. Figure: the spinner, uncut, with the arrow blurred in motion and three empty slots "? + ? + ? = 6". No fractions.
