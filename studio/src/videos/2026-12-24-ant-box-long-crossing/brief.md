# Build brief: 2026-12-24-ant-box-long-crossing
AMC 8-style, `amc_practice_amc8_geometry_template:c1-443` (level 4). Answer **17** (choice C, index 2). Variant: closed 24 x 4 x 3 box, corner to farthest corner: **25**.
Parent: `2026-11-29-ant-box-far-corner` (TWIN, app only). Reuse its box, ant, flag, fold, net cards, tiles, square cut, trap cards; siblings `2026-12-24-ant-box-15-5-3`, `-12-4-5`, `-6-5-3`.
Prompt (verbatim): "An ant walks on the outside of a closed \(15\) by \(5\) by \(3\) box, as shown. It goes from corner \(A\) to corner \(B\), the corner farthest from \(A\). What is the length of the shortest such walk?"
Choices A-E: 15, 16, 17, 18, 23.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860.

## The box, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main, vectors from the start corner: 15 edge (740, 0), 3 edge (0, -160) up, 5 edge (200, -80) going back. Start = front-bottom-left, far = back-top-right.
- Variant, start = front-bottom-left: 24 edge (680, 0), 3 edge (0, -200) up, 4 edge (160, -120) going back.
- **3 is the HEIGHT, 5 the depth.** A = start (ant), B = far corner (flag), dark letters close to the corners; choice letters stay in round chips. Hidden edges dashed.
- No start-to-far line and no path before Solution 1.
- Nets after the pause are TRUE scale: main 15 x 8 at 42 px per unit (630 x 336 px); the three-card row at 24 px per unit.

## Not on screen before
- Any net, path or "8": `sol1-unfold`.
- `8² + 15²` and 289: `sol1-pyth`. **17 and ✓ on C: `sol1-others` L6.**
- 259 and "two shortest sides": `sol2`. Variant 7 and 7 x 24: `variant-answer` L1-L2; 625: L3; **25: L4**. Hide the choice row from `variant` on.

## Scenes (parent scene -> change)
- **intro**: frame 0 the off-scale box, ant at A, flag at B, labels 15, 5, 3, no path.
- **question**: L1 card + choice row in. L2 the three labels pulse as read. L3 ant, then flag pulse. L4 "shortest" highlighted. L5 chips pulse one by one.
- **asked**: L1 tags "start" and "far corner". L2 outside faces glow, struck-through drill tag beside the box (no line inside it).
- **try1**: PauseCard, countdown 5.
- **sol1-unfold**: front = 15 x 3, top = 15 x 5, hinge = the shared 15 edge. L4 brackets `3 + 5 = 8` and 15 (lower strip front, upper strip top).
  L5 diagonal draws from the start (bottom left) to the far corner (top right): strong beat.
- **sol1-pyth**: L1 `8² + 15² = 64 + 225`. L2 `= 289`, tag "length²" (no root). L3 refold. The line crosses the 15 edge 5.62 units from the start end (3/8 of the way; no number shown).
- **sol1-others**: three net cards, card 1 = 15 x 8. L1 card 2: the left end face (3 x 5) + top face, joined along their shared 5 edge -> 18 x 5.
  L2 `18² + 5² = 324 + 25 = 349`. L3 card 3: front face + right end face, joined along their shared 3 edge -> 20 x 3, `20² + 3² = 409`.
  L4 "3 shapes, each twice" tag. L5 card 1 wins, others dim. L6 big `17`, C chip green ✓, chime at line end. L7 `17 × 17 = 289`.
- **sol2**: L1 tiles 3, 5, 15. L2 `3² + 5² + 15² = 259`. L3 "+ 2 × (the pair)". L4 the 8 x 8 square cut into 3 x 3, 5 x 5 and two 3 x 5 strips.
  L5 `2 × 15 = 30`, `259 + 30 = 289`. L6 `3 and 15: + 90`, `5 and 15: + 150`, growing bars. L7 3 and 5 snap together, 15 alone.
- **traps** (red cards, voiced one at full opacity):
  - L1 E 23: red path along three edges, `3 + 5 + 15 = 23`.
  - L2 D 18: `15 + 3 = 18`, tag "5 left out".
  - L3 A 15: the long edge alone in red; arrows 5 back, 3 up still to go.
  - L4-L5 B 16: dashed red tunnel start to far, `tunnel² = 259`, `16² = 256`, "just over 16". Drill icon ✗ on "outside".
- **variant** / **try2**: L1 new box with labels 24, 4, 3. L2 ant, flag, "shortest path = ?". No choices. Countdown 5.
- **variant-answer**: L1 `3 + 4 = 7`, 24 alone. L2 net 24 x 7 with diagonal, `7² + 24² = 49 + 576`. L3 `= 625`. L4 `25` green, chime at line end.
- **recap**: L1 lid opening again. L2 tiles: two short sides together, long side alone. L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Which Way Over?"** (last word red). The off-scale box, labels 15, 5, 3, ant and flag. No path, no net, no line through the box, no choice row.
