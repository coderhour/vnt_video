# 2026-12-24-hexagon-trapped-dots (NEAR; parent 2026-12-01-slanted-parallelogram-dots)
Question `amc_practice_amc8_geometry_template:c1-395`. Answer **133** (C, index 2). Variant answer **65**.
Prompt: "A hexagon has corners at the points \((4, 0)\), \((12, 0)\), \((16, 6)\), \((12, 12)\), \((4, 12)\) and \((0, 6)\). How many points with whole-number coordinates lie strictly inside the hexagon?"
Choices: 121, 132, 133, 144, 145.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, edge or blocked marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Plane, y up, unit 58 px, origin px (120, 800): (x, y) -> (120 + 58x, 800 - 58y); box 928 x 696. Axes 0..16 and 0..12, tick labels every 2. Corner labels outside the shape. Right panel x >= 1160.
Exact coordinate figure (true to its coordinates). **Before the pause: axes, ticks, corner labels, at most faint grid lines; NO dots.**
Must not show before sol1-total L3/L4: 133, a tick on C, area 144 as area, 24 edge dots, Pick's rule (chips excepted).

## Scenes
- intro: the figure from frame 0, "?" pulsing inside.
- question L2: corners pulse in the order spoken. L3 highlight "strictly inside".
- asked L1: one neutral grey dot at (3, 4). L2: dot (8, 0) on the bottom side with a red cross.
- sol1-setup L1: all dots fade in grey. L2: mirror lines x = 8 and y = 6 dashed; left edge (4,0)-(0,6) glows.
- sol1-rows, tally `row | dots` on the right. L1: step marks "4 left, 6 up", 2/3 per row. L2: row 1, edge at 3 1/3, dot (4,1). L3: twin (12,1), dots x = 4..12 green, tally 9.
  L4 row 2: edge 2 2/3, x = 3..13, 11. L5 row 3: edge 2, (2,3) and (14,3) amber, x = 3..13, 11. L6 row 4: edge 1 1/3, x = 2..14, 13. L7 row 5: edge 2/3, x = 1..15, 15. L8 row 6: corners amber, x = 1..15, 15.
- sol1-total L1: 9 + 11 + 11 + 13 + 15 = 59. L2: rows 7 to 11 fill as mirror copies, 2 x 59 = 118. L3: 118 + 15 (no result). L4: = 133, C ticks.
- sol2-area L1: 16 x 12 box, 192. L2: four red corner triangles (legs 4 and 6), 12 each, 192 - 48 = 144.
- sol2-edge L1: dots along top and bottom, "8 steps" each. L2: hops on (12,0)-(16,6): (14,3), (16,6). L3: side labels 8, 2, 2, 8, 2, 2; 8 + 8 + 2 + 2 + 2 + 2 = 24; all 24 edge dots amber.
- sol2-pick L1 title "Pick's rule". L2: inside = area - edge/2 + 1. L3: 144 - 12 + 1 = 133. L4: pill "big shape -> Pick's rule".
- traps, one card per line: D 144 = area, squares not dots. B 132 = 144 - 12, +1 missing. A 121 = 144 - 24 + 1, all edge dots not half. E 145 = 144 + 1, edge dots forgotten.
- variant: hexagon (3,0), (9,0), (12,4), (9,8), (3,8), (0,4), unit 74, no dots. Never 65, 72 or 16 before variant-answer.
- variant-answer L1: 12 x 8 = 96, four 6s, 96 - 24 = 72. L2: one hop per slanted side. L3: 6 + 6 + 1 + 1 + 1 + 1 = 16. L4: 72 - 8 + 1. L5: = 65.
- recap L1 formula in words; L2 two icons (box, steps); L3 SignOff "Happy dot counting!".

## Thumb
Hook "Count the Prisoners?" (no title words). Hexagon big with corner labels and "?" inside; no dots, no box, no 133.

## As built (differences from the plan above)
- Plane: unit 54, origin px (120, 790), so tick labels clear 2-line captions; variant unit 74, origin (110, 790). Faint graph-paper lines from frame 0.
- Labels of the four slanted corners sit in the cut-off triangles; those of (0, 6), (16, 6) sit inside the shape.
- Dots, rows, edge dots and step counts are computed from the corner lists in Composition.tsx, not typed in.
- sol1-rows: the edge position (3 1/3, ...) and "dots x = 4 to 12" are rows under the tally, not labels on the figure. Row 6 says "both ends: corners".
- sol1-total: the choices stand in a column right of the tally; C turns green at the end of the last line.
- Hop arcs bulge into the shape (clear of the tick labels); on the variant they vanish when the 65 inside dots appear.
- traps: B green + amber dots, A inside dots grey and edge dots ringed, E edge dots turn grey at "forgot".
- recap L3: a new hexagon is sketched on graph paper; the SignOff starts at "Happy".
- Fixed offsets from the audio (words.json is late there): sol1-rows L5 "thirteen" +14, "eleven" -9; sol2-pick L3 "thirty-three" -9; traps L2 "one hundred forty-four" -23; question L4 chips use the speech segments.
- recap L2: title and formula stay, the two cards are below them.
