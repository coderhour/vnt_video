# 2026-12-24-coin-inside-square-ten (amc_practice_amc8_geometry_template:c1-771)
**Answer:** 60 + π, choice B (index 1). **Variant** (radius 2, side 12): 112 + 4π.
**Prompt (verbatim):** A coin with radius \(1\) rolls around the inside of a square with side \(10\), always touching the sides. What is the area of the shaded region the coin passes over?
**Choices:** A 60, B 60 + π, C 64, D 64 + π, E 60 + 4π.
**Parent (TWIN):** 2026-11-18-disc-rolls-in-square (radius 1 in a 6 square, 28 + π). Reuse its square, centre path, track shape, corner zoom.
Sibling 2026-12-24-coin-hugs-the-wall has the same 10 square but asks for the part NOT covered (40 − π): its geometry section fits here.
Lines below are scene:line, counted from 0. `captions` in narration.json carries every formula.

## Geometry (square units, origin bottom-left, y up; 54 px per unit = 540 px square)
- Centre path: square (1,1) to (9,9). Middle never touched: (2,2) to (8,8), side 6.
- Track = square with corners rounded by quarter circles of radius 1 centred (1,1), (9,1), (9,9), (1,9), minus the middle.
- Corner gap: corner square (0,0)-(1,1) minus its quarter circle centred (1,1). True SVG arcs. Show corners in a ×5 zoom inset.
- **Before the pause OFF-scale:** coin radius 1.5 units, labelled "1"; square labelled "10"; shaded track drawn for that coin
  (4 rounded corners of radius 1.5, middle square (3,3)-(7,7), no label on the middle). From sol1-middle:0 true scale (radius 1).
  Variant card and try2: coin radius 2.6 of 12 units, labelled "2"; true scale from variant-answer:0. (Asserted in verify.py.)

## Not on screen early
- Before sol1-middle: no centre path, no 2-from-wall marker, no 6, 36 or 64 (choice chips excepted).
- 60 + π as a result only from sol1-total:2 (:1 shows 64 − 4 + π). Variant 112 + 4π only from variant-answer:7 (:6 shows 128 − 16 + 4π).

## Scenes
- intro:0 coin rolls one lap, shading the track behind it.
- question:0 name line; :1 radius 1 and side 10 light up; :2 the touched wall glows; :3 shaded track, then five choices.
- asked:0 goal chip "area of the track = ?". try1:0 pause.
- sol1-middle:0 centre dot, 1 from the wall; :1 1 + 1 = 2; :2 ghosts on all sides, middle outlined; :3 10 − 2 − 2 = 6, 6 × 6 = 36;
  :4 100 − 36 = 64, the square frame (still with square corners) shaded.
- sol1-corners:0 coin snug in the bottom-left corner (zoom); :1 centre 1 over, 1 up; :2 corner square, quarter circle shaded;
  :3 π × 1 × 1 = π, quarter π/4; :4 gap 1 − π/4, ghosts in all four corners, 4 − π.
- sol1-total:0 64 − (4 − π), "gives back π" in green; :1 64 − 4 + π; :2 reveal, B turns green.
- sol2:0 track alone; :1 four strips, e.g. (1,0)-(9,1), 4 × 8 = 32; :2 ring (1,1)-(9,9) minus (2,2)-(8,8); :3 64 − 36 = 28;
  :4 four quarter circles slide into one circle, π; :5 32 + 28 = 60, then 60 + π; :6 pieces side by side.
- traps:0 C, frame with square corners; :1 A, four empty corner squares; :2 D; :3 E, full circles at the corners (red);
  :4 the frame of 64 around the track, D and E struck; :5 coin snug in a corner, gap shaded.
- variant:0 square 12, coin radius 2; :1 goal chip. try2:0 pause.
- variant-answer (45 px per unit):0 2 × 2 = 4; :1 12 − 4 − 4 = 4, 4 × 4 = 16; :2 144 − 16 = 128; :3 zoomed corner square 2 by 2;
  :4 4π, quarter = π; :5 4 − π, 16 − 4π; :6 128 − 16 + 4π; :7 reveal.
- recap:0 big square minus small square, corners pulse; :1 sign-off "Lap complete!".

## Traps
- A 60 = 64 − 4, quarter circles never given back. - C 64, corners ignored. - D 64 + π, corner squares never taken off.
- E 60 + 4π, a full circle per corner. D and E are both over 64, the frame that holds the track.

## Thumb
Chip "AMC 8 Practice", hook "How Much Floor?" (last word red). Figure: square with the off-scale coin against one wall and a motion
arrow, labels 1 and 10. No track, no middle square, no corner gaps, no number besides the labels.
