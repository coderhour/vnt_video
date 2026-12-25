# 2026-12-24-ten-by-six-triangle (TWIN of 2026-12-14-triangle-grid-dots)
Question `amc_practice_amc8_mixed_template:c1-562`. Answer **22** (C, index 2). Variant answer **37**.
Prompt: "How many points with whole-number coordinates lie strictly inside the triangle with corners \((0,0)\), \((10,0)\) and \((0,6)\)?"
Choices: 18, 20, 22, 27, 30.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, edge or blocked marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Plane, y up, unit 88 px, origin px (150, 740): (x, y) -> (150 + 88x, 740 - 88y). Triangle (0,0), (10,0), (0,6), corner labels outside. Right panel x >= 1120.
Exact coordinate figure. **Before the pause: axes, ticks, labels; NO dots.** The slanted side is y = 6 - 3x/5 and hits exactly ONE dot between its ends: (5, 3) (parent's hit none).
Must not show before sol1-total L2: 22, a tick on C; nor (5,3) as special before sol1-count L4.

## Scenes
- intro: triangle from frame 0, "10" under the base and "6" beside the height. question L2: corners pulse.
- asked L1: one neutral dot (3, 4), which is inside. L2: dot (4, 0) with a red cross.
- sol1-slant (new, replaces the parent's dot sandwich) L1: dots fade in, column guides x = 1..9. L2: slant glows, "6 down over 10", 3/5 per column. L3: arrow between base and slant.
- sol1-count, tally `column | dots`. L1 x=1: slant 5 2/5, 5 dots. L2 x=2: 4 4/5, 4; x=3: 4 1/5, 4. L3 x=4: 3 3/5, 3. L4 x=5: slant exactly 3, (5,3) amber, 2. L5 x=6: 2 2/5, 2. L6 x=7: 1 4/5, 1; x=8: 1 1/5, 1. L7 x=9: 3/5, 0.
- sol1-total L1: 5 + 4 + 4 + 3 + 2 + 2 + 1 + 1 (no result). L2: = 22, C ticks.
- sol2: parent's sol2 scene. L1: copy spins 180 degrees about (5, 3). L2: 10 x 6 rectangle. L3: 9 x 5 = 45. L4: 10 and 6, shared factor 2. L5: two hops "5 across, 3 down", dot (5,3) amber. L6: 45 - 1 = 44. L7: halves swap, 22-dot halves in two colors (no number). L8: 44 / 2 = 22. L9: pill.
- traps: L1-2 E 30 = 10 x 6 / 2, area not dots. L3 D 27 = 22 + 5, column 1 twice. L4-5 B 20 = (45 - 5) / 2, five hits imagined; only (5,3) is real. L6 A 18 = (45 - 9) / 2, nine hits imagined.
- variant: triangle (0,0), (8,0), (0,12), unit 58, no dots; don't mark the slant's dots.
- variant-answer L1: 7 x 11 = 77. L2: 4 hops of 2 across, 3 down. L3: (2,9), (4,6), (6,3) amber. L4: 77 - 3 = 74, 74 / 2 (no result). L5: = 37.
- recap: parent's cards; L3 SignOff "Keep on counting!".

## Thumb
Hook "Trapped by a Slant?". Triangle with 10 and 6 labelled, "?" inside; no dots, no rectangle, no spun copy, no 22.
