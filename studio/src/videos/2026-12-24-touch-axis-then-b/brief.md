# Build brief: 2026-12-24-touch-axis-then-b
AMC 8-style, `amc_practice_amc8_geometry_template:c1-872` (level 4). Answer **4** (choice B, index 1). Variant: A (1, 4), B (8, 10): **3**.
Nearest: `2026-12-24-two-houses-one-river` (NEAR: its mirror flip and the bent-line-pulls-straight beat; the axes, points and Solution 2 numbers are new).
Prompt (verbatim): "Let \(A = (2, 3)\) and \(B = (10, 9)\). Point \(C\) is on the \(x\)-axis and makes the total distance \(AC + CB\) as small as possible. What is the \(x\)-coordinate of \(C\)?"
Choices A-E: 2, 4, 5, 6, 10.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860. Point letters A, B, C sit at dots; choice letters only in round chips.

## The axes figure, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main: axis at y = 720, origin x = 400. A = (620, 440) labelled (2, 3), B = (1480, 280) labelled (10, 9).
- Variant: same axis and origin. A = (520, 420) labelled (1, 4), B = (1360, 320) labelled (8, 10).
- Before the pause: NO grid, NO ticks, NO numbers along the axes, no plumb lines. Labels only at the points. A sample C (hollow, "C?") only left of A or right of x = 1300.
- After the pause: TRUE scale with grid and ticks, 55 px per unit, origin (500, 600): A (610, 435), B (1050, 105), A′ (610, 765), C (720, 600).
  Variant answer 48 px per unit, origin (500, 600): A (548, 408), B (884, 120), A′ (548, 792), C (644, 600).

## Not on screen before
- A′, mirror or any straight A′B line: `sol1-mirror` L2 / `sol1-line` L1. When the line first crosses the axis (`sol1-line` L1) mark C with "?" and hide the tick number under it.
- 12 over 8: `sol1-line` L2-L3. **The 4 and ✓ on B: `sol1-line` L7.** Variant 14 over 7: `variant-answer` L2; **3: L6** (hide its tick number until then).
- Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the off-scale figure, a dot runs from A toward the axis and stops at "?".
- **question**: L1 card. L2 A then B pop with coordinates. L3 the axis glows, sample path A-C-B (poor spot), text `AC + CB = as small as possible`. L4 choice row, chips pulse one by one.
- **asked**: L1 the sample path in two colours. L2 C steps between poor spots, both pieces change, no lengths. **try1**: PauseCard, countdown 5.
- **sol1-mirror**: switch to true scale. L1 a bent path. L2 A flips to A′ (hollow purple), 3 above and 3 below marked. L3 label (2, −3). L4 a spot P on the axis, equal tick marks on PA and PA′. L5 path A-P-B beside A′-P-B, same length.
- **sol1-line**: L1 the bent path pulls tight into the straight line A′B: strong beat. L2 leg `10 − 2 = 8`. L3 leg `3 + 9 = 12`. L4 `12 : 8 = 3 : 2`, a small 3-up 2-across step triangle.
  L5 that step laid at A′ ends on the axis. L6 `2 + 2 = ?`. L7 `x = 4`, chip B green ✓, chime at line end; the real path A-C-B in green.
- **sol2**: L1 the two triangles between the path A-C-B and the axis shaded. L2 equal angle marks at C. L3 heights 3 and 9. L4 `9 = 3 × 3`, widths "1 part" and "3 parts". L5 a bar of 8 cut into 4 parts of 2. L6 `2 + 2 = 4`. L7 pill "One height a multiple of the other?".
- **traps** (red cards, true scale): L1 A: path A, (2, 0), B. L2 E: path A, (10, 0), B. L3 D: midpoint 6, small inset with two equal heights where it does work. L4 A's height 3 beside B's 9. L5 C: A′ to (5, 0) to B, visibly bent. L6 `3 up, 3 across` then `9 up, 5 across`.
- **variant** / **try2**: the variant figure. Countdown 5.
- **variant-answer**: L1 flip to (1, −4). L2 `8 − 1 = 7`, `4 + 10 = 14`. L3 `14 : 7 = 2 : 1`. L4 4 up, 2 across. L5 `1 + 2 = ?`. L6 `x = 3` green, chime.
- **recap**: L1 both ends above the line, then flip one. L2 straight line, crossing pops. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy bouncing!" />`.

## Traps, one line each
A 2 = straight down from A. E 10 = straight down from B. D 6 = midpoint of 2 and 10 (right only for equal heights). C 5 = no known slip; shown to fail: the mirror path bends there.

## Thumb
Chip "AMC 8 Practice", hook **"Shortest Trip?"** (last word red). The off-scale figure with A (2, 3), B (10, 9) and a "?" on the axis. No path, no A′, no choice row, no ticks.
