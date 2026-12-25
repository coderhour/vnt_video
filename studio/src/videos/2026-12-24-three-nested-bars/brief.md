# Build brief: 2026-12-24-three-nested-bars

`amc_practice_amc8_arithmetic_template:c1-781` (Level 4). Answer **8** = choice D (correct_index 3). Variant answer **7**.
NEAR of `2026-12-15-roller-coaster-cubic` (only the topic "work backward"). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "How many numbers \(x\) satisfy \(\big|\,|\,|x| - 4| - 2\,\big| = 1\)?"
Choices, in order: (A) \(2\) (B) \(4\) (C) \(6\) (D) \(8\) (E) \(16\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + five choice chips from the question scene on. Math ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). L1, L2 … = line numbers, 1-based within a scene.
- try1 / try2: pause card, 5 s countdown, question (or variant) visible.
- Three bar colors, kept all video: inner |x| teal, middle | |x| − 4 | purple, outer amber; outer bars drawn taller. "Size" in the voice = absolute value.
- Never before sol1-inner: any single value of x that works, or a count. No graph before sol2.

## Scenes
- intro: three nested pairs of bars around "x", no numbers.
- question: L2 build |x| → |x| − 4 → ||x| − 4|. L3 → | ||x| − 4| − 2 | = 1. L4 "How many numbers x?". L5 chips.
- asked: L1–L2 |3| = 3, |−3| = 3 on a number line. L3 "+, −, whole or not".
- sol1-outer: L2 outer bars off: ||x| − 4| − 2 = 1 or −1. L3 ||x| − 4| = 3 or 1. L4 the middle bars glow.
- sol1-middle: tree. L1 3 → |x| − 4 = 3, −3. L2 1 → |x| − 4 = 1, −1. L3 "+4" on each branch. L4 |x| = 7, 1, 5, 3 (branch order 3, −3, 1, −1).
- sol1-inner: L1 each size splits in two. L2 7 → 7, −7 first, then ±1, ±5, ±3. L3 4 × 2. L4 reveal 8, chip D green.
- sol2: graph of y = | ||x| − 4| − 2 |, equal scale, x from −9 to 9, y from 0 to 5. L2 dot (0, 2), "|0 − 4| − 2 = 2". L3 slope hint. L4 right half drawn: (0, 2) → (2, 0) → (4, 2) → (6, 0) → (9, 3).
  L5 line y = 1, dots at x = 1, 3, 5, 7. L6 left half mirrors in, dots at −1, −3, −5, −7, then 4 + 4 = 8.
- traps: red cards A (3 and 1), B (|x| = 7, 1, 5, 3 without ±), C (two lines: size 1 crossed out, then |1 − 4| = 3, 3 − 2 = 1 ✓), E (2 × 2 × 2 × 2 = 16 vs 2 × 2 × 2 = 8).
- variant: L1 ||x| − 5|. L2 | ||x| − 5| − 3 | = 2.
- variant-answer: the same tree. L1 ||x| − 5| = 5 or 1. L2 |x| − 5 = 5, −5, 1, −1. L3 |x| = 10, 0, 6, 4. L4 the 0 branch does not split. L5 3 × 2 + 1. L6 reveal 7.
- recap: L1 tree shrinks to an icon. L2 0 alone. L3 SignOff "See you at the next one!".

## Traps
A 2: stopped after the outer layer. B 4: each |x| once. C 6: one size lost. E 16: four doublings for three layers.

## Thumb
Hook "Peel it back". The nested equation big, "x = ?". No graph, no list of values.
