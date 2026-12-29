# Build brief: 2026-12-24-one-third-corners

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-043` (Level 4). **Answer x = 60** (index 3). **Variant answer 45.**
Script written for this question; nearest video by topic: `2026-11-29-zigzag-bend-bisectors` (parallel-line figure, Z outlines, arcs; its numbers and story are different).
Prompt (verbatim, math marks removed): "Lines m and n are parallel. A and C are on m, and B and D are on n. angle CAP is one third of angle CAB, and angle DBP is one third of angle DBA. What is the value of x?"
Choices, in this order: 27, 33, 54, 60, 66. The other givens are on the figure.

## Global rules
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels) and are highlighted by value. No line says "choice B".
- Figures before the pause (and in the variant question) are drawn OFF-scale on purpose, with the note "Figure not drawn to scale"; solution scenes use the TO-SCALE figures (TMAIN, TVAR) (do not use the bank SVG, it is to scale). Coordinates are px on the 1920x1080 frame, y down,
  checked in `verify.py`; scale or shift the whole figure as one group to make room for the right panel.
- Before the pause: only the figure with its given labels, x, the prompt card and the chips. No helper lines, no extra angle values.
- Prompt card + chips on screen by about 8 s. Numbers >= 48 px. Trap red #ef4343, correct green #21c45d. Upper / first angle family green
  #0cc281, second family violet #7b61ff. Z outline = 6 px bright stroke along the three sides of the Z.
- "Ln" = nth line of the scene, counted from 1. Scene ids: intro, question, asked, try1, sol1-start, sol1-finish, sol2, traps, variant, try2,
  variant-answer, recap. Sign-off card on the last recap line.

## Figures
- Line m at y 240, line n at y 700, x 100 to 1250, arrowheads, italic labels m / n at the right end; C (1120, 240) on m, D (1120, 700) on n.
- Main: A (300, 240), B (423, 700), P (862, 467). Line AB is extended about 90 px past both ends. Label 81 ABOVE m, between m's LEFT side and line AB; x at P,
  opening left, between PA and PB. Really drawn: CAB 75, CAP 22, DBP 28, x = 50 (nearest choice 54, not the answer).
- Variant: A (300, 240), B (381, 700), P (767, 468). Label 76 in the same place, x at P. Really drawn CAB 80, CAP 26, DBP 31, x = 57.

## Scenes
- intro: main figure from frame 0 (no labels but x), segments AP and BP draw in and meet at P.
- question: L2 lines, points A, C, then B, D. L3 arc CAP inside CAB (green), arc DBP inside DBA (violet), tags "1/3 of CAB", "1/3 of DBA".
  L4 the 81 label above m, then x. L5 chips pulse one by one.
- asked: L1 both big corners with their small part next to the parallel line. L2 x at P, segments AP and BP glow.
- sol1-start: L2 the crossing at A, 81 jumps to the opposite angle CAB. L3 `81 / 3 = 27` at CAP. L4 arc DBA. L5 `180 - 81 = 99`. L6 `99 / 3 = 33` at DBP.
- sol1-finish: L1 dashed helper line through P (y 467). L2 Z outlines, upper piece 27 green, lower piece 33 violet. L3 `x = 27 + 33`. L4 60, chip 60 green.
- sol2: fresh figure. L1 the 81 label is crossed out. L2 `CAB + DBA = 180`. L3 `1/3 CAB + 1/3 DBA = 1/3 of 180` with the result left open. L4 the helper line, the two pieces = x.
  L5 `180 / 3 = 60`. L6 pill "Same fraction, known total".
- traps: L1 card 27, L2 card 33 (each lights one piece of x). L3 card 54 = 81 - 27, angle PAB. L4 card 66 = 99 - 33, angle PBA.
  L5 triangle ABP with 54 and 66 red, x green. L6 `54 + 66 + 60 = 180`.
- variant / try2: variant figure, tags "1/4 of CAB", "1/4 of DBA" (L2), label 76 (L3).
- variant-answer: L1 `CAB + DBA = 180`. L2 `x = 180 / 4`. L3 45. L4 `180 - 76 = 104`. L5 `76 / 4 = 19`, `104 / 4 = 26`, `19 + 26 = 45`.
- recap: L1 two same-side angles, 180. L2 the same fraction of both, the same fraction of 180. L3 sign-off "Stay curious!".

## Not on screen before
- 27, 33, 99 or CAB = 81 before their lines in sol1-start; `180 / 3` before sol2 L5; 60 (as x) before sol1-finish L4; 45 before variant-answer L3.
- Never hint before sol2 that the 81 is not needed.

## Traps
(the bank has no choice notes, so every story is worded "what you would get if") 27 = angle CAP only; 33 = angle DBP only; 54 = 81 - 27; 66 = 99 - 33.

## Thumb
Chip "AMC 8 Practice". Hook "How Wide at P?" (last part red). Main figure with the two small angles at A and B in color and a big x at P. No helper line, no 180. Never the answer.

## As built (Composition.tsx)
- Figure at view s 0.8 (x -52, y +30) on the left; right panel x 1040; question card x 1020 w 845. AB line appears at question L3, not in the intro.
- Question/asked: the two tags "∠CAP = 1/3 of ∠CAB" / "∠DBP = 1/3 of ∠DBA" sit under the figure (y 668 / 745), not on the figure.
- The x arc and label stay on in every solution scene: a wider amber arc around the two pieces, the label in a gap of the dashed helper line.
- sol2 has no choice chips (rows would collide); the 60 chip turns green in sol1-finish. Traps: four stacked red cards (27, 33, 54, 66) on the right, then triangle ABP rows and the `54 + 66 + 60 = 180` check.
- Variant rows use "1/4 of" (slash), variant-answer shows the 45 badge at (1750, 540).
