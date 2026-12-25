# Builder brief: 2026-12-24-robot-two-turn-sizes
Question `amc_practice_amc8_geometry_template:c1-126`. Badge "AMC 8-style · Level 4". Parent (NEAR, layout ideas only): `2026-11-19-robot-returns-start`.
**Answer: 6 walks (choice B, index 1). Variant answer: 8 walks.** `verify.py` recomputes every number below. Lines are counted from 0 (L0).

Prompt (verbatim): A robot walks \(1\) metre, turns left \(50^\circ\), walks \(1\) metre, turns left \(70^\circ\), and keeps repeating these four moves. After how many walks of \(1\) metre is it first back where it started?
Choices: A \(3\), B \(6\), C \(9\), D \(12\), E \(36\) (correct_index 1)

Walk geometry: maths coordinates, y up, left turn = counterclockwise, start S = (0,0) facing right, each walk 1 unit. Green flag at S.
Draw one straight segment per beat with the robot icon at the tip and a turn arc at the corner; never tween along a curve.
True walk directions: 0, 50, 120, 170, 240, 290 degrees. Corners after each walk: (1, 0), (1.643, 0.766), (1.143, 1.632), (0.158, 1.806), (-0.342, 0.940), (0, 0).

## Scenes
- **intro**: OFF-scale partial walk of 3 segments, turns drawn 35 then 60 degrees but labelled 50° and 70°. Dashed "?" back to the flag. No closed path.
- **question**: card + the same sketch. L1 highlight "1 meter, left 50°"; L2 "1 meter, left 70°" and a 4-move loop strip (walk, 50°, walk, 70°); L3 goal; L4 choice row.
- **asked**: L0 chips "count walks, not turns" and "home = same spot, any facing"; L1 chip "first".
- **try1**: `<Countdown seconds={5}>`, card visible.
- **sol1-list**: a direction dial (circle with rays) plus a table walk → direction, no total shown. L0 ray 0°; L1 rays 50°, 120°; L2 rays 170°, 240°, 290°; L3 back to 0°.
- **sol1-cancel**: L0 light rays 0°, 120°, 240° green; L1–L2 slide those arrows end to end into an equilateral triangle of side 1, "cancels"; L3 the same in violet with 50°, 170°, 290°;
  L4 both triangles ticked; L5 badge **6 walks (B)**; L6 card "any sooner?".
- **sol2**: true walk to scale. L0 two walks joined by a thick arrow (big step, from S to (1.643, 0.766)); L1 turn 70° and the next big step; L2 `50° + 70° = 120°`;
  L3 big triangle S, (1.643, 0.766), (0.158, 1.806), "3 big steps = 6 walks". L4 big step labelled "more than 1 m" (true length 1.81);
  L5 the two other corners marked "more than 1 m from home"; L6 a 1 m circle round each of those corners, neither reaches S; first walk "1 m away"; L7 ticks on stops 1 to 5 "not home".
- **traps**: one red card per choice, shown on its own line (see below).
- **variant**: strip "walk, left 30°, walk, left 60°, repeat"; no shape. **try2**: countdown.
- **variant-answer**: L0 `30° + 60° = 90°`; L1 a square of big steps (each big step 1.93 m); L2 badge **8 walks**; L3 first walk "1 m away"; L4 the 3 other corners "more than 1 m".
- **recap**: L0 rule card "repeating group = one big step"; L1 "big steps → walks"; L2 SignOff "Keep wandering!".

## Traps
- A 3: 360 ÷ 120 = 3 big steps, each is two walks (L0–L1).
- D 12: 6 walks + 6 turns (L2). E 36: every turn 50°, 36 × 50° = 1800° = 5 full turns (L3).
- C 9: no natural slip; home at 6 and the path repeats, so stop 9 = stop 3, not home (L4–L5).

## Not on screen early
No 120° before sol1-list L1, no triangle before sol1-cancel L1, no closed walk or count of 6 walks before sol1-cancel L5. No 90°, square or 8 before variant-answer.

## Thumb
Chip "AMC 8 Practice". Hook: **"Lost Robot?"** Figure: the off-scale 3-segment sketch with 50°, 70° labels, flag, robot, dashed "?". No triangle, no answer.
