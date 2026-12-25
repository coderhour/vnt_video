# Build brief: 2026-12-24-robot-spiral-forty-moves
Question `amc_practice_amc8_arithmetic_template:c1-914`. Answer **20** (choice C, index 2). Variant (30 moves, how far east) answer **16**.
Parent (NEAR): none close (`2026-12-01-frog-zigzag-hops` shares only the "pair up the moves" idea; reuse its PauseCard, TrapCard, ChoiceRow, Eq, Chip look).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Badge "AMC 8-style · Level 4".

Prompt (verbatim on the card): "A robot starts at a point. It moves \(1\) unit north, then \(2\) units east, \(3\) units south, \(4\) units west, \(5\) units north, and so on, turning the same way each time and going \(1\) unit farther each move. After \(40\) moves, how many units west of its starting point is it?"
Choices A–E: 0, 10, 20, 40, 200.

## Figure
Path drawer `spiral(n)`: from (0,0), move m has length m, directions N, E, S, W repeating. Corners after moves 0–8:
(0,0) (0,1) (2,1) (2,−2) (−2,−2) (−2,3) (4,3) (4,−4) (−4,−4). East arrows violet #7b61ff, west arrows green #0cc281, north/south grey.
Start = a flag. Small compass N/E/S/W in a corner. North is up, west is left.

## Scenes
- **intro**: robot traces moves 1–5, a "?" cloud ahead of it. No numbers but the five move lengths.
- **question**: card + choice row. L2–L3 light each move of the 5-move path as it is read (labels 1 N, 2 E, 3 S, 4 W, 5 N). L5 highlight "40 moves", "units west". L6 pulse choices.
- **asked**: L1 compass needle clicks N, E, S, W, N. L2 a west-pointing arrow with "?" (no tick marks), north-south axis fades.
- **try1**: PauseCard, countdown 5; the 5-move path stays.
- **sol1-set-aside**: L1 grey arrows fade out. L2 two rows: East 2, 6, 10, … / West 4, 8, 12, …. L3 labels "move 2 = 2 units", "move 4 = 4 units".
- **sol1-pairs**: a flat east-west number line, robot on it. L1 2 east, 4 west → lands at 2 west. L2 6 east, 8 west → 4 west. L3 bracket "+2" over each pair. L4 chip "1 pair = 2 west".
- **sol1-count**: L1 `40 ÷ 4 = 10 pairs`. L2 last pair card: 38 E, 40 W. L3 `10 × 2 = ?`. L4 `20`, choice C green, chime.
- **sol2**: two rows of ten numbers, East 2 6 10 14 18 22 26 30 34 38, West 4 8 12 16 20 24 28 32 36 40. L2 east row. L3 arcs 2–38, 6–34 (`40`). L4 all five arcs, `5 × 40 = 200`.
  L5 west row, arcs, `5 × 44 = 220`. L6 `220 − 200 = 20 ✓`. L7 "When to use it" pill.
- **traps**: L1 card A 0: a closed loop picture, struck. L2 the true path after moves 4 and 8: 2 west, 4 west. L3 card B 10: "10 pairs × 2". L4 card D 40: robot at 20 E,
  the 40-long arrow west to 20 W. L5 card E 200: only the east row lit, then the west row 220 slides in.
- **variant**: 5-move path again, "30 moves", "units EAST?". **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 chips 28 W, 29 N, 30 E. L2 `7 × 2 = 14 west` on the line. L3 arrow 30 east from −14, `30 − 14 = ?`. L4 `16`, chime.
- **recap**: L1 one east + west pair with "+2 west". L2 "leftover?" chip beside a lone arrow. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you on the next path!" />`.

## Traps, one line each
A 0 = thinks each loop closes. B 10 = pairs, not doubled. D 40 = last move's length. E 200 = total east (west is 220).

## Never on screen before
Any path longer than 5 moves, any "pair" or "+2": before Solution 1. 20 (choice row aside): before sol1-count L4. The variant's 14: its L2; 16: its L4.
The path before the pause is 5 moves only, with no ruler or grid, so nothing on it can be measured against a choice.

## Thumb
The 5-move spiral big, robot at its tip, "?" beyond. Hook: **"Round and Round?"**. Never 20, no pair brackets.
