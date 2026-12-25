# 2026-12-24-clear-view-from-corner (NEAR; same topic: 2026-12-15-lonely-dots, not reused)
Question `amc_practice_amc8_mock_test_template:c2-583`. Answer **23** (C, index 2). Variant answer **35**.
Prompt: "How many points \((x,y)\) with \(x\) and \(y\) each in \(\{1, 2, 3, 4, 5, 6\}\) have the property that the segment from \((0,0)\) to \((x,y)\) passes through no other point with whole-number coordinates?"
Choices: 18, 21, 23, 25, 36.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, edge or blocked marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Plane, y up, unit 110 px, origin px (180, 770): (x, y) -> (180 + 110x, 770 - 110y). Axes 0..6 with ticks, an eye icon at (0,0), 36 equal grey dots (1..6 by 1..6). Right panel x >= 1000.
**Before the pause all 36 dots look the same; no sight lines to them**, no blocked/clear colors, no gcd test. Must not show before sol1-total L2: 23, a tick on C.

## Scenes
- intro: eye at (0,0) and the dots from frame 0; a faint beam sweeps over the grid without stopping on a dot.
- question L2: axes ticks 1..6 light. L3: one generic segment, labelled (x, y), drawn beside the grid, not on it.
- asked L1: a side sketch off the grid: eye, near post, far post behind it (no coordinates). L2: "clear view" tag.
- sol1-rule L1: segment to (4,2) through (2,1); (4,2) amber "blocked". L2: 4 / 2 = 2, 2 / 2 = 1, arrow back to (2,1). L3: segment to (4,3), no dot on it. L4: 3/4 can't be reduced, (4,3) green. L5: card "blocked = x and y share a factor bigger than 1".
- sol1-count: columns color one per line, tally `x | clear`. x=1: y 1..6, 6. x=2: 1, 3, 5: 3. x=3: 1, 2, 4, 5: 4. x=4: 1, 3, 5: 3. x=5: all but 5: 5. x=6: 1, 5: 2.
- sol1-total L1: 6 + 3 + 4 + 3 + 5 + 2 (no result). L2: = 23, all 23 beams flash, C ticks.
- sol2, grid resets to grey. L1: 6 x 6 = 36. L2: both even (2, 4, 6 by 2, 4, 6), 3 x 3 = 9. L3: (3,3), (3,6), (6,3), (6,6): 4. L4: (6,6) double ring, 9 + 4 - 1 = 12. L5: (5,5), 13. L6: 4 and 6 -> "already even". L7: 36 - 13 = 23. L8: pill.
- traps: L1 E 36 = every dot. L2-3 D 25 = 36 - 9 - 1 - 1; (3,6), (6,3) missed. L4-5 A 18 = one even, one odd; (3,5) is clear too. L6-7 B 21 = 36 dots with swapped pairs merged, no check; (1,2) and (2,1) are different dots.
- variant: 7 x 7 grid, unit 95, all grey.
- variant-answer L1: old 23 green, new column x = 7 and row y = 7 outlined. L2: "7 is prime". L3: 6 + 6 green, (7,7) amber. L4: 23 + 6 + 6 (no result). L5: = 35.
- recap L1: card; L2 SignOff "Keep your eyes open!" over a rows-of-trees sketch.

## Thumb
Hook "Who's Hiding?". Eye at the corner of the grey dot grid, one beam going between dots; no colors for clear/blocked, no 23.
