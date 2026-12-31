# 2026-12-24-quarter-circle-two-semicircles (amc_practice_amc8_mixed_template:c1-822)
**Answer:** 2π − 4, choice B (index 1). **Variant** (radius 8): 8π − 16.
**Prompt (verbatim):** The figure shows a quarter circle with center \(O\) and radius \(4\). Semicircles are drawn inward on the two straight sides \(OA\) and \(OB\). What is the area of the shaded region inside the quarter circle and outside both semicircles?
**Choices:** A π − 2, B 2π − 4, C 2π − 2, D 4π − 8, E 4π − 4.
**Parent:** none (NEAR). Topic cousins with petals: 2026-10-30-half-circle-petals, 2026-12-24-petals-in-square-6 (borrow their petal arcs).
Lines below are scene:line, counted from 0. Formulas are in `captions`.

## Geometry (units, O at the origin bottom-left, A (4,0) right, B (0,4) up; 150 px per unit = 600 px)
- Half circle on OA: centre M (2,0), radius 2. Half circle on OB: centre N (0,2), radius 2. They cross at O and P (2,2).
- Shaded: big arc A to B, then back along the half circles through P. It touches A and B with thin tips.
- Little square O, M, P, N (2 by 2). Quarter circles left over: centre M from P to A (right), centre N from P to B (top).
- Petal: overlap of the half circles, from O to P, inside the little square. True SVG arcs.
- The shape is fixed by the question, so it can't be drawn off-scale. The only label before the pause is "4" under OA; no 2, M, N or P.
- Colours: shaded green #0cc281 tint, half circles white with dark outline, petal violet #7b61ff tint, little square yellow outline.

## Not on screen early
- Before asked:1 no radius 2. Before sol1-white: no centres, no square. No petal colour before sol2:2 (asked:1 may flash its outline).
- 2π − 4 as a result only from sol1-total:1 (:0 shows 4π − 2π − 4 = ?). Variant 8π − 16 only from variant-answer:4 (:3 shows the sum with "?").

## Scenes
- intro:0 quarter circle, both half circles sweep in, leftover shades. question:0 name line; :1 O and radius 4; :2 OA and OB, half circles drawn;
  :3 shaded region pulses; :4 five choices.
- asked:0 OA as a diameter, 4; :1 radius 2, overlap outline flashes. try1:0 pause.
- sol1-whole:0 "whole − white"; :1 full circle ghost, 16π, quarter 4π.
- sol1-white:0 M and N, 2 from O; :1 O and P marked, dashed 2 over and 2 up; :2 square OMPN, 2 × 2 = 4; :3 diagonal OP, triangle OMP inside the half
  circle on OA, triangle ONP inside the one on OB; :4 the two quarter circles, π each; :5 4 + π + π = 4 + 2π.
- sol1-total:0 4π − 2π − 4 = ?; :1 reveal, B turns green; :2 a 1 by 1 unit square next to the shape.
- sol2:0 a half circle, 2π; :1 2π + 2π = 4π beside the quarter circle's 4π; :2 petal in violet "×2", shaded region "×0"; :3 petal = shaded;
  :4 zoom on the little square, quarter circles centred M and N; :5 2π − 4 for the petal, then for the shaded region.
- traps:0 D, "2 × (2π − 4)"; :1 E, only the square removed, both quarter circles still coloured red; :2 C, half the square, 4π − 2π − 2;
  :3 A, mirror line from O through P, one half of the shaded shape.
- variant:0 radius 8 figure (75 px per unit); :1 shaded part, goal chip. try2:0 pause.
- variant-answer:0 64π, 16π; :1 4 × 4 = 16; :2 4π + 4π = 8π; :3 16π − 8π − 16 = ?; :4 reveal.
- recap:0 petal and shaded region linked by "="; :1 the square and two quarter circles; :2 sign-off "Keep those curves coming!".

## Traps
- A π − 2: half the shape. - C 2π − 2: 4π − 2π − 2, half the little square. - D 4π − 8: overlap counted twice (bank note), double the answer.
- E 4π − 4: only the little square taken away.

## Thumb
Chip "AMC 8 Practice", hook "The Curvy Leftover" (last word red). Figure: the question's figure with "4", no letters. No square, no centres, no petal colour.

## As built (Composition.tsx)
- Scenes follow the plan above, except: sol1-whole/sol1-white/sol1-total are the three solution-1 scenes (answer chip B in sol1-total:1, a 2 + 0.28 unit-squares strip with "≈ 2.28" in :2);
  sol2 tints the half circles (M blue, N amber, overlap darkens) and the zoom is on the right (square with the two quarter discs centred M and N); traps use a choice chip with ✗ per line;
  variant figure is the same drawing with the label "8" (no 75 px scale). Pause cards shrink the figure to make room for the countdown ring; choices are 3 + 2 chips.
- Colours: sol1, traps, variant, recap: square amber (= 4), both quarter circles blue (= pi each). sol1-white:3 only: triangle OMP blue, ONP amber. sol2: M half circle blue, N half circle amber. Petal violet, shaded green.
- M, N and the 2s sit outside the figure (the "4" / "8" label leaves when the halves are marked); trap chips get a ✗ after the value.
