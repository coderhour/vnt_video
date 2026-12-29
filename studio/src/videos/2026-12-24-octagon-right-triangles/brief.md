# 2026-12-24-octagon-right-triangles (TWIN of **2026-12-14-twelve-gon-right-triangles**; the row's assigned parent 2026-11-29-nine-corner-isosceles is only the same topic)
Question `amc_practice_amc8_counting_template:c1-558`. Answer **24** (C, index 2). Variant answer **40**.
Prompt: "How many right triangles have all three vertices among the 8 vertices of a regular octagon?"
Choices: 8, 16, 24, 32, 48 (this order). Adapt the twelve-gon scenes with n = 8; Solution 1 here picks the DIAMETER first (the parent picked the square corner first).

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, blocked or edge marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Regular octagon with flat top (stop sign): radius 300 px, center (500, 475), corners at 22.5, 67.5, ..., 337.5 degrees, dots r 14. Truly regular. Diameters violet, right-angle mark green. Right panel x >= 960.
**Before the pause: no diameter, no center dot, no right triangle drawn.** Must not show before sol1-count L5: 24 (outside its choice chip), a tick on C.

## Scenes
- intro: red-tinted stop-sign octagon without lettering, three corners pulse, "?". question L2: outline and 8 dots.
- asked L1: a loose right-angle icon in the right panel, "90 degrees" (not on the octagon). L2: the circle draws through all 8 corners.
- sol1-angle L1: an ordinary triangle on the circle, one corner highlighted. L2: the arc opposite it lights up. L3: the center angle of that arc and the corner angle, "corner = half". L4: 180 / 2 = 90, the arc grows to half the circle. L5: far side = diameter through the center. L6: the third corner steps corner to corner on one side of the diameter, the right-angle mark stays.
- sol1-count L1: 4 diameters one by one, "4". L2: one diameter, its 2 ends amber, 8 - 2 = 6, the 6 others green. L3: a triangle, one right-angle mark, one violet side. L4: 4 x 6 (no result). L5: = 24, C ticks.
- sol2 (parent `sol2`, n = 8) L1: two diameters, rectangle through their ends. L2: diagonals equal and halved. L3: 4 x 3 / 2 = 6. L4: the 4 triangles in one rectangle, one at a time. L5: a right triangle, its fourth corner appears. L6: 6 x 4 = 24. L7: pill.
- traps: L1 D 32 = 4 x 8. L2 the two ends in red. L3-4 E 48 = 8 x 6, one triangle stamped twice. L5 B 16 = 24 - 8. L6 one diameter + its two midway corners, 4 x 2 = 8. L7 A 8 = only those.
- variant: regular ten-sided polygon, 10 dots, no diameters, no choices, no 40.
- variant-answer L1: 5 diameters. L2: 10 - 2 = 8. L3: 5 x 8 (no result). L4: = 40.
- recap L1: triangle on a diameter with its mark. L2: diameters, then the leftover corners. L3 SignOff "Ride safe!" with the stop sign.

## Thumb
Hook "One Square Corner". Octagon with 8 dots and a loose right-angle icon; no diameter, no triangle, no 24.

## Built (as shipped)
- Thumb hook is "One Square Angle" (not "Corner": the title says "Corners"); octagon with 8 dots + a loose square-corner icon at the lower right.
- Octagon and decagon centre (500, 475), radius 300 (clear of the chapter pill), right panel x = 1060; question card + chips at y 140 / 450 in question, asked, try1. sol1-angle demo triangle is 2-5-0 (not right), it turns into 2-5-1 (right) and then steps 3, 4 on the diameter 5-1.
- sol1-count uses diameter 0-4 and triangle 0-2-4; sol2 uses diameters 0-4 and 1-5 (a non-square rectangle), the six pairs as mini rectangles, triangle 0-3-4 with its fourth corner 7.
- traps: D card 32 = 4 x 8; E card 48 = 8 x 6 with two small copies of triangle 0-1-4; B card 16 ? then 4 x 2 = 8 and 24 - 8 = 16 (the 24 - 8 row shows when "eight" is said); A card "only those = 8".
- variant: decagon with corner 0 at the top; recap ends on a red stop sign with 4 diameters, then the SignOff "Ride safe!".
