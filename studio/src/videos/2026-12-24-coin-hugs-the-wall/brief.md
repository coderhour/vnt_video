# 2026-12-24-coin-hugs-the-wall (amc_practice_amc8_geometry_template:c1-822)
**Answer:** 40 − π, choice C (index 2). **Variant** (radius 2, side 15): 65 − 4π.
**Prompt (verbatim):** A coin with radius \(1\) moves around inside a square with side \(10\). It must always touch at least one side of the square. What is the area of the part of the square that the coin can never cover?
**Choices:** A 40 − 4π, B 40 − 2π, C 40 − π, D 68 − 4π, E 68 − π. No bank figure.
**Parent:** 2026-11-18-disc-rolls-in-square (TWIN). Parent: radius 1 in a 6 square, asks for the COVERED area (28 + π).
Here: side 10, asks for the UNCOVERED area, "coin" not "disc". Reuse its square, coin, centre path, corner zoom and gap shapes.
Lines below are scene:line, counted from 0.

## Geometry (square units, origin bottom-left, y up; 54 px per unit → 540 px square)
- Centre path: square (1,1) to (9,9), side 8. Middle never touched: (2,2) to (8,8), side 6, area 36.
- Corner gap: corner square (0,0) to (1,1) minus the quarter circle centred (1,1), radius 1. Same at the other three corners. True SVG arcs.
- A corner square is only 54 px: show it in a zoom inset (×5 or more).
- **Before the pause the coin is OFF-scale**: radius 1.5 units (81 px, centre 1.5 from its wall), labelled "1"; square labelled "10".
  From sol1-middle:0 the coin has its true radius of 1 unit (54 px). Variant card and try2: 36 px per unit, coin radius 3 units (108 px)
  labelled "2", side labelled "15"; true size (72 px) from variant-answer:0. (`IDLE_R`, `IDLE_RV` in verify.py.)

## Not on screen early
- Before sol1-middle: no painted track, no centre path, no middle square, no corner gaps. The coin may slide along the walls.
- 40 − π only from sol1-add:2 (sol1-add:1 shows 36 + 4 − π, without a result). 8 by 8 only from sol2:1.
- Variant: 65 − 4π only from variant-answer:6; :5 shows 49 + 16 − 4π.

## Scenes
- intro:0 coin slides along the walls and turns two corners, no paint.
- question:0 name line; :1 radius 1 and side 10 light up; :2 the touched wall glows; :3 goal, then the five choices.
- asked:0 "part it can't reach = ?" goal chip; :1 the coin tints the spot under it, tint fades. try1:0 pause.
- sol1-middle:0 centre dot, 1 from the wall; :1 1 + 1 = 2 from the wall; :2 same on all sides, middle square outlined;
  :3 10 − 2 − 2 = 6, 6 × 6 = 36; :4 the coin rolls round and paints its track, corners pulse.
- sol1-corners:0 coin snug in the bottom-left corner (zoom); :1 centre 1 over, 1 up; :2 corner square, quarter circle shaded;
  :3 π × 1 × 1 = π, a quarter = π/4; :4 gap 1 − π/4, four gaps 4 − π.
- sol1-add:0 middle and four gaps pulse, "5 patches"; :1 36 + 4 − π; :2 reveal 40 − π, C.
- sol2:0 the whole track; :1 four strips, e.g. (1,0) to (9,1), 8 × 1 each, 4 × 8 = 32; :2 ring (1,1)-(9,9) minus (2,2)-(8,8);
  :3 64 − 36 = 28; :4 four quarter circles join to one circle, π; :5 32 + 28 = 60, covered = 60 + π;
  :6 100 − 60 − π = 40 − π ✓; :7 pieces side by side.
- traps:0 A; :1 zoom: a whole circle over the 1 by 1 corner square, π > 1; :2 B; :3 E, middle drawn (1,1)-(9,9);
  :4 that square is the centre path, the true middle (2,2)-(8,8) appears; :5 D; :6 habit, coin snug in a corner.
- variant:0 square 15, coin radius 2; :1 goal. try2:0 pause.
- variant-answer:0 2 × 2 = 4 from each wall; :1 15 − 4 − 4 = 7, 7 × 7 = 49; :2 2 by 2 corner square with its quarter circle;
  :3 π × 2 × 2 = 4π, a quarter = π; :4 4 − π, four gaps 16 − 4π; :5 49 + 16 − 4π; :6 reveal 65 − 4π.
- recap:0 centre one radius from the wall; :1 middle + four corner gaps; :2 sign-off "Mind the corners!".

## Traps
- A 40 − 4π: 36 + 4(1 − π), a whole circle per corner. - B 40 − 2π: 36 + 4(1 − π/2), half a circle per corner.
- E 68 − π: middle taken as 8 by 8, 64 + 4 − π. - D 68 − 4π: 8 by 8 and whole circles, 64 + 4 − 4π.

## Thumb
Chip "AMC 8 Practice", hook "Out of Reach" (last word red), figure: square with the off-scale coin against one wall, labels 1 and 10. No track, no middle square, no gaps.
