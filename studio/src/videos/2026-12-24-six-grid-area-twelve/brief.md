# 2026-12-24-six-grid-area-twelve (amc_practice_amc8_number_theory_template:c1-1000)
**Answer:** 34, choice D (index 3). **Variant** (7 by 7 grid, area 4): 92.
**Prompt (verbatim):** A \(6 \times 6\) grid is made of unit squares. How many rectangles drawn along the grid lines have an area of exactly \(12\)?
**Choices:** A 10, B 17, C 24, D 34, E 36. No bank figure.
**Parent:** none (NEAR); topic cousins: 2026-11-29-even-area-rectangles, 2026-11-29-grid-whole-diagonals (its `Slide` + ×n counter fits here).
Lines below are scene:line, counted from 0. Formulas are in `captions`.

## Geometry
- Grid 6 by 6, 100 px per unit (600 px), lines numbered 0–6 along the bottom and up the left side (numbers only from sol1-spots:2).
- Colours: 6 by 2 family green #0cc281, 4 by 3 family violet #7b61ff; tall kinds use the same colour with a dashed border.
- Slide ONE rectangle through its spots with a counter; leave faint ghosts, never pop all copies in at once.
- A true unit grid with no other lengths: nothing to draw off-scale.

## Not on screen early
- intro shows only ONE shape (4 by 3) in two spots, one after the other, no counter (two shapes would give the list away).
- Before sol1-shapes: no list of shapes, no spot counts (choice chips excepted).
- 34 as a result only from sol1-total:3 (:2 shows 5 + 12 + 5 + 12 = ?). 17 as a sum only from sol2:3.
- Variant: 92 only from variant-answer:5 (:4 shows 28 + 28 + 36 = ?).

## Scenes
- intro:0 the 4 by 3 traces itself in two spots on the grid. question:0 name line; :1 grid; :2 "area = 12"; :3 five choices.
- asked:0 the 12 squares inside one 4 by 3 light up; :1 the same shape in two spots, "2 different rectangles". try1:0 pause.
- sol1-shapes:0 w × h = 12; :1 three pairs listed; :2 3 × 4 turns into 4 × 3, faded, list closed;
  :3 a 1 by 12 bar sticks out of the grid, crossed out; :4 2 by 6 and 3 by 4 each turn;
  :5 four cards: 6 wide 2 tall, 2 wide 6 tall, 4 wide 3 tall, 3 wide 4 tall.
- sol1-spots:0 6 by 2 placed at the bottom; :1 arrows up and down only; :2 it steps bottom edge 0, 1, 2, 3, 4, counter 5 on its card;
  :3 its top edge meets the top line, height 6; :4 4 by 3 steps left edge 0, 1, 2; :5 bottom edge 0, 1, 2, 3; :6 3 × 4 = 12 on its card.
- sol1-total:0 2 by 6 steps across, 5; :1 3 by 4, 4 × 3 = 12; :2 5 + 12 + 5 + 12 = ?; :3 reveal, D turns green.
- sol2:0 diagonal drawn, grid flips; :1 a wide rectangle lands as a tall one, a tall one as a wide one; :2 "? × ? = 12, no square" (3 × 3 = 9, 4 × 4 = 16 may show);
  :3 5 + 12 = 17, × 2 = 34 with a check; :4 "square grid only".
- traps:0 B; :1 A, the two strip cards; :2 C, the two 3 by 4 cards; :3 E, 34 + 2, the 1 by 12 bars stick out both ways.
- variant:0 7 by 7 grid (85 px per unit); :1 "area = 4, squares count". try2:0 pause.
- variant-answer:0 pairs; :1 4 × 7 = 28; :2 28; :3 2 by 2, 6 × 6 = 36; :4 sum; :5 reveal.
- recap:0 "shapes, then spots"; :1 a turning rectangle beside a square; :2 sign-off "Have fun counting!".

## Traps
- A 10: only the 2 by 6 strips, 5 + 5. - B 17: one direction only, 5 + 12. - C 24: only the 3 by 4 shapes, 12 + 12.
- E 36: 34 plus a 1 by 12 lying flat and standing up, which don't fit in 6.

## Thumb
Chip "AMC 8 Practice", hook "Find Every One" (last word red). Figure: the 6 by 6 grid with one 4 by 3 rectangle shaded. No counts, no list
of shapes, no second kind of rectangle.
