# Build brief: 2026-12-24-ant-box-2-4-8
AMC 8-style, `amc_practice_amc8_mixed_template:c1-775` (level 4). Answer **10** (choice B, index 1). Variant: closed 9 x 7 x 5 box, corner to farthest corner: **15**.
Parent: `2026-11-29-ant-box-far-corner` (TWIN, app only). Reuse its box, ant, flag, fold, net cards, tiles, square cut, trap cards; siblings `2026-12-24-ant-box-15-5-3`, `-12-4-5`, `-6-5-3`.
Prompt (verbatim): "A closed box is \(2\) by \(4\) by \(8\) inches. An ant walks on the outside of the box from one corner to the opposite corner, the one farthest from it. What is the length of the shortest such path, in inches?"
Choices A-E: 8, 10, 12, 14, 16.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Px on 1920x1080, y down, stage above y = 860.

## The box, OFF-scale before each pause (readings checked in verify.py; scale only uniformly; chip "Not to scale")
- Main, vectors from the start corner: 8 edge (500, 0), 2 edge (0, -120) up, 4 edge (200, -80) going back. Start = front-bottom-left, far = back-top-right.
- Variant, start = front-bottom-left: 9 edge (540, 0), 5 edge (0, -300) up, 7 edge (300, -100) going back.
- **2 is the HEIGHT, 4 the depth.** No corner letters (the prompt has none): ant at the start, flag at the far corner. Hidden edges dashed.
- No start-to-far line and no path before Solution 1.
- Nets after the pause are TRUE scale: main 8 x 6 at 80 px per unit (640 x 480 px); the three-card row at 40 px per unit.

## Not on screen before
- Any net, path or "6": `sol1-unfold`.
- `6² + 8²` and 100: `sol1-pyth` L1-L2. **10: `sol1-pyth` L3** (own card on the diagonal, "this route"). ✓ on B: only `sol1-others` L5.
- 84 and "two shortest sides": `sol2`. Variant 12 and 12 x 9: `variant-answer` L1-L2; 225: L3; **15: L4**. Hide the choice row from `variant` on.

## Scenes (parent scene -> change)
- **intro**: frame 0 the off-scale box, a hurrying ant at the start (speed lines), flag at the far corner, labels 8, 4, 2, no path.
- **question**: L1 card + choice row in. L2 the three labels pulse as read. L3 ant, then flag pulse. L4 "shortest" highlighted. L5 chips pulse one by one.
- **asked**: L1 tags "start" and "far corner". L2 outside faces glow, struck-through drill tag beside the box (no line inside it).
- **try1**: PauseCard, countdown 5.
- **sol1-unfold**: front = 8 x 2, top = 8 x 4, hinge = the shared 8 edge. L4 brackets `2 + 4 = 6` and 8 (lower strip front, upper strip top).
  L5 diagonal draws from the start (bottom left) to the far corner (top right): strong beat.
- **sol1-pyth**: L1 `6² + 8² = 36 + 64`. L2 `= 100`, `? × ? = 100`. L3 `10` on the diagonal, soft chime at line end. L4 refold. The line crosses the 8 edge 2.67 units from the start end (2/6 of the way; no number shown).
- **sol1-others**: three net cards, card 1 = 8 x 6. L1 card 2: the left end face (2 x 4) + top face, joined along their shared 4 edge -> 10 x 4.
  L2 `10² + 4² = 100 + 16 = 116`. L3 card 3: front face + right end face, joined along their shared 2 edge -> 12 x 2, `12² + 2² = 148`.
  L4 "3 shapes, each twice" tag. L5 card 1 wins (100 smallest), B chip green ✓, chime at line end.
- **sol2**: L1 tiles 2, 4, 8. L2 `2² + 4² + 8² = 84`. L3 "+ 2 × (the pair)". L4 the 6 x 6 square cut into 2 x 2, 4 x 4 and two 2 x 4 strips.
  L5 `2 × 8 = 16`, `84 + 16 = 100`. L6 `2 and 8: + 32`, `4 and 8: + 64`, growing bars. L7 2 and 4 snap together, 8 alone.
- **traps** (red cards, voiced one at full opacity):
  - L1 D 14: red path along three edges, `2 + 4 + 8 = 14`.
  - L2 C 12: `4 + 8 = 12`, tag "2 left out".
  - L3 A 8: the long edge alone in red; arrows 4 back, 2 up still to go.
  - L4 E 16: `16 > 14`, "longer than the edge walk".
  - L5 dashed red tunnel, drill icon ✗, tag "outside only" (its length is not said: show none).
- **variant** / **try2**: L1 new box with labels 9, 7, 5. L2 ant, flag, "shortest path = ?". No choices. Countdown 5.
- **variant-answer**: L1 `5 + 7 = 12`, 9 alone. L2 net 9 x 12 with diagonal, `12² + 9² = 144 + 81`. L3 `= 225`. L4 `15` green, chime at line end. L5 grey net 14 x 7, `14² + 7² = 245`, "longer".
- **recap**: L1 lid opening again. L2 tiles: two short sides together, long side alone. L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Quickest Crossing?"** (last word red). The off-scale box, labels 8, 4, 2, ant and flag. No path, no net, no line through the box, no choice row.
