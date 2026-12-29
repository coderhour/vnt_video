# 2026-12-24-nine-diagonals-crossing (NEAR; hexagon art as in 2026-11-18-hexagon-diagonal-regions, that one counts regions)
Question `amc_practice_amc8_counting_template:c1-545`. Answer **15** (C, index 2). Variant answer **126**.
Prompt: "A convex hexagon has all 9 of its diagonals drawn, and no three diagonals meet at one point. How many points inside the hexagon are crossing points of two diagonals?"
Choices: 9, 12, 15, 18, 20.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, edge or blocked marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Irregular convex hexagon, y up: A(850,330), B(640,700), C(270,650), D(60,360), E(230,60), F(670,40); px = (90 + x, 810 - y). verify.py checks on exactly these points: convex, 15 separate crossings, no triple point, crossings >= 51 px apart. Don't move a corner without rerunning it. NOT a regular hexagon (its long diagonals share a point).
Letters needn't be shown (never spoken). Long diagonals: AD, BE, CF. Short: AC, BD, CE, DF, EA, FB. Right panel x >= 1060.
**Before the pause: diagonals drawn thin, NO dots on crossings, no counter.** Must not show before sol1-total L3: 15, a tick on C.

## Scenes
- intro: hexagon at frame 0, the 9 diagonals draw in one by one. question L2: "9 diagonals" tag. L3: highlight that phrase in the prompt.
- asked L1: one diagonal glows; a small dented shape crossed out for "convex". L2: a corner where diagonals meet, red cross.
- sol1-long L1: all diagonals dim. L2: AD bright; B, C one side, E, F the other, two colors. L3-4: the joins BE, BF, CE, CF draw, 4 dots appear on AD; 2 x 2 = 4.
- sol1-short L1: AC bright; B alone, D, E, F other side. L2: BD, BE, BF, 3 dots on AC; 1 x 3 = 3. L3: 3 opposite corner pairs, their 3 long diagonals in purple, then the other 6 in green.
- sol1-total L1: 3 x 4 = 12, 6 x 3 = 18, 12 + 18 = 30. L2: one crossing with its two diagonals tagged 1 and 2; 30 / 2 (no result). L3: = 15, all dots pop, C ticks.
- sol2 L1: one crossing, its 4 end corners glow. L2: 4 corners picked, quadrilateral shaded. L3: its 2 diagonals cross, one dot. L4: "4 corners = 1 crossing", second group shown. L5: 4 kept = 2 left out. L6: 6 x 5 = 30, 30 / 2. L7: 15 groups, 15 crossings. L8: pill.
- traps: L1 A 9 = the diagonals. L2 E 20 = groups of three corners. L3 B 12 = long only, 3 x 4. L4 D 18 = short only, 6 x 3. L5: (12 + 18) / 2 bracket.
- variant: irregular convex 9-gon with thin diagonals (corners in verify.py `Q`, scale 6, no triple point), no crossing dots.
- variant-answer L1: 9 x 8 x 7 x 6. L2: 4 x 3 x 2 x 1 = 24 as denominator. L3: 72 / 24 = 3. L4: 3 x 7 x 6 (no result). L5: = 126.
- recap L1: quadrilateral with one dot. L2: "count the groups". L3 SignOff "Happy crossing!" with a five-corner star.

## Thumb
Hook "Lost in the Web?". The hexagon with all diagonals; no crossing dots, no shaded quadrilateral, no 15.

## As built (Composition.tsx)
Hexagon drawn 38 px lower than the brief (px = (90 + x, 848 - y)) so no corner or ring touches the chapter pill. `try1`: hexagon right of the chips. `asked` / `try1` / `try2` use a question band (full-width card + chips) with the figure under it and the annotations / countdown beside it.
sol1-total shows chips A–E only at "fifteen" (C gets the tick). Corner letters are not drawn. Thumb "Lost in the Web?" = hexagon + all 9 diagonals, nothing else.
