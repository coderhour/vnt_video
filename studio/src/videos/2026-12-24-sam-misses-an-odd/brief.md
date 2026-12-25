# Build brief: 2026-12-24-sam-misses-an-odd

Question `amc_practice_amc8_mock_test_template:c2-742` (level 4). Answer **27** (choice **D**, index 3). Variant answer **19**.
Nearest video: `2026-11-18-grid-1-to-9-lines` (NEAR: same topic, other problem; borrow chip and tile styles only).
Line numbers (L1, L2…) are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.
Badge "AMC 8-style · Level 4".

Prompt (verbatim): "Sam added the odd numbers \(1, 3, 5, 7, \ldots\) up to some odd number, but he left out one of them by mistake. His sum was \(373\). Which number did he leave out?"
Choices: A 21, B 23, C 25, D 27, E 29. No bank figure.

## Not on screen too early
- 27 as a result and the check mark on D: only from sol1-find L5 (L4 shows `400 − 373 = ?`). 400 from sol1-find L3. No dot square, no word "square" before sol1-squares.
- 19 as Zoe's number: only from variant-answer L3 (L2 shows `169 − 150 = ?`).

## Scenes
- **intro** (1): odd tiles 1, 3, 5, 7 slide into a tray; one blank "?" tile stays outside.
- **question** (5): card; L2 tiles 1, 3, 5, 7, …; L3 end tile "?" and a blank gap; L4 `sum = 373`; L5 choices.
- **asked** (1), **try1**: "where does it stop?" and "which one is missing?".
- **sol1-squares** (6): L2 `1 + 3 = 4`, `4 + 5 = 9`, `9 + 7 = 16`. L3 4, 9, 16 turn into square chips. L4 one dot, then an L-shaped wrap of 3 (2 × 2). L5 wraps of 5 (3 × 3) and 7 (4 × 4), each wrap its own colour, label "+2". L6 `first n odd numbers: n × n`.
- **sol1-find** (5): L2 `19 × 19 = 361` red; L3 `20 × 20 = 400` green; L4 `400 − 373 = ?`; L5 27, big beat.
- **sol1-check** (4): L1 `20th odd number = 2 × 20 − 1 = 39`, 27 lit in the row 1 … 39. L2 `21 × 21 = 441`, `441 − 373 = 68`. L3 "list stops at 41", cross. L4 two bars: gap (+43, +45, …) and last number (+2).
- **sol2** (7): L1 `odd + odd = even`, dots pairing. L2 373 odd, one dot unpaired: "odd count". L3 plus the missing one: "even count". L4 `18 × 18 = 324` x. L5 `22 × 22 = 484`, `484 − 373 = 111`, "stops at 43" x. L6 `400 − 373 = 27`. L7 strategy chip.
- **traps** (5): L2–L3 rows `373 + 21 = 394`, `373 + 23 = 396`, `373 + 25 = 398`, `373 + 29 = 402`; L4 chips 361, 400, 441, four crosses; L5 rings on C and E.
- **variant** (2), **try2**, **variant-answer** (5): L1 `12 × 12 = 144`; L2 `13 × 13 = 169`, `169 − 150 = ?`; L3 19; L4 `13th odd number = 25`; L5 `14 × 14 = 196`, gap 46, "stops at 27", cross.
- **recap** (3): L2 the dot square again; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps
- No choice here has a bank note. A 21, B 23, C 25, E 29: 373 plus each is 394, 396, 398, 402, none a square.
- C and E are two away from the answer: a small subtraction slip.

## Thumb
Hook **"One Got Away"**. Tiles 1, 3, 5, 7 and a blank tile rolling off, total 373. No dot square, no 400, no 27.
