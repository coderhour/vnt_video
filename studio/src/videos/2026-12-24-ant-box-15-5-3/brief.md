# Build brief: 2026-12-24-ant-box-15-5-3
AMC 8-style, `amc_practice_amc8_geometry_template:c1-466` (level 5). Answer **289** = d² (choice B, index 1). Variant (box 10 × 4 × 3): **149** = d².
Parent: `2026-11-29-ant-box-far-corner`; closest layout: `2026-12-24-ant-box-12-4-5` (A and B named, squares only). TWIN, app only.
Reuse BoxFig, Ant, Flag, NoDrill, FoldFig, Net, Bracket, Tile, Path, TrapCard.
Prompt (verbatim): "An ant walks on the outside of a closed box that is \(15\) long, \(5\) wide and \(3\) tall. It goes from corner \(A\) to the opposite corner \(B\). Let \(d\) be the length of its shortest path. What is \(d^2\)?"
Choices A–E: 259, 289, 349, 409, 529.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920×1080, y down, stage above y ≈ 860.

## The box, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main: 15 edge = (640, 0) along the front bottom, 3 edge = (0, −160) up, 5 edge = (320, −80) going back.
- Variant: 10 edge = (520, 0), 3 edge = (0, −120) up, 4 edge = (200, −60) going back.
- **3 is the HEIGHT, 5 the depth.** A = front-bottom-left (ant), B = back-top-right (flag), dark letters set close to the corners; choice letters stay in
  their round chips. Hidden edges dashed. No line from A to B of any kind before Solution 1.
- Nets after the pause are TRUE scale (45 px per unit: 15 × 8 = 675 × 360 px; the three-net row at 20 px per unit).

## Not on screen before
- Any net, path, or "8": `sol1-unfold`. `64 + 225` without its total: `sol1-pyth` L2. **289 as a result / ✓ on B: `sol1-others` L5.** 259 as a sum and "two shortest sides": `sol2`.
- 17 (= d) is never said: don't show it. Variant 7 × 10 only on `variant-answer` L2, 149 on its L3.

## Scenes (parent scene → change)
- **intro** (Intro): off-scale box, ant at A, flag at B, labels 15, 5, 3, a "?" above.
- **question** (Question): L2 card + choice row; labels pulse as read. L3 A and B pulse. L4 "shortest path" and "d²" highlighted, chips pulse.
- **asked** (Asked): L1 A then B. L2 outside faces glow, NoDrill tag. L3 goal chip "d² = d × d".  **try1**: PauseCard, countdown 5.
- **sol1-unfold** (Unfold): front = 15 × 3, top = 15 × 5, hinge = the shared 15 edge on top of the front face. L4 brackets `3 + 5 = 8` and 15
  (lower strip 3 = front, upper strip 5 = top). L5 the diagonal draws from A (bottom left) to B (top right): strong beat.
- **sol1-pyth**: L1 `d² = 8² + 15²`. L2 `= 64 + 225`, tag "< 300", no total. L3 refold; the line crosses the 15 edge 5.625 from its left end (3/8 of the way).
- **sol1-others**: three net cards. Card 1: 15 × 8, `64 + 225` (no total). L1 card 2: LEFT END face (3 × 5) + TOP face (15 × 5), joined along their shared
  5 edge → 18 × 5. L2 `324 + 25 = 349`. L3 card 3: FRONT face (15 × 3) + RIGHT END face (5 × 3), joined along their shared 3 edge → 20 × 3,
  `20² + 3² = 409`. L4 card 1 wins, `d² = 64 + 225`. L5 `= 289` big, B green ✓, chime at line end.
- **sol2** (Sol2): tiles 3, 5, 15. L2 `9 + 25 + 225 = 259`. L3 "+ 2 × (the pair)". L4 the 8 × 8 square cut: 3 × 3, 5 × 5, two 3 × 5 strips.
  L5 `2 × (3 × 5) = 30`, `259 + 30 = 289`. L6 `3 and 15: + 90`, `5 and 15: + 150`. L7 3 and 5 side by side, 15 alone. L8 pill "Corner to far corner".
- **traps** (red cards): L1 E `8 + 15 = 23`, `23² = 529`. L2 "square first, then add": `8² + 15²` (no total again). L3 D the 20 × 3 net, `409`.
  L4 C the 18 × 5 net, `349`. L5 A `3² + 5² + 15² = 259`. L6 dashed red line straight through the box, NoDrill ✗. Left side: the net of each card (L1–L4), then the box drawn with 5 edge = (300, −140)
  (in the main projection the A–B tunnel would lie along the top right edge).
- **variant** / **try2**: L1 box with labels 10, 4, 3. L2 ant, flag, "d² = ?" (no letters A, B). Countdown 5.
- **variant-answer**: L1 `3 + 4 = 7`, 10 alone. L2 net 10 × 7, diagonal, `7² + 10² = 49 + 100`. L3 `= 149` green, chime at line end. L4 grey net 13 × 4, `169 + 16 = 185`.
- **recap** (Recap): `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Traps, one line each
A 259 = 3² + 5² + 15², the tunnel · C 349 = 18 × 5 net · D 409 = 20 × 3 net · E 529 = (8 + 15)².

## Thumb
Chip "AMC 8 Practice", hook **"Which Way, Ant?"** (last word red). The off-scale box with 15, 5, 3, ant at A, flag at B. No path, no net, no straight line
through the box (trap A), no number but the three sides.
