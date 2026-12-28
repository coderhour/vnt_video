# Build brief: 2026-12-24-nine-dots-area-one
Question `amc_practice_amc8_geometry_template:c1-394` (Level 5). Answer **32** (choice D, index 3). Variant (same 9 dots, area exactly 2): **8**.
Prompt (verbatim on the card): "A grid has \(3\) rows of \(3\) dots, \(1\) unit apart. How many triangles with all three corners on these dots have area exactly \(1\)?"
Choices: (A) 16, (B) 24, (C) 28, (D) 32, (E) 36.
Parent: `2026-12-14-tic-tac-toe-triangles` (same maths, same grid, same choices). Reuse its Composition scenes, coordinates (dots at x 420/620/820, y 200/400/600)
and family colours (1 green `#0cc281`, 2 violet `#7b61ff`, 3 amber `#f59e0b`). Lines below are 1-based. Captions show digits.
The even spacing is given by the problem, so the grid is drawn true; no other lengths are labelled before the pause.

## Not before its line
- 32, a ✓ on chip D: sol1-total L2. Family counts 16 / 8 / 8: the last line of each sol1 scene. No shelves, counts or family colours before the pause.
- Variant answer 8, "6 + 6 − 4": variant-answer L5 → L6. The variant and try2 cards show the 9 dots and the question only.

## Scenes
- **intro** (new look): the 9 dots as nail heads; on "one loop of yarn" a yarn triangle (0,0),(0,2),(1,2) draws round three nails; tag "area = 1 ?". No name tag, no tic-tac-toe lines (drop them everywhere).
- **question, asked, try1, sol1-legs, sol1-roofs, sol1-skinny, sol1-total**: as parent, the card with THIS prompt.
- **sol2-noshelf**: L1–L3 as parent. L4 (reworded): triangle (0,0),(1,2),(2,1) in the 2×2 box; corner triangles shade one by one with areas 1, 1, 1/2.
  L3: small row `3 × 2 × 1 = 6` on "six ways". L5: rows `1 + 1 + 1/2 = 5/2`, then `4 − 5/2 = 3/2` (the parent's L4 rows, now one line later).
- **sol2-level**: as parent. **sol2-upright**: as parent, but L2 says "the sixteen in family one": light the 16 legs-1-and-2 triangles green, tag "family 1: both kinds"; do NOT label them
  "the right triangles" (the 8 roofs are right triangles too: 24 in all). L5 (new): the three family chips 16, 8, 8 return with a ✓; L6 = the parent's L5.
- **traps**: as parent except B (L2).
  - A 16: only family 1.
  - B 24: only the level shelves (`12 + 12 = 24`), the upright ones dashed "forgotten". (The bank's version, only base 2 with height 1, also gives 24; not spoken.)
  - C 28: misses the 4 sideways roofs, `32 − 4 = 28`.
  - E 36: adds the 4 no-shelf triangles, `32 + 4 = 36`; L5 tags each 3/2.
- **variant** (new, one line): same 9 dots, card "Same 9 dots, 1 unit apart. How many triangles with all three corners on the dots have area exactly 2?" No choices.
- **try2**: as parent, with that card.
- **variant-answer** (new, reuse the shelf bars of sol2-level):
  - L1: no-shelf triangle (0,0),(1,2),(2,1) small, tag 3/2, red ✗.
  - L2: row `base × height = 4`, then `2 × 2 = 4`.
  - L3: shelf bar on the top row (0,0)–(2,0), the bottom row's 3 dots glow, three triangles step through with ghosts; then the bottom-row shelf with the top row's 3 dots. Row `2 × 3 = 6`.
  - L4: the board turns 90° as in sol2-upright L1, row `upright: 6`; then the 4 corner triangles with legs 2 and 2 show both bars, tag "both: 4".
  - L5: row `6 + 6 − 4`. L6: `= 8`, green; chime at the END of the line.
- **recap**: L1 as parent. L2 `<SignOff start={at(scene, 1, 0.1)} text="Go look for a shelf!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"One Loop, Nine Nails"**. Figure: 9 nail heads with a loose yarn curl beside them and a tag "area 1". No triangle on the grid (the parent's
thumb draws one of the answer's triangles), no count, no choices.

## As built (differences)
- sol2-upright L2: the 16 family-1 triangles are 16 small boards (4 × 4), one triangle each, with the level leg green and the upright leg violet from "both"; variant-answer L4 does the same with the 4 corner triangles.
- traps: chips read "family 1 / 2 / 3" (not "right", since the roofs are right triangles too); B shows a level and a dashed upright triangle.
- asked: the question card stays up. sol1-roofs and sol1-skinny keep "area 1 each" on screen while counting.
- variant-answer L1 draws the no-shelf triangle on the main board; the answer also appears as a green badge.
- sol2-level: each sum has a "shelf length / height" line above it; the short shelves have gaps at the dots. variant-answer: `2 × 2 = 4` stays on screen. asked: the tilted (area 3/2) triangle is labelled "tilted: still a triangle", not "counts".
