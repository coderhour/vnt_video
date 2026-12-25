# Build brief: 2026-12-24-ant-cube-edge-four
AMC 8-style, `amc_practice_amc8_geometry_template:c1-476` (level 4). Answer **80** (choice C, index 2). Variant: cube with edge 5, d² = **125**.
Nearest: `2026-11-29-ant-box-far-corner` and `2026-12-24-ant-box-15-5-3` (NEAR). Reuse their ant, flag, lid fold, net, trap cards; the cube figure and Solution 2 are new.
Prompt (verbatim): "An ant walks on the outside of a cube with edges of length \(4\). It goes from corner \(A\) to the opposite corner \(G\). Let \(d\) be the length of its shortest path. What is \(d^2\)?"
Choices A-E: 32, 48, 80, 128, 144.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860.

## The cube, OFF-scale before each pause (edge and face-diagonal readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main, from A: right (340, 0), up (0, -340), back (160, -120). A = front-bottom-left (ant), G = back-top-right (flag). Three labels "4" on one right, one up, one back edge.
- Variant (edge 5): right (320, 0), up (0, -320), back (180, -140), no corner letters.
- Hidden edges dashed. No A-to-G line and no path before Solution 1. Other corners get no letters. Choice letters stay in round chips.
- Net after the pause is TRUE scale: 4 wide x 8 tall at 80 px per unit (320 x 640 px).

## Not on screen before
- Net, path, "8": `sol1-unfold`. `4² + 8²`: `sol1-pyth` L3. `16 + 64` without a total: L4. **80 and ✓ on C: `sol1-pyth` L5.** Midpoint 2: `sol2` L3.
- d itself (a square root) is never said: don't show it. Variant 5 x 10: `variant-answer` L1; **125: L3**; "5 × edge²": L5. Hide the choice row from `variant` on.

## Scenes
- **intro**: frame 0 the off-scale cube, ant at A, flag at G, a "?" above. No path.
- **question**: L1 card + choice row in. L2 the edge labels pulse. L3 A, then G. L4 "d" and "d²" highlighted. L5 chips pulse one by one.
- **asked**: L1 outside faces glow, struck-through drill tag beside the cube. L2 goal chip `d² = d × d`.  **try1**: PauseCard, countdown 5.
- **sol1-unfold**: L2 front, left, bottom faces flash with A; back, right, top flash with G; then front and top stay lit. L3 top folds up about the shared edge.
  L4 brackets 4 (wide) and `4 + 4 = 8` (tall). L5 diagonal draws from A (bottom left) to G (top right): strong beat.
- **sol1-pyth**: L1 small copies of the net made from other face pairs, all the same 4 x 8. L2 grey three-face strip, tag "longer" (no number).
  L3 `d² = 4² + 8²`. L4 `= 16 + 64`. L5 `= 80`, C green ✓, chime at line end. L6 "goal: d²" chip ticked.
- **sol2**: L1 the shared (middle) edge glows. L2 brackets 8 up, 4 across. L3 dot at the crossing: 4 up, 2 across. L4 refold; dot at the middle of the cube's top front edge.
  L5 two equal right triangles, legs 2 and 4 (one per face). L6 `2² + 4² = 4 + 16 = 20`, tag "piece² = 20". L7 a length doubled beside a square cut in 4 equal squares, "× 4".
  L8 `4 × 20 = 80`. L9 pill "Where does it cross the edge?".
- **traps** (red cards): L1 A one face's diagonal, `16 + 16 = 32`, stops before G. L2 B dashed tunnel through the cube, `16 + 16 + 16 = 48`. L3 drill icon ✗ "outside only".
  L4 D an 8 x 8 square, `8² + 8² = 128`. L5 it shrinks to the 4 x 8 net. L6 E path along three edges, `12² = 144`.
- **variant** / **try2**: L1 cube labelled 5. L2 ant, flag, "d² = ?". Countdown 5.
- **variant-answer**: L1 net 5 x 10 (`5 + 5 = 10`). L2 `5² + 10² = 25 + 100`. L3 `125` green, chime at line end. L4 `80 = 5 × 16`, `125 = 5 × 25`. L5 `d² = 5 × (edge)²`.
- **recap**: L1 lid opening again. L2 net 1 edge x 2 edges. L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy unfolding!" />`.

## Traps, one line each
A 32 = one face diagonal squared. B 48 = inside diagonal squared. D 128 = 8² + 8². E 144 = (4 + 4 + 4)².

## Thumb
Chip "AMC 8 Practice", hook **"A to G. Shortest?"** (last word red). The off-scale cube, labels 4, ant at A, flag at G. No path, no net, no diagonal of any kind, no choice row.
