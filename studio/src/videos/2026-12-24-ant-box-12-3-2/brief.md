# Build brief: 2026-12-24-ant-box-12-3-2
AMC 8-style, `amc_practice_amc8_mock_test_template:c2-613` (level 4). Answer **13** (choice B, index 1). Variant: closed 16 x 7 x 5 box, corner to farthest corner: **20**.
Parent: `2026-11-29-ant-box-far-corner` (TWIN, app only). Reuse its box, ant, flag, fold, net cards, tiles, square cut, trap cards; siblings `2026-12-24-ant-box-15-5-3`, `-12-4-5`, `-6-5-3`.
Prompt (verbatim): "The box shown is \(12\) by \(3\) by \(2\). An ant crawls on the outside of the box from corner \(A\) to the opposite corner \(B\). What is the length of the shortest path?"
Choices A-E: 12, 13, 14, 15, 17.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860.

## The box, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main, vectors from the start corner: 12 edge (-640, 0), 2 edge (0, -160) up, 3 edge (-200, -80) going back. Start = front-bottom-right, far = back-top-left.
- Variant, start = front-bottom-left: 16 edge (700, 0), 5 edge (0, -220) up, 7 edge (200, -80) going back.
- **2 is the HEIGHT, 3 the depth.** A = start (ant), B = far corner (flag), dark letters close to the corners; choice letters stay in round chips. Hidden edges dashed.
- In the bank figure A (bottom right) is at the BACK and B (top left) at the front. Our drawing is its mirror image: A front-bottom-right, B back-top-left, same edges and same lengths, so the front + top route is visible. Use this drawing, not the bank SVG.
- No start-to-far line and no path before Solution 1.
- Nets after the pause are TRUE scale: main 12 x 5 at 53 px per unit (636 x 265 px); the three-card row at 32 px per unit.

## Not on screen before
- Any net, path or "5": `sol1-unfold`.
- `5² + 12²` and 169: `sol1-pyth`. **13 and ✓ on B: `sol1-others` L6.**
- 157 and "two shortest sides": `sol2`. Variant 12 and 12 x 16: `variant-answer` L1-L2; 400: L3; **20: L4**. Hide the choice row from `variant` on.

## Scenes (parent scene -> change)
- **intro**: frame 0 the off-scale box, ant at A, flag at B, a pencil icon beside it (it draws nothing), labels 12, 3, 2, no path.
- **question**: L1 card + choice row in. L2 the three labels pulse as read. L3 ant, then flag pulse. L4 "shortest" highlighted. L5 chips pulse one by one.
- **asked**: L1 tags "start" and "far corner". L2 outside faces glow, struck-through drill tag beside the box (no line inside it).
- **try1**: PauseCard, countdown 5.
- **sol1-unfold**: front = 12 x 2, top = 12 x 3, hinge = the shared 12 edge. L4 brackets `2 + 3 = 5` and 12 (lower strip front, upper strip top).
  L5 diagonal draws from the start (bottom right) to the far corner (top left): strong beat.
- **sol1-pyth**: L1 `5² + 12² = 25 + 144`. L2 `= 169`, tag "length²" (no root). L3 refold. The line crosses the 12 edge 4.80 units from the start end (2/5 of the way; no number shown).
- **sol1-others**: three net cards, card 1 = 12 x 5. L1 card 2: the right end face (2 x 3) + top face, joined along their shared 3 edge -> 14 x 3.
  L2 `14² + 3² = 196 + 9 = 205`. L3 card 3: front face + left end face, joined along their shared 2 edge -> 15 x 2, `15² + 2² = 229`.
  L4 "3 shapes, each twice" tag. L5 card 1 wins, others dim. L6 big `13`, B chip green ✓, chime at line end. L7 `13 × 13 = 169`.
- **sol2**: L1 tiles 2, 3, 12. L2 `2² + 3² + 12² = 157`. L3 "+ 2 × (the pair)". L4 the 5 x 5 square cut into 2 x 2, 3 x 3 and two 2 x 3 strips.
  L5 `2 × 6 = 12`, `157 + 12 = 169`. L6 `2 and 12: + 48`, `3 and 12: + 72`, growing bars. L7 2 and 3 snap together, 12 alone.
- **traps** (red cards, voiced one at full opacity):
  - L1 E 17: red path along three edges, `2 + 3 + 12 = 17`.
  - L2 D 15: `3 + 12 = 15`, tag "2 left out".
  - L3 C 14: `2 + 12 = 14`, tag "3 left out".
  - L4 A 12: the long edge alone in red; arrows 3 back, 2 up still to go.
  - L5 dashed red tunnel, drill icon ✗, tag "outside only" (its length is not said: show none).
- **variant** / **try2**: L1 new box with labels 16, 7, 5. L2 ant, flag, "shortest path = ?". No choices. Countdown 5.
- **variant-answer**: L1 `5 + 7 = 12`, 16 alone. L2 net 16 x 12 with diagonal, `12² + 16² = 144 + 256`. L3 `= 400`. L4 `20` green, chime at line end.
- **recap**: L1 lid opening again. L2 tiles: two short sides together, long side alone. L3 `<SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Plan Its Route!"** (last word red). The off-scale box, labels 12, 3, 2, ant and flag. No path, no net, no line through the box, no choice row.
