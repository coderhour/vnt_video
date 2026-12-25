# 2026-12-24-cube-on-cube-no-paint (amc_practice_amc8_counting_template:c1-780)
**Answer:** 16, choice D (index 3). **Variant answer:** 47 (a 3 by 3 by 3 cube centered on a 5 by 5 by 5 cube, bottom not painted)

**Prompt (verbatim):** A \(2 \times 2 \times 2\) cube is set on the center of the top of a \(4 \times 4 \times 4\) cube, as shown. The solid sits on a table, and every outside face except the bottom is painted. Then it is taken apart into \(72\) unit cubes. How many of the unit cubes have no paint?
**Choices:** A \(4\), B \(8\), C \(12\), D \(16\), E \(24\)

**Parent:** none (NEAR; neighbour 2026-11-16-painted-pyramid-cubes is a corner staircase: only its isometric cube drawing helps).
Lines are scene:line, counted from 0.

## Figure
The bank's isometric figure (small cube centered on the big one, unit lines showing), with a table under it. It is a unit-cube drawing with no
labelled lengths, so it stays as given. Paint violet #7b61ff, clean cubes green #0cc281, buried faces grey.
Layer view: the solid opens into 6 flat grids, top to bottom: 2 by 2, 2 by 2, then four of 4 by 4.

## Not on screen before
- No layer grids, no cut-away and no green cube before sol1-small:0. 16 (except the choices row): sol1-total:1. 47: variant-answer:4.

## Scenes
- intro:0 the solid, a paint roller passes over it.
- question:1 the small cube lands on the big one, tags 2 x 2 x 2 and 4 x 4 x 4; :2 paint on top and sides, the table stays; :3 it comes apart, "72"; :4 choices.
- asked:0 touchable faces glow, the bottom greys out; :1 one unit cube, "0 painted faces?". try1 pause card (solid whole again).
- sol1-small:0 the two 2 by 2 layers lift off; :1 the outer sides of the four cubes marked, two each; :2 8 cubes violet, "0 clean".
- sol1-top:0 the 4 by 4 grid, ring of 12 violet; :1 the ring peels off, 2 by 2 left; :2 the small cube lands on it, the four turn green, 4.
- sol1-rest:0 layers 2 and 3, 4 and 4; :1 bottom layer on the table; :2 its four turn green.
- sol1-total:0 a green 2 by 2 column four layers tall, 4 x 4 = ?; :1 reveal 16, badge D.
- sol2:0 72 - painted; :1 8; :2 the rings glow; :3 16 - 4 = 12, 4 x 12 = 48; :4 8 + 48 = 56, 72 - 56 = 16, tick; :5 tip card.
- traps, red cards (B, C, A, E):0 the deep 2 by 2 by 2 block, 8; :1 the 4 above it and the 4 below it turn green; :2 bottom painted, 12;
  :3 one layer, 4; :4 the column through both cubes, 24; :5 6 x 4 = 24, the top two layers violet.
- variant:0 the new solid; :1 paint, table; :2 "How many with no paint?". try2 pause.
- variant-answer:0 5 by 5 grid, ring off, 9; :1 5 x 9 = 45; :2 the three 3 by 3 layers, one center each; :3 the top center violet, two green, 45 + 2 = ?;
  :4 reveal 47.
- recap:0 one green cube with covered faces; :1 arrows to top and bottom; :2 SignOff "Happy building!".

## Traps
- A 4: one layer only (ours, no bank note).
- B 8: only the deep 2 by 2 by 2 block (bank note).
- C 12: the bottom counted as painted (ours, no bank note).
- E 24: the middle column taken through the small cube too (ours, no bank note).

**Thumb:** chip "AMC 8 Practice", hook "Which stay clean?" (last word red); the bank's solid half painted, with a brush. No layers, no cut-away, no 16.
