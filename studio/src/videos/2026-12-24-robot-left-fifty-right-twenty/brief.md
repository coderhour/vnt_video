# Builder brief: 2026-12-24-robot-left-fifty-right-twenty
Question `amc_practice_amc8_geometry_template:c1-171`. Badge "AMC 8-style · Level 4". Parent (NEAR, layout ideas only): `2026-11-18-robot-turns-north`.
**Answer: 24 turns (choice D, index 3). Variant answer: 15 turns.** `verify.py` recomputes every number below. Lines are counted from 0 (L0).

Prompt (verbatim): A robot faces north. It turns \(50^\circ\) to the left, then \(20^\circ\) to the right, then \(50^\circ\) left, then \(20^\circ\) right, and so on. After how many turns does it first face north again?
Choices: A \(12\), B \(13\), C \(23\), D \(24\), E \(36\) (correct_index 3)

The robot turns on the spot: top view inside a compass ring (N up). Left = counterclockwise. Heading = degrees left of north.
Headings after turns 1 to 8: 50, 30, 80, 60, 110, 90, 140, 120. After 22: 330; after 23: 380; after 24: 360.

## Scenes
- **intro**: compass, robot facing N, OFF-scale swing arrows: left drawn 65 degrees, right drawn 40, labelled 50° and 20°.
- **question**: card + same sketch. L2 "left 50°, right 20°"; L3 repeat strip; L4 goal "north again"; L5 choice row.
- **asked** (parent's `asked`, same lines): L0 "check only the stops"; L1 `360°` = one full turn.
- **try1**: `<Countdown seconds={5}>`, card visible.
- **sol1-pairs**: compass to scale. L1 `50° − 20° = 30°` left; L2 stops 30°, 60° marked; L3 `360 ÷ 30 = 12 pairs`. Don't write a number of turns.
- **sol1-between**: L0 highlight the mid-pair stop; L1 violet stops 50°, 80°, 110°; L2 `50 = 30 + 20`, each violet stop 20° past a spoke of the 30° grid; L3 full turns sit on the grid, violet never on N;
  L4 `12 × 2`; L5 badge **24 turns (D)**.
- **sol2**: clock face, north = 12, one robot pointer (NOT clock hands). L1 30° between numbers; L2 pointer steps 12, 11, 10, 9, then runs round to 12 with a pair counter to 12;
  L3–L4 after a lone left turn the pointer rests between 11 and 10 (50° = 1⅔ numbers); L5 "when to pick" chip.
- **traps**: one red card per choice, each with a mini compass (see below).
- **variant**: card "left 80°, right 40°, repeat"; no headings. **try2**: countdown.
- **variant-answer**: L0 `80° − 40° = 40°`, `360 ÷ 40 = 9 pairs = 18 turns`; L1 violet stops 80°, 120°, 160°; L2 `7 × 40° = 280°`, `280° + 80° = 360°`; L3 `14 + 1`; L4 badge **15 turns**;
  L5 list of stops 1 to 14, all between 0° and 360°.
- **recap**: L0 "pair → net turn"; L1 "check inside the pairs too"; L2 SignOff "Keep your compass handy!".

## Traps
- A 12: counts pairs as turns; 12 turns = 6 pairs = 180°, south (L0–L1). B 13: no natural slip; 180° + 50° = 230°, not north (L2).
- C 23: 330° + 50° = 380° sweeps past north and stops 20° too far; turn 24 brings it back (L3–L4).
- E 36: right turns forgotten, 36 × 50° = 1800° = 5 full turns; really 18 pairs = 540°, south (L5–L6).

## Not on screen early
No net 30°, no 12 pairs before sol1; no 24 before sol1-between L5; no 15 or 280° before variant-answer.

## Thumb
Chip "AMC 8 Practice". Hook: **"Dizzy Robot?"** Figure: robot on the compass facing N with the two off-scale swing arrows (50°, 20°). No 30°, no clock.
