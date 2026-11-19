# Build brief: 2026-11-18-points-25-from-origin

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-445` (difficulty 5). Answer **20, choice E**.
Variant (radius 13) answer **12**: never shown or said before `variant-answer` L5 (12 is also choice C of the main question; that's fine,
but no "12" readout appears in the variant scenes before L5).
`narration.json` (49 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on (captions show digits; the voice reads words). Add `captions` overrides if a
lone "one"/"zero" reads oddly as a digit (e.g. "zero is zero squared" -> keep "0 is 0 squared", fine).
Line numbers are 1-based within each scene. Coordinates are px on the 1920x1080 frame (y down). Keep the stage above y ~ 860.
Hook pattern: **surprise** ((7, 24) is a whole-number point exactly 25 from the origin).

Choices (letters fixed): **A 4, B 8, C 12, D 16, E 20**.
Question card text: "How many points (x, y), where x and y are both integers, are exactly 25 units from the point (0, 0)?"

## The figure (the bank has no SVG; build this one, maths plane with y up, drawn to scale)
Unit = 14 px. Origin O = (500, 470). Px = 500 + 14*x, Py = 470 - 14*y. Circle radius 25 -> 350 px (x 150..850, y 120..820).
- Faint grid lines every 5 units (light grey, thin), axes slightly darker with small tick labels only at +-25 (48 px is too big for ticks:
  show ticks unlabeled except where the narration says the number).
- Circle stroke primary `#0cc281`, 5 px.
- Lattice points as filled dots r = 11 px, colour by family (below). Never show all 20 at once before `sol1-count` L6.
- Right panel x ~ 940-1880: equation rows / the list table, KaTeX >= 48 px. Labels on the figure >= 48 px (place them outside the circle
  or in clear space; use leader lines if needed).

All 20 points, px:
| family | points (maths) -> px |
|---|---|
| axes (orange `#f59e0b`) | (25,0)->(850,470), (-25,0)->(150,470), (0,25)->(500,120), (0,-25)->(500,820) |
| 7 & 24 (violet `#7b61ff`) | (7,24)->(598,134), (-7,24)->(402,134), (7,-24)->(598,806), (-7,-24)->(402,806), (24,7)->(836,372), (-24,7)->(164,372), (24,-7)->(836,568), (-24,-7)->(164,568) |
| 15 & 20 (blue `#3b82f6`) | (15,20)->(710,190), (-15,20)->(290,190), (15,-20)->(710,750), (-15,-20)->(290,750), (20,15)->(780,260), (-20,15)->(220,260), (20,-15)->(780,680), (-20,-15)->(220,680) |

Colours, one meaning each for the whole video: axes family orange, 7-24 family violet, 15-20 family blue, answer success `#21c45d`,
traps error `#ef4343` (card border + X), text `#333333`. The quarter in sol2 = a light green 20% wedge (x > 0, y >= 0).

## Scenes (what must be on screen; "shown" = every number that must be visible on that line, so shown == said)

**intro** (chapter "The question"; 1 line; figure from frame 0)
- L1: plane + circle. Pop ONE dot at (7,24) (violet) with a label "(7, 24)" and draw the radius O->(7,24) labelled "25".
  On "No decimals!" a small pill "whole numbers!" near the label. Shown: 7, 24, 25. No other dots.

**question** (no chapter)
- L1-L2: question card on the right panel (text above). Figure stays (dot at (7,24) may fade to faint). Shown: 25, (0, 0).
- L3: choices row A 4 / B 8 / C 12 / D 16 / E 20 (Choices helper, "Choice A" letters), >= 48 px.
- L4 "Hi, I'm Vantee.": nothing new.

**asked**
- L1: Mark-sweep "integers" and "exactly 25 units" in the card; the circle glows; label "radius 25" on the radius, "(0, 0)" at O.
- L2: two small chips in words: "can be negative" and "0 is an integer". Shown: 0.

**try1** (pause, hold 5): PauseCard / Countdown seconds={5}, question card + figure still visible.

**sol1** (chapter "Solution 1: list the squares")
- L1: right triangle O -> (x, 0) -> (x, y) drawn to the point (7,24) but legs labelled only "x" (along the x-axis) and "y" (vertical leg).
- L2: hypotenuse labelled "25"; right-angle mark; row: `x^2 + y^2 = 25^2`.
- L3: row `25^2 = 625`, then `x^2 + y^2 = 625`. Shown: 25, 625.
- L4: drop the triangle; row "both <= 17 ?" Shown: 17.
- L5: row `17^2 + 17^2 = 289 + 289 = 578 < 625` (578 in red, "too small"). Shown: 17, 289, 578, 625.
- L6: row "bigger number: 18 to 25" (words, no inequality symbols; don't show 26, it isn't said). Shown: 18, 25.

**sol1-list** (table on the right, rows appear line by line; columns: big number | 625 - big^2 | square?)
- L1: table header "625 - (big)^2 = a square?". Shown: 625.
- L2: rows `625 - 18^2 = 301` X, `625 - 19^2 = 264` X. (Don't show 324/361: not said.)
- L3: row `625 - 20^2 = 225 = 15^2` check (green). Shown: 20, 225, 15.
- L4: rows 21 -> 184 X, 22 -> 141 X, 23 -> 96 X (written `625 - 21^2 = 184` etc).
- L5: rows `625 - 24^2 = 49 = 7^2` check, `625 - 25^2 = 0 = 0^2` check.
- L6: the three check rows lift out into three pair chips: "25 & 0" (orange), "24 & 7" (violet), "20 & 15" (blue). Shown: those six numbers.
  Figure: still just the circle (no new dots yet).

**sol1-count** (chapter "Solution 1: signs and swaps")
- L1: chips stay; small "+/-" and "swap" icons appear next to the violet chip.
- L2: pop (7,24), (-7,24), (7,-24), (-7,-24) violet, ONE at a time; right panel `(\pm 7, \pm 24)` -> "4". Labels near them optional,
  but if labelled use the exact coordinates. Shown: 7, 24, 4.
- L3: pop (24,7), (-24,7), (24,-7), (-24,-7) violet one at a time; row `(\pm 24, \pm 7)` -> "4", then "4 + 4 = 8". Shown: 24, 7, 4, 8.
- L4: pop the 8 blue points (one quick step each, in order (15,20),(-15,20),(15,-20),(-15,-20),(20,15),(-20,15),(20,-15),(-20,-15));
  row `2 \times 2 \times 2 = 8` under a blue "20 & 15" chip. Shown: 20, 15, 2, 8.
- L5: pop the 4 orange axis points; row `(\pm 25, 0),\ (0, \pm 25)` -> "4"; show the text "0 has no minus twin" (no "-0 = 0"). Shown: 25, 0, 4.
- L6: big total row `8 + 8 + 4 = 20` (violet, blue, orange numbers), then the success Answer badge "20  E" + chime at the END of the line.
  Place the badge in empty right-panel space, clear of all rows. All 20 dots now visible.

**sol2** (chapter "Solution 2: a quarter turn")
- L1: the whole figure (circle + 20 dots, family colours) rotates 90 degrees counterclockwise about O (one smooth turn; since every point
  lands on a point, the picture looks unchanged after the turn; that IS the visual).
- L2: highlight (7,24) during the turn and track it to (-24,7) (px (164,372)); labels "(7, 24)" -> "(-24, 7)", with arrows showing
  the two numbers swapping places and the 24 gaining a minus sign. Shown: 7, 24, -24, 7.
- L3: dashed lines on the axes split the circle into 4 quarters; light green wedge on the top-right quarter (x > 0, y >= 0).
- L4: ring (25,0) green with label "(25, 0)" and a check; ring (0,25) with a grey X and a small arrow "next quarter". Shown: 25, 0.
- L5: ring, one at a time, (24,7), (20,15), (15,20), (7,24) with labels (outside the circle, leader lines). Shown: those coordinates.
- L6: row "5 points", then `4 \times 5 = 20`, the wedge copies into the other three quarters. Shown: 5, 4, 20.
- L7: small summary card: "one quarter x 4". Shown: 4.

**traps** (chapter "Common traps") - one red-bordered card per line on the right; figure shows ONLY the dots the trap counts
(others greyed out), so the miss is visible.
- L1: card "A 4 = only the axis points"; only the 4 orange dots. Shown: 4.
- L2: card "B 8 = only (7, 24) with signs + swaps"; only violet dots. Shown: 8, 7, 24.
- L3: card "C 12 = 4 + 8 (one other pair missing)"; orange + violet dots only. Shown: 12, 4, 8.
- L4: card "D 16 = 8 + 8 (axes left out)"; violet + blue dots, orange ones shown as grey hollow rings with an X. Shown: 16, 8.
- L5: habit card: "pairs -> signs -> swaps -> zero!" (no numbers).

**variant** (chapter "Your turn: radius thirteen")
- L1: new figure: same plane, circle radius 13 (use 26 px/unit -> radius 338 px, centre (500, 470)); NO dots. Card:
  "How many points (x, y) with integer x, y are exactly 13 units from (0, 0)?" Shown: 13, (0, 0).

**try2** (pause, hold 5): Countdown seconds={5}, variant card + circle visible. No numbers beyond 13.

**variant-answer**
- L1: row `13^2 = 169`, then "both <= 9 ?". Shown: 13, 169, 9.
- L2: row `9^2 + 9^2 = 81 + 81 = 162 < 169` red "too small", then "bigger number: 10 to 13". Shown: 9, 81, 162, 10, 13.
- L3: rows `169 - 10^2 = 69` X, `169 - 11^2 = 48` X.
- L4: rows `169 - 12^2 = 25 = 5^2` check, `169 - 13^2 = 0` check.
- L5: pop the 8 points (+-5, +-12), (+-12, +-5) (violet) one step each, then the 4 axis points (+-13, 0), (0, +-13) orange; row `8 + 4 = 12`,
  success badge "12" + chime at the END of the line. Points px at 26 px/unit: Px = 500 + 26x, Py = 470 - 26y
  (e.g. (12,5) -> (812,340), (5,12) -> (630,158), (13,0) -> (838,470)). Shown: 8, 12, 5, 4.

**recap** (chapter "Recap")
- L1: row `\text{distance}^2 = x^2 + y^2` (with the radius-25 figure back, faint).
- L2: row "find every pair of squares that adds to distance^2".
- L3: two chips: "a, b different, not 0 -> 8 points" and "a and 0 -> 4 points". Shown: 8, 0, 4.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Go hunt for integer points!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"How many hit 25?"**. Figure: the plane + radius-25 circle big, ONE dot at (7,24) with the
radius line labelled 25 and a big "?" beside the circle. Never the answer: no 20, no other dots, no choice row.

## meta.json text
- title: `How Many Integer Points Are 25 Away? | AMC 8 Coordinate Geometry` (64 chars)
- description:
```
How many points with integer x and y sit exactly 25 units from (0, 0)?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on integer points on a circle, solved with the Pythagorean theorem, a list of squares and symmetry. (Level 5 of 5)
Find the pairs of squares, then count every sign and every swap.
A quarter-turn trick counts them even faster.

<chapter lines from tts.py>
```
- pinned_comment: `How many points (x, y) with integer x and y are exactly 25 units from (0, 0)? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_geometry_template:c1-445`, created `2026-11-18`.
