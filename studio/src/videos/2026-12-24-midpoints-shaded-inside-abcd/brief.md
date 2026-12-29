# 2026-12-24-midpoints-shaded-inside-abcd (amc_practice_amc8_geometry_template:c1-390)
**Answer:** 10, choice A (index 0). **Variant** (8 by 8 grid): 17.
**Prompt (verbatim):** Quadrilateral \(ABCD\) is drawn on a grid of unit squares. The shaded quadrilateral joins the midpoints of the sides of \(ABCD\). What is the area of the shaded quadrilateral?
**Choices:** A 10, B 12, C 15, D 20, E 40.
**Parent:** none (NEAR). New scenes. Lines below are scene:line, counted from 0. Formulas are in `captions`.

## Geometry (grid units, origin bottom-left, y up; 100 px per unit = 600 px box)
- A (0,0), B (6,2), C (5,6), D (1,4). Midpoints: of AB (3,1), of BC (5½,4), of CD (3,5), of DA (½,2).
- Colours: big outline dark, shaded part green #0cc281 tint, midpoint dots green, white corners violet #7b61ff tint when named.
- To scale on purpose: it is a true unit grid, the grid IS the data (as in the bank figure). No lengths or coordinates written before the pause.
- Variant: 8 by 8 grid (75 px per unit), corners (4,0), (8,4), (2,8), (0,2), each on a different side of the grid. Midpoints (6,2), (5,6), (1,5), (2,1).

## Not on screen early
- Before sol1-box: no box pieces, no areas (choice chips excepted), no diagonals.
- 10 as a result only from sol1-half:7 (:6 shows "½ × 20 = ?"). "Half" of the big shape only from sol1-half:5.
- Variant: 17 only from variant-answer:4; :3 shows 64 − 30 = 34 and "½ × 34 = ?".

## Scenes
- intro:0 grid and ABCD outline from frame 0; the four midpoint dots pop, then the shaded shape.
- question:0 name line; :1 ABCD outline and letters; :2 dots, joins drawn one after another; :3 goal and choices.
- asked:0 equal tick marks on both halves of one side; :1 a few cut grid squares pulse. try1:0 pause.
- sol1-box:0 ABCD outline lit, shaded part dimmed; :1 the 6 by 6 box, 6 × 6 = 36;
  :2 triangle (0,0),(6,0),(6,2) = 6; :3 (6,2),(6,6),(5,6) = 2; :4 (5,6),(1,6),(1,4) = 4; :5 (0,0),(0,4),(1,4) = 2;
  :6 rectangle (0,4) to (1,6) = 2; :7 6 + 2 + 4 + 2 + 2 = 16, 36 − 16 = 20.
- sol1-half:0 diagonal AC; :1 white corner at B: (3,1), B, (5½,4) inside triangle ABC; :2 four copies of the corner fill triangle ABC, "¼";
  :3 corner at D: (3,5), D, (½,2), "¼ of the other triangle", then "B + D corners = ¼ of ABCD"; :4 diagonal BD, corners at A and C, "¼";
  :5 the four corners together = ½, shaded = the other ½; :6 ½ × 20 = ?; :7 reveal, A turns green.
- sol2:0 midpoints (3,1) and (3,5) glow; :1 upright segment, length 4; :2 two triangles, other midpoints at ½ and 5½ across;
  :3 base 4, sideways heights joined into one bar of 5; :4 ½ × 4 × 5 = 10 with a check.
- traps:0 D, whole ABCD filled; :1 C, only two opposite corners (B and D) cut off, 20 − 5; :2 E, 2 × 20 = 40 beside the box "36";
  :3 B, ½ × 4 × 6 with the full grid width in red, true width 5 in green.
- variant:0 the 8 by 8 figure; :1 midpoints and shading, goal chip. try2:0 pause.
- variant-answer:0 64, four outside triangles; :1 bottom left ½·4·2 = 4, bottom right ½·4·4 = 8; :2 top right ½·6·4 = 12, top left ½·2·6 = 6,
  sum 30; :3 64 − 30 = 34; :4 reveal 17.
- recap:0 two different four-sided shapes with their midpoint shapes, "= ½"; :1 "big area, then half"; :2 sign-off "Happy sketching!".

## Traps
- B 12: ½ × 4 × 6, the grid's width instead of the shape's 5. - C 15: 20 − 5, only two OPPOSITE corners cut off (two neighbours would not give 15).
- D 20: the whole of ABCD (bank note). - E 40: doubled; more than the 36 grid squares.

## Thumb
Chip "AMC 8 Practice", hook "Shaded: How Much?" (last word red). Figure: the grid, ABCD outline, midpoint dots, shaded part. No box
pieces, no diagonal, no upright cut, no numbers.

## As built
New Composition.tsx (no parent). Left panel = equations/chips, right = true unit grid (G6 600 px; pause cards use a 3-column layout: ring, question card, small figure; choices row under the card).
Sol 2: a violet/green bar shows the two sideways heights joined (5½ − ½ = 5). Variant shows no choices (not multiple choice). Recap draws a convex and a dented four-sided shape, both "shaded = ½".
