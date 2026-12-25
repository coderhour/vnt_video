# 2026-12-24-tilted-triangle-dots (amc_practice_amc8_mock_test_template:c2-578)
**Answer:** 45, choice C (index 2): area 93/2, 5 edge dots. **Variant** (corners (0,0), (8,3), (2,6)): 19 (area 21, 6 edge dots).

**Prompt (verbatim):** A triangle has corners at \((0,0)\), \((12,5)\) and \((3,9)\). How many points with whole-number coordinates are strictly inside the triangle?
**Choices:** A 43, B 44, C 45, D 46, E 47

**Parent:** 2026-12-01-slanted-parallelogram-dots (TWIN: a triangle, not a parallelogram). Reuse its coordinate plane, dots, tally table, Pick's card and trap
cards. Solution 1 now goes ROW by row (rows y = 1 to 8), not by column; no half-turn shortcut. No bank figure.
Colours: inside dots #0cc281, edge dots amber #f59e0b, triangle outline #7b61ff, traps #ef4343, correct #21c45d.

## Figure
Plane y up, unit 68 px, origin (110, 760): (x, y) -> (110 + 68x, 760 - 68y). Axes 0 to 12 and 0 to 9. Corners O (110, 760), P(12,5) (926, 420),
R(3,9) (314, 148). Right panel from x = 1010. Coordinates are given in the question, so this figure is exact.
Before the pause: axes, ticks and corner labels only, NO grid dots or grid lines (one single dot at a time in asked). Dot grid fades in on sol1-setup:0.

## Not on screen before
- Row counts, tally: sol1-lower:2. 45, tick on C: sol1-upper:4 (:3 shows 30, 15 and `30 + 15 =` with an empty box).
- Pick's rule, 93/2, "5 edge dots": sol2. Variant 21: variant-answer:1; 6 edge dots :3; 19: :4 (:3 shows `21 - 3 + 1 =` empty box).

## Scenes (scene:line, lines from 0)
- intro:0 triangle big on bare axes, "?" pulsing inside.
- question:0 full prompt card and A-E choices; :1 corners pulse as said; :2 mark "whole-number coordinates", "strictly inside"; :3 chips pulse.
- asked:0 one grey dot (3, 4) with its label; :1 off to the side in the right panel, a short loose slanted segment (not a side of the triangle, no coordinates) with one amber dot on it, red cross, "on an edge: doesn't count". try1:0 pause card.
- sol1-setup:0 dot grid in; :1 dashed row lines y = 1 to 8.
- sol1-lower:0 left edge staircase "1 across, 3 up", `1 ÷ 3 = \dfrac{1}{3}`; :1 bottom edge "12 across, 5 up", `12 ÷ 5 = 2\dfrac{2}{5}`;
  :2 row 1 crossings 1/3 and 2 2/5, dots (1,1), (2,1) green, tally `1 | 2`; :3 row 2 crossings 2/3 and 4 4/5, x = 1 to 4, tally `2 | 4`;
  :4 (1, 3) turns amber; :5 row 3 ends at 7 1/5, x = 2 to 7, tally `3 | 6`; :6 row 4 crossings 1 1/3 and 9 3/5, x = 2 to 9, `4 | 8`; row 5 crossings
  1 2/3 and corner 12 (amber), x = 2 to 11, `5 | 10`.
- sol1-upper:0 right edge from (12, 5) to (3, 9), "9 back, 4 up", `9 ÷ 4 = 2\dfrac{1}{4}`; :1 row 6 crosses at 9 3/4, (2, 6) amber, x = 3 to 9, `6 | 7`;
  :2 row 7 crosses 2 1/3 and 7 1/2, x = 3 to 7, `7 | 5`; row 8 crosses 2 2/3 and 5 1/4, x = 3 to 5, `8 | 3`; :3 `2 + 4 + 6 + 8 + 10 = 30`,
  `7 + 5 + 3 = 15`, `30 + 15 =` empty box; :4 45 fills, C ticks, chime at line end.
- sol2-area:0 dashed 12 x 9 box, `12 x 9 = 108`; :1 shade (0,0)-(12,0)-(12,5), `30`; :2 shade (12,5)-(12,9)-(3,9), `18`, then (0,0)-(3,9)-(0,9),
  `\dfrac{27}{2}`; :3 rows `108 - 30 - 18 = 60`, `60 - \dfrac{27}{2} = \dfrac{93}{2}`, badge "area".
- sol2-edge:0 three hops (0,0), (1,3), (2,6), (3,9); :1 one hop along (0,0)-(12,5), one along (12,5)-(3,9); :2 five amber dots, `3 + 1 + 1 = 5`.
- sol2-pick:0-2 = parent card (`Area = I + \dfrac{B}{2} - 1`, `I = Area - \dfrac{B}{2} + 1`); :3 rows `\dfrac{93}{2} - \dfrac{5}{2} = \dfrac{88}{2}`,
  `\dfrac{88}{2} = 44`, `44 + 1 = 45`; :4 pill "big shape: Pick's rule".
- traps:0 card B `\dfrac{93}{2} - \dfrac{5}{2} = 44`, ghost "+ 1" missing; :1 card A `44 - 1 = 43`; :2 card D, only the 3 corners amber; :3 row
  `\dfrac{93}{2} - \dfrac{3}{2} + 1 = 46`, then (1, 3) and (2, 6) pop amber; :4 card E, those two dots tinted green then red, `45 + 2 = 47`.
- variant:0 new triangle on bare axes 0 to 8, 0 to 6 (unit 95 px, origin (180, 760)), corners labelled, no dots; :1 "How many inside?". try2:0 pause card.
- variant-answer:0 box `8 x 6 = 48`; :1 cut (0,0)-(8,0)-(8,3) 12, (8,3)-(8,6)-(2,6) 9, (0,0)-(2,6)-(0,6) 6, rows `12 + 9 + 6 = 27`, `48 - 27 = 21`;
  :2 hops: (0,0)-(8,3) 1, (8,3)-(6,4)-(4,5)-(2,6) 3, (2,6)-(1,3)-(0,0) 2; :3 six amber dots, `21 - 3 + 1 =` empty box; :4 19 fills, chime.
  Optional green dots: y1 x 1-2, y2 x 1-5, y3 x 2-7, y4 x 2-5, y5 x 2-3.
- recap:0-1 = parent; :2 SignOff "See you next time!".

## Traps
- A 43: minus 1 instead of plus 1. - B 44: plus 1 forgotten. - D 46: only 3 edge dots. - E 47: the two left-edge dots (1,3), (2,6) counted.

**Thumb:** chip "AMC 8 Practice", hook "Count Them All?" (last word red), the triangle on bare axes with its 3 corner labels. No grid dots, no box.
