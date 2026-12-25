# 2026-12-24-flat-coin-box-floor (amc_practice_amc8_mixed_template:c1-824)
**Answer:** 32 + π, choice C (index 2). **Variant** (coin radius 3, 10 by 8 box): 44 + 9π.
**Prompt (verbatim):** A flat coin of radius \(1\) slides around the floor of a \(6\) by \(6\) square box and never leaves the box. What is the area of the part of the floor that the coin can cover?
**Choices:** A 36 − 4π, B 36 − π, C 32 + π, D 32 + 2π, E 32 + 4π. No bank figure.
**Parent (TWIN):** 2026-11-18-disc-rolls-in-square (hugs the walls, so it leaves a hole: 28 + π). Here the coin slides ANYWHERE: there is NO hole
in the middle, so never draw one. Siblings 2026-12-24-coin-inside-square-ten and -coin-hugs-the-wall have the same corner zoom. Lines are scene:line, counted from 0. `captions` in narration.json carries every formula as it should look on screen. Shown == said: no extra numbers.

## Geometry (origin = bottom-left corner of the floor, y up; 90 px per unit = 540 px square)
- Covered part = the square with its corners rounded by quarter circles of radius 1 centred (1,1), (5,1), (5,5), (1,5).
- Corner gap = (0,0)-(1,1) minus its quarter circle centred (1,1). True SVG arcs, corner shown in a ×4 zoom inset.
- Pieces for sol2: middle (1,1)-(5,5); strips (1,0)-(5,1), (1,5)-(5,6), (0,1)-(1,5), (5,1)-(6,5); four quarter circles.
- **Before the pause OFF-scale:** coin drawn with radius 1.7 units, labelled 1, square labelled 6, chip "Not to scale". Covered part not shaded.
  True scale from sol1-reach:0. **Variant / try2:** 10 by 8 box with the coin drawn at radius 2, labelled 3 (54 px per unit);
  true scale from variant-answer:0. (Asserted in verify.py.)

## Not on screen early
- Before sol1-reach:3: no shaded covered area, no corner gaps, no corner square. Before sol1-subtract:0: no 36 (choice chips excepted).
- 32 + π as a result only at sol1-subtract:3 (:2 shows 36 − 4 + π). Variant 44 + 9π only at variant-answer:4.

## Scenes
- intro:0 box from above, coin gliding in loose curves (never outside the walls), "?" badge.
- question:0 card + choice row; :1 radius label 1; :2 labels 6 and 6; :3 goal words light up, chips in order.
- asked:0 coin visits a wall, the middle, a corner; :1 one spot glows as the coin passes over it. try1:0 pause.
- sol1-reach:0 floor greyed as "to check"; :1 coin sweeps the middle, green paint stays; :2 coin slides along a wall, paint reaches the wall;
  :3 four tips stay white and pulse.
- sol1-corners:0 coin snug in the bottom-left corner (zoom); :1 center 1 over, 1 up; :2 corner square, quarter circle shaded;
  :3 π × 1 × 1 = π, quarter π/4; :4 gap 1 − π/4, ghosts in all four corners, 4 − π.
- sol1-subtract:0 6 × 6 = 36; :1 36 − (4 − π), "gives back π" in green; :2 36 − 4 + π; :3 reveal, C green.
- sol2:0 covered part alone; :1 guide lines 1 in, 6 − 1 − 1 = 4; :2 middle 16; :3 strips 16; :4 quarters slide into one circle, π; :5 sum; :6 pill.
- traps:0–1 A; :2–3 B; :4 D; :5 E; :6 2π > 6, D and E struck out against the whole floor.
- variant:0 box 10 by 8, coin radius 3; :1 goal pill. try2:0 pause.
- variant-answer:0 corner square 3 × 3 = 9; :1 four squares 36, quarters join into one circle of radius 3, 9π; :2 36 − 9π; :3 10 × 8 = 80, then 80 − 36 + 9π; :4 reveal.
- recap:0 covered floor, four tips pulse; :1 square − quarter circle; :2 sign-off "Watch the corners!".

## Traps
- A 36 − 4π: a whole coin off at each corner (coin drawn bigger than the corner square). - B 36 − π: the four quarter circles taken off, though covered.
- D 32 + 2π: half circles. - E 32 + 4π: full circles. D and E are both above 36, the whole floor.

## Thumb
Chip "AMC 8 Practice", hook "What's Covered?". The box from above with the off-scale coin mid-floor and a wavy motion trail, labels 6 and 1.
No shading, no corner gaps, no hole in the middle (that is the parent's figure), no other numbers.
