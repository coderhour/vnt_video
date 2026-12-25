# Build brief: 2026-12-24-budget-of-three-pairs

`amc_practice_amc8_arithmetic_template:c1-778` (Level 4). Answer **25** = choice C (correct_index 2). Variant answer **41**.
NEAR of `2026-12-22-diamond-dots-real-or-fake` (a harder diamond; its trap 25 is this answer: borrow no numbers). `narration.json` + `verify.py` are the contract.

Prompt (verbatim): "How many pairs of integers \((x, y)\) satisfy \(|x - 1| + |y + 2| \le 3\)?"
Choices, in order: (A) \(16\) (B) \(24\) (C) \(25\) (D) \(28\) (E) \(49\)

## Global rules
- Badge "AMC 8-style · Level 4". Question card + five choice chips from the question scene on. Math ≥ 48 px.
- Numbers appear when spoken, not before. Traps red #ef4343, answer green #21c45d. Strong beat + chime only on the two reveal lines.
- All drawings are new (no parent scene to copy). L1, L2 … = line numbers, 1-based within a scene.
- try1 / try2: pause card, 5 s countdown, question (or variant) visible.
- Grid: x right, y up, axes labelled, x from −4 to 6 and y from −7 to 3 (equal scale). Never before sol1-steps L4: the center dot. Never before sol1-rings: rings, a diamond outline, or the set of solution dots.

## Scenes
- intro: two chips |x − 1| and |y + 2| sharing a purse of 3 coins. No grid.
- question: L3 the inequality, big. L4 choice chips.
- asked: L1 "…, −2, −1, 0, 1, 2, …". L2 (x, y) = (2, 0): |2 − 1| = 1, |0 + 2| = 2. L3 1 + 2 = 3 ✓, "≤ 3: exactly 3 is fine". No grid.
- sol1-steps: L2 number line x with 1 marked, "steps from 1". L3 vertical line y with −2 marked. L4 grid, center dot (1, −2). L5 one sample walk: 2 right, 1 up to (3, −1).
- sol1-rings (one color per ring, table on the right: distance → count):
  L1 center, 1. L2 (0, −2), (2, −2), (1, −1), (1, −3): 4. L3 straight (−1, −2), (3, −2), (1, 0), (1, −4), then (0, −1), (2, −1), (0, −3), (2, −3): 8.
  L4 straight (−2, −2), (4, −2), (1, 1), (1, −5), then (−1, −1), (3, −1), (−1, −3), (3, −3). L5 (0, 0), (2, 0), (0, −4), (2, −4): 12. L6 sum. L7 reveal 25, chip C green.
- sol2: same dots uncolored, columns light up. L2 x = 1: 7 dots, y −5…1. L3 x = 0, 2: 5 each. L4 x = −1, 3: 3 each. L5 x = −2, 4: 1 each. L6 7 + 10 + 6 + 2 = 25.
- traps: red cards A (rows y = −2, −1, 0, 1 lit: 7, 5, 3, 1; then the 9 below), B (center hollow), D (ring at distance 4 dashed, outside), E (7 × 7 square x −2…4, y −5…1; corner (4, 1): 3 + 3 = 6).
- variant: |x + 5| + |y − 2| ≤ 4 (inequality only, no grid).
- variant-answer: L1 new grid, x from −10 to 0 and y from −3 to 7, center (−5, 2). L2 rings 1, 4, 8, 12. L3 outer ring 16 (4 + 0, 3 + 1, 2 + 2, 1 + 3). L4 sum. L5 reveal 41.
- recap: L1 center + rings. L2 SignOff "See you next time!".

## Traps
A 16: middle row and up only. B 24: center left out. D 28: no natural slip, just too many. E 49: full 7 × 7 square.

## Thumb
Hook "Who fits?". The inequality big, a few scattered dots around a blank grid with "?". No center mark, no diamond.
