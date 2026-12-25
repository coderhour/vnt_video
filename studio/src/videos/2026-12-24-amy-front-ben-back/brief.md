# 2026-12-24-amy-front-ben-back (amc_practice_amc8_counting_template:c1-206)
**Answer:** 192, choice B (index 1). **Variant** (Amy in spots 1 to 4, Ben in 5 or 6): 168.

**Prompt (verbatim):** Six kids stand in a row. Amy must be in one of the first three spots, Ben must be in one of the last three spots, and they must not stand next to each other. How many orders are possible?
**Choices:** A 144, B 192, C 216, D 240, E 360

**Parent:** 2026-11-17-kids-row-ann-ben-cal (NEAR: only the spot row and tokens; nothing is glued here, and there is no Ann or Cal).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Parent spot row and kid tokens (`2026-11-17-kids-row-ann-ben-cal`): grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 360 + 204i for 6 spots, numbered 1 to 6 below. Spot 1 (left) = first. Amy green #0cc281, Ben violet #7b61ff.
- Other kids are slate tokens W, X, Y, Z (never A to E alone: those are answer letters). Equation rows KaTeX, 56 px or more, one idea per row.
- Bad = red #ef4343 ring and cross. Correct = green #21c45d.

## Not on screen before
- 192 or a lit B: sol1-rest:3 (the unlit choice row is fine). The 3-4 clash or a pair grid: sol1-pairs:1 (grid), :4 (clash). 168: variant-answer:4.

## Scenes (scene:line, lines from 0)
- intro:0 row of six, Amy near the left, Ben near the right, a "?" between. Amy in 1 and Ben in 5, not touching.
- question:0 name line, prompt card up; :1 mark "Six kids"; :2 mark "first three spots" (1 to 3 tinted green), "last three spots" (4 to 6 tinted violet);
  :3 mark "must not stand next to each other", "How many"; :4 choices light in order.
- asked:0 spot numbers 1 to 6 light, green then violet; :1 W X Y Z wait below. try1:0 pause card.
- sol1-pairs:0 Amy and Ben step forward; :1 a 3 x 3 grid, rows Amy 1, 2, 3, columns Ben 4, 5, 6, row 3 x 3 = 9; :2 cells pulse; :3 spots 3 and 4 with the border
  between them; :4 Amy in 3, Ben in 4, red ring, cell (3, 4) red; :5 9 - 1 = 8, eight green cells.
- sol1-rest:0 one good pair stands, four empty spots; :1 24; :2 8 x 24 = ?; :3 reveal "192 orders", badge B.
- sol2:0 a list with three rows; :1 Amy 1: Ben 4, 5, 6, "3"; :2 Amy 2: Ben 4, 5, 6, "3"; :3 Amy 3: 4 crossed out, Ben 5, 6, "2"; :4 3 + 3 + 2 = 8, 8 x 24 = 192, tick;
  :5 tip card.
- traps:0 A card; :1 3 x 2 = 6, 6 x 24 = 144; :2 the list again, only row 3 loses a spot; :3 C card, 9 x 24 = 216, cell (3, 4) red; :4 D card; :5 five neighbor links 1-2,
  2-3, 3-4, 4-5, 5-6, 5 x 2 = 10, 10 x 24 = 240; :6 E card, Amy anywhere left of Ben; :7 the two swap, all orders 6 x 5 x 4 x 3 x 2 x 1 = 720, 720 / 2 = 360;
  :8 Amy in 1 and Ben in 2, cross on Ben.
- variant:0 spots 1 to 4 green; :1 spots 5, 6 violet, rule chip. No grid. try2:0 pause card.
- variant-answer:0 a 4 x 2 grid, 8; :1 cell (4, 5) red, 7 left; :2 24; :3 7 x 24 = ?; :4 reveal "168 orders".
- recap:0 the grid with one red cell; :1 the others fill in; :2 SignOff "Find your spot!".

## Traps
- A 144: Ben always gets two spots, 3 x 2 x 24.
- C 216: bad pair left in, 9 x 24 (bank note).
- D 240: every order with Amy and Ben touching, 10 x 24.
- E 360: only "Amy before Ben", half of 720.

**Thumb:** chip "AMC 8 Practice", hook "Front, back... oops!" ("oops" red), six empty spots, three green and three violet, Amy at the left end, Ben at the right end. No numbers, no clash.
