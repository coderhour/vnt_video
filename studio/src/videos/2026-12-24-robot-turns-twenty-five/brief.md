# Builder brief: 2026-12-24-robot-turns-twenty-five
Question `amc_practice_amc8_mixed_template:c1-660`. Badge "AMC 8-style · Level 4". Parent (NEAR, layout ideas only): `2026-11-19-robot-returns-start`.
**Answer: 72 meters (choice D, index 3). Variant answer: 45 meters.** `verify.py` recomputes every number below. Lines are counted from 0 (L0).

Prompt (verbatim): A robot walks \(1\) meter forward, then turns \(25^\circ\) to the left, and repeats these two steps. After how many meters of walking is the robot back at its starting point for the first time?
Choices: A \(14\), B \(15\), C \(25\), D \(72\), E \(360\) (correct_index 3)

Walk geometry: maths coordinates, y up, left turn = counterclockwise, start S = (0,0) facing right, each walk 1 unit. Green flag at S.
Draw one straight segment per beat with the robot icon at the tip and a turn arc at the corner; never tween along a curve.
True walk: corners lie on a circle, center (0.5, 2.255), radius 2.310; corner k is 25k degrees round it. It closes after 72 steps, 5 times round (a 72-point star).

## Scenes
- **intro**: OFF-scale partial walk of 3 segments, turn drawn 37 degrees but labelled 25°, flag, robot, dashed "?".
- **question**: card + sketch. L1 "1 meter, left 25°"; L2 repeat arrow; L3 "first time"; L4 choice row.
- **asked**: L0 "1 meter = 1 step"; L1 "same spot, any facing" and "first".
- **try1**: `<Countdown seconds={5}>`, card visible.
- **sol1-circle** (reuse the parent's sol1 circle idea, numbers changed): L1 first 5 corners, dashed circle; L2 two radii to consecutive corners, 25° between them; L3 rule card
  "home ⇔ total turning = whole number of full turns".
- **sol1-find**: table full turns → degrees → left over after 25s. L0 1 → 360 → 10; L1 2 → 720 → 20; L2 3 → 1080 → 5 and 4 → 1440 → 15; L3 5 → 1800 → 0 (green);
  L4 `4 × 25 = 100`, `1800 = 18 hundreds`, `18 × 4`; L5 badge **72 meters (D)** and the full 72-point star drawing itself quickly.
- **sol2**: L0 `25/360`; L1 `= 5/72` of a full turn per step; L2 `5n/72` must be whole; L3 "5 and 72: no common factor" → n is a multiple of 72; L4 72; L5 "when to pick" chip.
- **traps**: one red card per choice (see below).
- **variant**: card "left 32° after each meter"; no shape. **try2**: countdown.
- **variant-answer**: L0–L1 the same table with 32: left over 8, 16, 24, then 1440 → 0; L2 `1440 ÷ 32`; L3 badge **45 meters**; L4 `32/360 = 4/45`.
- **recap**: L0 rule card; L1 `25/360 = 5/72` with the bottom circled; L2 SignOff "Safe travels!".

## Traps
- A 14: 360 ÷ 25 rounded down; 14 × 25° = 350°, 10° short (L0–L1). B 15: rounded up; 375°, 15° too many (L2). L3: "close to home isn't home".
- C 25: the turn in degrees, not meters (L4).
- E 360: a full turn in degrees (L5); home at 72, 144, 216, 288, 360, so 360 is the 5th time (L6).

## Not on screen early
No 72, 1800 or 5/72 before sol1-find reaches them (72 only at L5); no star before L5; no 45, 4/45 before variant-answer L3.

## Thumb
Chip "AMC 8 Practice". Hook: **"When Is It Back?"** Figure: the off-scale 3-segment sketch, "25°" at the turn, "1 m" on a segment, flag, robot, dashed "?". No circle, no star.
