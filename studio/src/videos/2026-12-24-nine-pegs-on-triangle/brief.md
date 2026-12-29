# 2026-12-24-nine-pegs-on-triangle (NEAR; dots and flat-group art as in 2026-12-24-hexagon-center-dot; assigned parent 2026-12-14-nine-dot-right-triangles is only the same topic)
Question `amc_practice_amc8_counting_template:c1-543`. Answer **72** (B, index 1). Variant answer **190**.
Prompt: "The figure shows the 3 corners of a triangle and 2 more points on each side, 9 points in all. How many triangles have all three vertices among these 9 points?"
Choices: 60, 72, 78, 81, 84.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, blocked or edge marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Bank SVG scaled: big corners (500, 170), (170, 720), (830, 720) px; side dots at one third and two thirds of each side (cut the side vector in 3). Outline drawn thin, dots r 14. No lengths, so there is no scale to leak. Right panel x >= 960.
**Before the pause: no side highlighted as a line of four, no flat example.** Must not show before sol1-total L2: 72, a tick on B. Not before sol1-flat L6: 12.

## Scenes
- intro: dots drawn as pegs; a rubber band snaps round one ordinary triangle (two dots of the left side + one of the bottom), "?" beside it. question L2: corners glow, then side dots. L3: "9 dots".
- asked L1: three dots join into a triangle. L2: the same shape on other dots (its mirror image left to right), "different".
- sol1-pick L1: plan card. L2: slots 9 x 8 x 7 = 504. L3: one triangle's 6 orders, 3 x 2 x 1 = 6. L4: 504 / 6 = 84.
- sol1-flat L1: a flat trio squashes to a line. L2: left side lifted out as a straight row of 4 dots (2 corners bigger). L3: four copies of the row, a different dot greyed in each, "4 flat". L4: a line sweeps over the triangle, at most 2 crossings marked. L5: two sides pulse, their one shared corner glows. L6: 3 x 4 = 12.
- sol1-total L1: 84 - 12 (no result). L2: = 72, B ticks.
- sol2: table, rows "0 / 1 / 2 / 3 big corners". L2: 6 x 5 x 4 / 6 = 20. L3: the three pairs of side dots. L4: one corner glows, 6 x 5 / 2 = 15. L5: its two flat pairs in red, 15 - 2 = 13. L6: 3 x 13 = 39. L7: side + the 4 in-between dots of the other two sides, "4". L8: 3 pairs x 4 = 12. L9: 1, then 20 + 39 + 12 + 1 = 72.
- traps: L1 E 84 = nothing removed. L2 D 81 = 84 - 3. L3 C 78 = 84 - 6, first three / last three. L4 the two skipping groups (1, 2, 4 and 1, 3, 4) light up. L5 A 60 = 84 - 12 - 12.
- variant: same big triangle, 3 dots inside each side (quarters), 12 dots, no choices, no 190.
- variant-answer L1: 12 x 11 x 10 / 6 = 220. L2: one side, 5 dots, 5 x 4 x 3 / 6 = 10. L3: 3 x 10 = 30. L4: 220 - 30 (no result). L5: = 190.
- recap L1: all groups minus flat ones. L2: row of 4 dots with a skipping group. L3 SignOff "See you soon!" with the pegs.

## Thumb
Hook "One Rubber Band". Nine pegs, the band round one ordinary triangle; no side marked as a line of four, no 72 and no 84.

## As built (differs from the plan above)
- Pegs are the dots of the bank figure; sol1-flat L2-L3: left side lifted out as a row of 4 dots, then four copies each with a different dot greyed ("grey = left out", "4 flat groups"). L4: a horizontal line sweeps down with its two outline crossings ringed.
- sol2 is a 4-row card table (0 / 1 / 2 / 3 big corners); row 1 keeps 15 - 2 = 13 above 3 x 13 = 39; "4 choices" is a tag under the figure; final sum row 20 + 39 + 12 + 1 = 72.
- traps: D 81 = 84 - 3 x 1, C 78 = 84 - 3 x 2 (3 sides x flat groups removed per side). First-three / last-three / the two skipping groups are brackets under the bottom side. A 60 = 84 - 12 - 12.
- Recap L2: a row of 4 dots with a bracket under the skipping group; L3: the band round one triangle, "9 pegs + 1 rubber band", SignOff "See you soon!".
- Narration: sol2 L2 now starts "With no big corners," (the voice read "None:" as nothing).
