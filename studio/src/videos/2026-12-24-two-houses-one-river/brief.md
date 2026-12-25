# Build brief: 2026-12-24-two-houses-one-river
AMC 8-style, `amc_practice_amc8_geometry_template:c1-479` (level 4). Answer **10** (choice B, index 1). Variant: heights 7 and 8 km, 20 km apart: **25** km.
Nearest: `2026-12-01-bee-tags-both-axes` (NEAR; its mirror lines and flip animation help). The river figure and Solution 2 are new. Same numbers as bank question `amc_practice_amc8_mixed_template:c1-758` (Sara's bucket).
Prompt (verbatim): "Houses \(A\) and \(B\) are on the same side of a straight river, as shown. \(A\) is \(3\) km from the river, \(B\) is \(5\) km from the river, and the points on the river right below them are \(6\) km apart. Sam walks from \(A\) to some point on the river, then to \(B\). What is the shortest distance he can walk, in km?"
Choices A-E: 8, 10, 11, 12, 14.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860.

## The river figure, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main: heights at 88 px per km, gap at 40 px per km. River line y = 720, foot of A (560, 720), foot of B (800, 720), A = (560, 456), B = (800, 280).
- Variant: heights at 40, gap at 15 px per km. Foot of the first house (500, 720), second (800, 720), houses at (500, 440) and (800, 400).
- River = a blue band below its bank line, tag "river". Dashed plumb lines with right-angle marks, labels 3, 5, 6 (variant 7, 8, 20). House icons; letters A, B beside them (choice letters in round chips).
- After the pause: TRUE scale, 60 px per km: bank line y = 420, foot of A (400, 420), foot of B (760, 420), A (400, 240), B (760, 120), B′ (760, 720). Best stop (535, 420).
  Variant answer at 22 px per km.

## Not on screen before
- Mirror, B′ or any straight A-to-B′ line: `sol1-mirror`. "8 in all": `sol1-line` L3. 100: L4. **10 and ✓ on B: `sol1-line` L6.** The best stop: `sol1-line` L2.
- Before the pause show at most a sample walk to a poor stop (never between the two feet), with no length.
- 9/4 (where the stop is) is never said: don't show it. Variant 15 and 625: `variant-answer` L1-L2; **25: L4**. Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the off-scale figure, Sam at A, a still "?" on the bank.
- **question**: L1 card + choice row in. L2 label 3. L3 label 5. L4 the two feet and label 6. L5 Sam at A, river glows, B glows. L6 chips pulse one by one.
- **asked**: L1 sample walk in two colours. L2 its stop steps between poor spots only (left of A's foot, A's foot, B's foot), both pieces change (no lengths).  **try1**: PauseCard, countdown 5.
- **sol1-mirror**: switch to true scale. L1 the bank shimmers purple. L2 B flips to B′ (hollow purple), label 5 below the river. L3 a stop P with equal tick marks on PB and PB′.
  L4 the walk A-P-B beside A-P-B′, same length.
- **sol1-line**: L1 the bent A-P-B′ pulls tight into a straight line: strong beat. L2 the crossing pops, Sam's real walk goes on to B in green.
  L3 right triangle: 6 along, `3 + 5 = 8` across the river. L4 `6² + 8² = 36 + 64 = 100`. L5 `√100 = ?`. L6 `10 km`, B green ✓, chime at line end.
- **sol2**: L1 the best stop glows. L2 equal angle marks at the bank for both pieces. L3 the two right triangles shaded, heights 3 and 5.
  L4 `8 : 6 = 4 : 3`, a small 3-4-5 triangle (4 tall, 3 wide). L5 `walk = 5/4 × height` (use \dfrac). L6 `15/4` on A's piece, `25/4` on B's piece. L7 `40/4 = 10`. L8 pill "Where to stop?".
- **traps** (red cards): L1 A `3 + 5 = 8`, "6 left out". L2 C `6 + 5 = 11`, "3 left out". L3 E the three-sided route, `3 + 6 + 5 = 14`.
  L4 D the walk A to the foot of B, then up. L5 `6² + 3² = 45`, "just under 7", `+ 5`, "just under 12". L6 ✗ "not the shortest".
- **variant** / **try2**: the variant figure, 7, 8, 20, "shortest walk = ?". Countdown 5.
- **variant-answer**: L1 flip, 20 along, `7 + 8 = 15`. L2 `15² + 20² = 225 + 400 = 625`. L3 `√625 = ?`. L4 `25 km` green, chime at line end. L5 3-4-5 triangle × 5.
- **recap**: L1 flip again. L2 bent becomes straight. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy walking!" />`.

## Traps, one line each
A 8 = 3 + 5. C 11 = 6 + 5. D 12 = about √45 + 5 (stop right below B). E 14 = 3 + 6 + 5.

## Thumb
Chip "AMC 8 Practice", hook **"Pick the Spot!"** (last word red). The off-scale figure with 3, 5, 6, both houses, a "?" on the bank. No walk, no B′, no choice row.
