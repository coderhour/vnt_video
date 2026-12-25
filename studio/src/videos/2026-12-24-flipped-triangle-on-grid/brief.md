# 2026-12-24-flipped-triangle-on-grid (amc_practice_amc8_geometry_template:c1-382)
**Answer:** 16 (choice C, index 2). **Variant:** triangles (0,0), (12,0), (6,6) and (0,6), (12,6), (6,0): 18.

**Prompt (verbatim):** Two triangles are drawn on a grid of unit squares. One has corners \((0, 0)\), \((8, 0)\), \((4, 8)\) and the other has corners \((0, 8)\), \((8, 8)\), \((4, 0)\). What is the area of the shaded region inside both triangles?
**Choices:** A \(8\)  B \(12\)  C \(16\)  D \(24\)  E \(32\)

**Relation:** NEAR to 2026-12-14-tilted-square-overlap (grid overlap, but tilted squares; its pixel grid style can be reused). Siblings: 2026-12-24-triangles-share-corner, 2026-12-24-up-down-triangles.

## Figure (px, y down): px = 160 + 80 x, py = 780 - 80 y, grid 0 to 8 both ways
- Up triangle (0,0), (8,0), (4,8), outline #333333. Down triangle (0,8), (8,8), (4,0), outline #7b61ff. Shaded: (4,0), (6,4), (4,8), (2,4).
- The grid is the data, so it is exact. Before the pause: corner labels only; no crossing dots, no crossing coordinates, no line at height 4.
- Variant: px = 160 + 60 x, py = 700 - 60 y, grid 12 by 6. Triangles (0,0), (12,0), (6,6) and (0,6), (12,6), (6,0); shaded (6,0), (9,3), (6,6), (3,3).

## Style
Badge "AMC 8-style · Level 4". Shading #0cc281 at 35%, outlines #333333, second colour #7b61ff, traps #ef4343, success #21c45d. Numbers at least 48 px.
Lines count from 0. Question card with the verbatim prompt and the A to E chips is up from question:0. No chip is ticked or crossed before the reveal.

## Not on screen before
- (2, 4): sol1-cross:4. (6, 4): :5. The line between them and its 4: sol1-area:1. 8 as an area: :3. 16 outside the chips, tick on C: sol1-area:4. The four small triangles: sol2:1.
- Variant (3, 3), (9, 3): variant-answer:1; 6 and 3: :2; 9: :3; 18: :4.

## Scenes
- intro:0 the up triangle flips over (mirror in the line at height 4) and lands on the first, overlap fills, "?". question:2 the first triangle's corners pop; :3 the second's; :4 shading pulses; :5 chips.
- asked:0 up, then down, then the shared part; :1 zoom on squares cut by a slanted side.
- sol1-cross:0 left side of the up triangle glows; :1 4 across, 8 up, stairs of 1 across, 2 up; :2 left side of the down triangle, stairs of 1 across, 2 down; :3 dot walks to height 4; :4 second dot walks `8 - 4 = 4`, both meet, label (2, 4); :5 mirror line x = 4 flashes, (6, 4).
- sol1-area:0 four corners labelled; :1 line from (2, 4) to (6, 4), 4; :2 two triangles, base 4, height 4 each; :3 `4 x 4 / 2 = 8`, `2 x 8 = ?`; :4 `16`, tick C, chime at line end.
- sol2:0 the down triangle fades; :1 halfway marks on both slanted sides, then lines (2,4)-(6,4), (2,4)-(4,0), (6,4)-(4,0); :2 four pieces, 4 and 4; :3 top and middle ones shaded, `2` of `4`; :4 `8 x 8 / 2 = 32`, `32 / 2 = 16`; :5 pill "crossings at the middles".
- traps:0 card E, whole up triangle, its two bottom corner pieces blink; :1 card A, top half only; :2 card B, width 4, height 8, `4 + 8 = 12`; :3 "length, not area"; :4 card D, the 24 touched squares outlined; :5 the partly shaded ones blink (16 of them; don't show 16).
- variant:0, :1 the two triangles with corner labels; :2 shading, "?". variant-answer:0 stairs of 1 and 1, from 0 and from 6; :1 both dots at height 3, (3, 3), then (9, 3); :2 line of 6, heights 3; :3 `6 x 3 / 2 = 9`, `9 + 9 = ?`; :4 `18`, chime.
- recap:0 crossings glow; :1 the two triangles; :2 SignOff "Happy drawing!".

## Traps
- A 8 (no bank note): only the top half. B 12 (no bank note): width + height, 4 + 8. D 24 (no bank note): every grid square the shading touches. E 32: one whole triangle.

**Thumb:** chip "AMC 8 Practice", hook "Flip and Overlap" (last word red), the grid with both triangles and the shading, no coordinates, no crossing dots. No answer.
