# Review: 2026-12-24-twelve-tiles-area-300
Maths, table, traps, chips, cues and chapters agree with the question and narration. "every small tile: 5 by 5" is not a leak: it first shows in sol1-cases L3, after sol1-setup L2 says and shows side 5, and the grids are to scale.
1. MUST, variant: the tile icon (90 px) beside the 620 px outline works as a ruler: with tile side 3 the outline measures 65 around, next to the answer 66. Fix: tile 110 px (reads 53).
2. MUST, question: same slip, tile side 5 measures 108 around, nearest choice E 130. Fix: tile 110 px (reads 89, nearest D); assert every pre-pause figure in verify.py.
3. NICE, variant-answer L3: the two merged 3 by 3 blocks have no label, unlike "3 bigger tiles" in solution 1. Fix: "2 bigger tiles" under them.
4. NICE, try2: the card leaves "in cm?" alone on its last line. Fix: card 1270 px wide.
5. NICE, brief.md: the grid cell sizes are muddled. Fix: say which scene uses 54 and which 40.

## Fixed
1. Variant tile icon is 110 px (reads 53, not 65); asserted in verify.py.
2. Question tile icon ends at 110 px (reads 89); verify.py asserts intro, question, asked, try1 and thumb.
3. "2 bigger tiles" added under the merged 3 by 6 grid.
4. try2 card is 1270 px wide: three full lines.
5. brief.md says which cell size each scene uses.
