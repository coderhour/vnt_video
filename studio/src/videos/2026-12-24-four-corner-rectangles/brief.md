# 2026-12-24-four-corner-rectangles (amc_practice_amc8_geometry_template:c1-265)
**Answer:** 36 (choice B, index 1). **Variant:** 5 by 3 rectangle inside a 13 by 10 rectangle: 56.

**Prompt (verbatim):** A \(4\) by \(4\) square sits inside a \(10\) by \(10\) square with its sides parallel. Its sides are extended to the edges, cutting the space between the squares into \(8\) rectangles, as shown. The position of the small square is not given. What is the total area of the \(4\) corner rectangles?
**Choices:** A \(16\)  B \(36\)  C \(42\)  D \(48\)  E \(84\)

**Relation:** NEAR, no parent (2026-11-18-octagon-from-square is another problem). All figures new.

## Figure (px, y down, OFF-scale before the pause)
- Big square (160,110)-(760,710), 600 px for 10. Small square (290,360)-(470,540), 180 px for 4 (true 240). Dashed lines at x 290, 470 and y 360, 540.
  Measuring the corners gives 49 with the big side as ruler and 87 with the small side: nearest 48 and 84, not the answer (verify.py).
- Labels 10 (below) and 4 (above the small square), nothing else. The place of the small square is not given: it may drift a little in intro and question, its dashed lines moving with it.
- From sol1-edges:0 to scale: 60 px per unit, small square (250,350)-(490,590): widths 1.5 and 4.5, heights 2 (bottom) and 4 (top). Never label these four numbers.
- Variant: big 780 x 600 px (13 by 10), small 260 x 210 px (true 300 x 180), labels 13, 10, 5, 3. In variant-answer to scale (60 px per unit): small 300 x 180, joined piece 480 x 420.

## Style
Badge "AMC 8-style · Level 4". Shading #0cc281 at 35%, outlines #333333, second colour #7b61ff, traps #ef4343, success #21c45d. Numbers at least 48 px.
Lines count from 0. Question card with the verbatim prompt and the A to E chips is up from question:0. No chip is ticked or crossed before the reveal.

## Not on screen before
- 6: sol1-edges:2. The 6 by 6 square: sol1-join:3. 36 outside the chips, tick on B: sol1-join:4. The plus sign: sol2:0.
- Variant 8: variant-answer:0; 7: :1; 8 by 7: :2; 56: :3. Try2 card: no sums, no joined pieces.

## Scenes
- intro:0 the four corners glow, "?" on each. question:1 labels 10 and 4; :2 dashed lines grow out, eight rectangles; :3 the small square drifts, the corners glow; :4 chips.
- asked:0 corners glow, side rectangles dim; :1 "?" on one corner's width and height.
- sol1-edges:0 bottom edge in three colours; :1 middle part 4; :2 `10 - 4 = 6`; :3 the small square steps to widths 1 and 5, then 2 and 4, sum stays 6; :4 left edge, sum 6.
- sol1-join:0 the right corners slide left; :1 the top corners slide down; :2 touching sides flash; :3 square with 6 and 6, `6 x 6 = ?`; :4 `36`, tick B, chime at line end.
- sol2:0 plus sign in #7b61ff; :1 `10 x 4 = 40`; :2 `4 x 10 = 40`; :3 the small square glows twice, 16; :4 `40 + 40 - 16 = 64`; :5 `100 - 64 = 36`; :6 pill "scattered part? subtract the rest".
- traps:0 card A, small square; :1 card E, `100 - 16 = 84`; :2 eight pieces, then four; :3 card D, side rectangles glow, 48; :4 card C, `84 / 2 = 42`; :5 corners beside side rectangles, no new numbers.
- variant:0 big rectangle, 13 and 10; :1 small one, 5 and 3, dashed lines; :2 corners glow. variant-answer:0 `13 - 5 = 8`; :1 `10 - 3 = 7`; :2 pieces join, `8 x 7 = ?`; :3 `56`, chime.
- recap:0 bottom edge, "sum = enough"; :1 pieces slide together; :2 SignOff "Happy sliding!".

## Traps
- A 16: the small square. C 42 (no bank note): half of 84. D 48 (no bank note): the four side rectangles, 4 x 6 twice. E 84: all the space outside the small square.

**Thumb:** chip "AMC 8 Practice", hook "How Big Are These?" (last word red), the off-scale figure with the four corners shaded, labels 10 and 4. No joined square. No answer.
