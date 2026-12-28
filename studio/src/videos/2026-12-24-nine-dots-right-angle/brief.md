# Build brief: 2026-12-24-nine-dots-right-angle
Question `amc_practice_amc8_geometry_template:c1-917` (Level 5). Answer **44** (choice **D**, index 3). Variant (3×3 grid without its top right corner dot): **30**.
Prompt (verbatim on the card): "A grid has \(3\) rows of \(3\) dots, \(1\) unit apart. How many right triangles have all three corners at these dots?"
Choices: (A) 32, (B) 36, (C) 40, (D) 44, (E) 48. The parent's choices were 36/40/44/48/52: **every letter moves**.
Parent: `2026-12-14-nine-dot-right-triangles`. Reuse its scenes, grid (center (560,470), spacing 220; dots (col,row), row 0 = BOTTOM), upright legs teal `#0cc281`,
slanted legs violet `#7b61ff`, rectangles amber. Lines are 1-based. Captions show digits. Even spacing is given, so the grid is drawn true.

## Not before its line
- 44, a ✓ on chip D: sol1-slanted L11. "36 + 4 + 4": L10. No triangle and no slanted line on the grid before the pause; slants first at sol1-upright L7.
- Variant answer 30: variant-answer L7; "24 + 2 + 4": L6. The variant and try2 cards show the 8 dots and the question only.

## Scenes
- **intro** (new look): 9 star stickers on a page as the grid, a small right-angle mark beside it, "How many?". No Imogen, no notepad, no 36.
- **question, asked, try1**: as parent with THIS card; chips A 32, B 36, C 40, D 44, E 48.
- **sol1-upright**: L1–L6 as parent. L7: no Imogen's notepad; chip "upright: 36" stays and the violet diagonal (0,0)→(1,1) dashes on "one leg is slanted", then a second one, square to it, from (1,1) to (0,2) on "its partner".
- **sol1-slanted**: L1–L7 as parent (L2: the V opens upward, so its legs lean left and right as spoken). From L7 the grid shrinks and moves right (center (680,425), spacing 190), so both partner legs of the corner dot (to (−1,1) and (1,−1)) and both quarter turns fit; tally gets a `longer slants: 0` row. L9 (new): the leg (0,0)→(1,2) with its two quarter turns drawn dashed grey: to (2,−1) (below the grid) and to (−2,1)
  (left of the grid), red ✗ on both. L10 row `36 + 4 + 4`. L11 `= 44`, chip D green ✓; chime at the END of the line.
- **sol2**: as parent. L6 reworded: flash the 4 SLANTED center triangles; (0,0),(1,1),(2,0) has its fourth corner at (1,−1), dashed amber point, tag "off the grid"; row `+ 4`.
- **traps** (five lines, four cards):
  - L1 A 32: the eight outside dots turn into a 4, the center ringed red; `8 × 4 = 32`.
  - L2 B 36: the center dot greyed; its 4 upright and 4 slanted triangles dashed; `44 − 8 = 36`.
  - L3 B again: upright ghosts only, `9 × 4 = 36`.
  - L4 C 40: `36 + 4 = 40`, the center's 4 slanted ones flash red "forgotten".
  - L5 E 48: `36 + 4 + 8 = 48`, a side-middle triangle outlined twice, "side middles twice".
- **variant** (one line): the top right dot (2,2) shrinks away, badge "8 dots left"; card "Take away the top right corner dot. How many right triangles have all three corners at the other 8 dots?"
- **try2**: as parent, with that card.
- **variant-answer** (new, y up):
  - L1: a dashed ghost at (2,2); row partners (0,2), (1,2) and column partners (2,0), (2,1) ring in amber.
  - L2: on (1,2): one row partner (0,2) and two column partners (1,1), (1,0) glow; `1 × 2 = 2`; badges "2" on the four ringed dots; `4 × 2 = 8`.
  - L3: badges "4" on (0,0), (1,0), (0,1), (1,1); `4 × 4 = 16`; then `8 + 16 = 24`.
  - L4: center's slanted triangles: the top pair (0,2)-(2,2) and the right pair (2,0)-(2,2) fade red; the left pair (0,0)-(0,2) and the bottom pair (0,0)-(2,0) stay violet; "2".
  - L5: the 4 triangles of the tilted square stay violet; "4".
  - L6: row `24 + 2 + 4`. L7: `= 30`, green, same row; chime at the END of the line.
- **recap**: L1 as parent. L2 `<SignOff start={at(scene, 1, 0.1)} text="Find every square corner!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Where's the Corner?"**. Figure: 9 star stickers in the grid and one loose square-corner mark with a violet "?" beside it.
No triangle on the grid (upright ones show trap B, slanted ones the reveal), no number, no choices.
