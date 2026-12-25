# 2026-12-24-square-eight-dots (TWIN of 2026-11-18-hexagon-midpoint-triangles: hexagon -> square, 12 dots -> 8)
Question `amc_practice_amc8_counting_template:c1-541`. Answer **52** (choice C, index 2). Variant answer **204**.
Prompt: "The figure shows the 4 corners of a square and the midpoints of its 4 sides. How many triangles have all three vertices among these 8 points?"
Choices: A 44, B 48, C 52, D 54, E 56.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px. Shown == said. Stage above y = 860.
Corners green #0cc281, midpoints violet #7b61ff (colors only from sol2 on), flat groups and traps red #ef4343, right answer #21c45d. Reveals: chime at line end.
question: prompt card + chips A to E up by ~8 s. try1 / try2: PauseCard, countdown 5, question and figure still visible.
The parent's flat-line, orders and table art is reused; every number, dot and side count changes as below.

## Figure
Square with corners (180, 160), (740, 160), (740, 720), (180, 720), y down; midpoints (460, 160), (740, 440), (460, 720), (180, 440). Outline drawn, dots r = 14.
A true square (no lengths given, nothing to measure). Right panel x >= 900. NEVER a dot at the center.
**Not before the pause:** a red side, "4 flat". Exception: asked L1 may show one real triangle only. Not before sol1-total L2: 52, a tick on C.

## Scenes
- intro: figure at frame 0, three dots ring, "?". question L2: corners pulse. L3: midpoints pulse, "8 dots". L5: chips light as spoken.
- asked L1: triangle (180,160), (740,440), (460,720). Parent's red "not a triangle" trio is dropped here. L2: two equal triangles in two mini squares, "different".
- sol1-pick L1: two-row plan. L2: picks 8, 7, 6. L3: 8 x 7 x 6 = 336. L4: the 6 orders, 3 x 2 x 1 = 6. L5: 336 / 6 = 56 "groups".
- sol1-flat L1: a trio flattens. L2: top side red with its 3 dots. L3: all four sides, "4 flat". L4: whole edge glows. L5: two sample lines with 2 crossings each,
  then a line along a side. L6: the four red sides.
- sol1-total L1: 56 - 4 (no result). L2: = 52, C ticks: main motion beat.
- sol2, table with rows "3 corners", "3 midpoints", "2 corners + 1 midpoint", "1 corner + 2 midpoints". L1: legend. L2: 4, then 4. L3: 4 x 3 / 2 = 6 pairs.
  L4: 6 x 4 = 24, one side flashes red, "4 flat". L5: 24 - 4 = 20. L6: 4 x 6 = 24. L7: "0 flat". L8: 4 + 4 + 20 + 24 = 52. L9: pill.
- traps: L1 E 56. L2 D 54 = 56 - 2, only two sides red. L3-4 B 48 = 56 - 8, two red marks at each corner; then one side with two marks, "twice".
  L5-6 A 44 = 56 - 12, 3 x 4 dots tinted; then one side bracketed "1 flat group".
- variant: the same square outline with its midpoints gone, two dots splitting each side into three equal parts (x = 367, 553; y = 347, 533), 12 dots. No red sides.
- variant-answer L1: show 12 x 11 x 10 over 6, = 220 (1320 is not spoken: keep it off screen). L2: one side, 4 dots. L3: its 4 trios one by one, then 4 x 4 = 16.
  L4: 220 - 16 (no result). L5: = 204.
- recap L1: "all groups - flat groups". L2 SignOff "See you soon!".

## Traps
E 56: flat groups forgotten (bank). D 54: only two sides (bank). B 48: each side removed from both corners. A 44: twelve dots subtracted instead of four groups.

## Thumb
Chip "AMC 8 Practice". Hook "Connect Which Three?". The square with its 8 dots, one ordinary filled triangle, NO red side (the parent's thumb gives the key idea away), no number.
