# Builder brief: 2026-12-25-trees-inside-three-fences

Question `amc_practice_amc10_geometry_template:c1-960` (AMC 10, level 4, no bank figure).
Prompt: How many points with integer coordinates lie strictly inside the triangle bounded by the lines \(y=2x\), \(x=3y\), and \(x+y=36\)?
Choices (A) 234 (B) 235 (C) 252 (D) 253 (E) 270. Answer **D, 253**. Variant: y = 3x, x = 2y, x + y = 12 → **25**.
Core trick: the triangle is given by three LINES. Count the friendly triangle x, y ≥ 1, x + y ≤ 35 (595 dots), slice off two shrinking piles (198 and 144). Then corners + Pick's theorem.
`verify.py` asserts every number below. 58 lines, `caption_digits: true`, with `captions` overrides. Line numbers are 0-based (L0 = first line of the scene).
Hook pattern: **real-world setup** (as assigned): a park with a tree on every grid dot. Sign-off: `SignOff text="Keep that pencil moving!"` on recap L2.
Related, not a duplicate: `2026-12-24-tilted-triangle-dots` (AMC 8) also counts dots in a triangle, but gives the corners and counts row by row. Here the corners must be
found from the lines, and Solution 1 (slicing two piles off a staircase) is new. Pick's theorem is stated, not proved; Solution 1 is what backs it up.

## Packaging
Title: "3 Fences, a Tree on Every Dot: How Many? | AMC 10 Geometry" (58). Thumb hook: **"Plant them all?"**
Pairs considered: (1) chosen; (2) "3 Lines, 1 Triangle. How Many Dots? | AMC 10 Geometry" / "Count the forest" (runner-up); (3) "252 or 253? Count the Trees | AMC 10 Geometry" /
"Off by one?"; (4) "Can You Count the Dots in This Park? | AMC 10 Geometry" / "Three fences"; (5) "The Plus-One Trap: Dots in a Triangle | AMC 10" / "Forgot something?".
(1) beat (2): fences and trees are a picture anyone gets at once, and the thumb adds an action instead of repeating "count".
**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook "Plant them all?" at 96 px, "all?" in `#ef4343`. Figure, big, right side: the park alone (three thick purple fences, light green fill, green
dots inside). No axes, no big triangle, no slices, no corner labels, no numbers, no choice row.

## Global rules
- Never show 253 as a result before sol1-answer L2 (chime at the END of that line); the choice row on the question card is the only exception. Never show 25 before variant-sol L4.
- No running counter may pass through 234, 235, 252, 253 or 270 before its line: totals jump into place. 270 first appears as an area in sol2-area L3, 252 in sol2-pick L1.
- Don't show the corners' coordinates before sol2-corners, nor 595, 198, 144 before their lines.
- Test dots with whole numbers only (`y < 2*x && x < 3*y && x + y < 36`), never with pixels. Dots exactly on a fence are not trees.
- Colours: park dots / fill `#0cc281`, fences `#7b61ff`, neutral dots `#c9ced6`, left slice `#3c9cf6`, bottom slice `#f59e0b`, trap / wrong `#ef4343`.
- y grows UP in every figure, equal x and y scale. Stage above y ≈ 860, math ≥ 48 px, rows end before x ≈ 1880.
- "left slice" = on or above y = 2x (it touches the y-axis). "bottom slice" = on or below x = 3y (it touches the x-axis). In Solution 1 both slices INCLUDE the dots on their fence.

## Figures
**Park grid**: `X = 150 + 18·x`, `Y = 800 − 18·y`. Axes 0 to 36 (X 150–798, Y 152–800). Equations go in the right panel, X 900–1860.
Corners: (0,0) → (150, 800); (12,24) → (366, 368); (27,9) → (636, 638). Fence labels outside the park: `y = 2x` left of the upper part of the left fence, `x = 3y` below the bottom fence,
`x + y = 36` right of the third fence. The triangle is not isosceles (sides about 26.8, 21.2, 28.5) and has no right angle: don't draw angle marks.
Dots r 3.5, fences 3 px and drawn behind the dots (a dot next to x = 3y is only 5.7 px from it).
Big triangle: (0,0), (36,0), (0,36). Friendly dots: x ≥ 1, y ≥ 1, x + y ≤ 35.
Left slice as an area: (0,0), (0,36), (12,24). Bottom slice as an area: (0,0), (36,0), (27,9).
**Variant grid**: `X = 150 + 52·x`, `Y = 800 − 52·y`, axes 0 to 12 (X 150–774, Y 176–800). Corners (3,9) → (306, 332); (8,4) → (566, 592). Dots r 9.
If the chapter pill or logo touches a figure, shift the whole figure.

## Scenes
**intro**: L0: the park from frame 0, centred and big, fences thick, no axes or equations; L1: a small tree icon pops on a few inside dots, then all inside dots turn green; big "?".

**question**: full card up from the scene start: "How many points with integer coordinates lie strictly inside the triangle bounded by the lines y = 2x, x = 3y, and x + y = 36?" plus the choice row,
park figure beside it. L0: each equation lights with its own fence as it is said. L1: underline "integer coordinates" and "strictly inside". L2: choices light one by one.

**asked** (park grid with axes): L0: dot (5, 6) pulses, tag "(5, 6)", with dashed guides to 5 and 6. L1: dots on the three fences ring red and go hollow, "on a fence: not counted" (no number of them).

**try1**: PauseCard, question visible, `Countdown seconds={5}`.

**sol1-big** (park grid): L0: the big triangle fades in around the park. L1: the two fences from (0, 0) glow; row `x \ge 1,\ y \ge 1`. L2: third fence glows; row `x + y < 36 \Rightarrow x + y \le 35`; the friendly dots appear.
L3: columns light left to right with tags `34, 33, …, 1`; the last one is column 34. L4: row `1 + 2 + \cdots + 34 = \dfrac{34 \times 35}{2} = 595`, "friendly dots".

**sol1-left**: L0: dots with y ≥ 2x turn blue, including the ones on the fence. L1: column 1 lights with ends "2" and "34", row `34 - 2 + 1 = 33`; then column 2, "4" and "33", row `33 - 4 + 1 = 30`.
L2: columns 1 and 2 side by side: bottom arrow "+2", top arrow "−1", so "−3 dots". L3: row `33 + 30 + 27 + \cdots + 3`, tag "11 columns"; column 12 would need y from 24 to 23: "none".
L4: row `3 \times (1 + 2 + \cdots + 11) = 3 \times 66 = 198`.

**sol1-right**: same layout in orange. L0: dots with x ≥ 3y. L1: row y = 1 lights with ends "3" and "34", `34 - 3 + 1 = 32`; row y = 2, "6" and "33", `33 - 6 + 1 = 28`.
L2: left end "+3", right end "−1", so "−4 dots". L3: `32 + 28 + 24 + \cdots + 4`, tag "8 rows"; row 9 would need x from 27 to 26: "none". L4: `4 \times (1 + 2 + \cdots + 8) = 4 \times 36 = 144`.

**sol1-answer**: L0: blue slice tagged `y > x`, orange slice tagged `x > y`, a light dashed line y = x between them. L1: the slices slide off left and down; row `595 - 198 - 144 = \,?`.
L2: remaining park dots turn green, "?" becomes 253, Answer badge "D) 253", chime at the end.

**sol2-corners** (park grid, dots faint): L0: the three corners pulse with "?". L1: corner of y = 2x and x + y = 36: rows `x + 2x = 36`, `3x = 36`, `x = 12,\ y = 24`; tag (12, 24).
L2: rows `3y + y = 36`, `4y = 36`, `y = 9,\ x = 27`; tag (27, 9). L3: tag (0, 0), checks on all three.

**sol2-area** (areas now, dots hidden): L0: big triangle filled, legs "36" and "36", `\dfrac{36 \times 36}{2} = 648`. L1: left slice blue, base 36 on the y-axis, dashed height 12 from (0, 24) to (12, 24),
`\dfrac{36 \times 12}{2} = 216`. L2: bottom slice orange, base 36 on the x-axis, dashed height 9 from (27, 0) to (27, 9), `\dfrac{36 \times 9}{2} = 162`. L3: `648 - 216 - 162 = 270`, park filled green, "area 270".

**sol2-edge** (one marker hops from fence dot to fence dot, all the way round, never between dots): L0: (0,0) → (12,24), little "1 across, 2 up" stair, tag 12. L1: (12,24) → (27,9), "1 across, 1 down", tag 15.
L2: (27,9) → (0,0), "3 left, 1 down", tag 9. L3: `12 + 15 + 9 = 36`, "edge dots" (each corner is counted once, as the end of one fence).

**sol2-pick**: L0: `\text{inside} = \text{area} - \dfrac{\text{edge}}{2} + 1`, tag "corners on grid dots". L1: `270 - 18 = 252`, then `252 + 1 = 253`, green check, chime at the end (show 36 ÷ 2 = 18 first).
L2: two cards: "Corners on dots: Pick's theorem" / "Corner off the dots: slice and count".

**traps** (choice row on top, current one lit; sums in red): L0 E: `\text{area} = 270`, a unit square next to a dot. L1 C: `270 - 18 = 252`, "+ 1" missing, dashed.
L2 B: `270 - 36 + 1 = 235`, "36, not 18". L3 A: `270 - 36 = 234`, both slips marked.

**variant**: card "How many points with integer coordinates lie strictly inside the triangle bounded by y = 3x, x = 2y, and x + y = 12?" with the empty variant triangle (fences only, no dots, no corner tags).
**try2**: PauseCard, 5 s, card visible.

**variant-sol** (variant grid): L0: friendly dots, `10 + 9 + \cdots + 1 = 55`. L1: blue columns 1 (y 3–10) and 2 (y 6–9), `8 + 4 = 12`. L2: orange rows 1 (x 2–10), 2 (x 4–9), 3 (x 6–8), `9 + 6 + 3 = 18`.
L3: `55 - 12 - 18 = \,?`. L4: "?" becomes 25, Answer badge "25", chime at the end. L5: corners (0, 0), (3, 9), (8, 4) tagged; edge dots `3 + 5 + 4 = 12`; area `72 - 18 - 24 = 30`; row `30 - 6 + 1 = 25`.

**recap**: L0: the big triangle, both slices slide off, the park stays. L1: the Pick's theorem row with "corners on grid dots". L2: SignOff card from `at(scene, 2, 0.1)`.

meta.json: replace the "CHAPTERS" line with the chapter list from `tts.py`.
