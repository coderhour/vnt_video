# Review: 2026-12-24-list-feeds-itself
Re-solved blind: 488 (C), variant 258. verify.py passes; every number, place label and chip in the scenes matches; no leftovers from the start-3 sibling.

1. MUST sol2:2-5: the "+20" labels sit on the arcs. Flatten the arcs, lower the labels.
2. MUST traps:3-5: "no 492 here" is drawn over the bottom edge of the 496 tile. Move it below the tile.
3. MUST variant-answer:4: "18 + 240 = ?" keeps its question mark after 258 is spoken. Resolve it to "= 258" at the reveal.
4. NICE traps:5: "no 0 on the wheel" shows before any wheel is drawn. Say "never ends in 0".
5. NICE question:3: the "…" floats far right before the tiles reach it. Show it after 22.
6. NICE: place labels sit close under the chapter pill in several scenes, but clear of it.

## Fixed
- 1: arc height 60 → 44, labels at y 362.
- 2: label at y 318, clear of the tile.
- 3: the row turns into "18 + 240 = 258" (green) when 258 is spoken.
- 4: chip reads "never ends in 0".
- 5: "…" appears just after 22.
- 6: left as is (no overlap; same layout as the sibling video).
