# Build brief: 2026-12-24-two-bounce-landing

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-026` (Level 4). **Answer x = 55** (index 1). **Variant answer 43.**
Script written for this question; nearest video by topic: `2026-11-29-zigzag-bend-bisectors` (parallel-line figure, Z outlines, arcs; its numbers and story are different).
Prompt (verbatim, math marks removed): "Lines m and n are parallel. The path A–B–C–D bounces between the lines. What is the value of x?"
Choices, in this order: 41, 55, 58, 67, 125. The other givens are on the figure.

## Global rules
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels) and are highlighted by value. No line says "choice B".
- Figures are drawn OFF-scale on purpose (do not use the bank SVG, it is to scale). Coordinates are px on the 1920x1080 frame, y down,
  checked in `verify.py`; scale or shift the whole figure as one group to make room for the right panel.
- Before the pause: only the figure with its given labels, x, the prompt card and the chips. No helper lines, no extra angle values.
- Prompt card + chips on screen by about 8 s. Numbers >= 48 px. Trap red #ef4343, correct green #21c45d. Upper / first angle family green
  #0cc281, second family violet #7b61ff. Z outline = 6 px bright stroke along the three sides of the Z.
- "Ln" = nth line of the scene, counted from 1. Scene ids: intro, question, asked, try1, sol1-start, sol1-finish, sol2, traps, variant, try2,
  variant-answer, recap. Sign-off card on the last recap line.

## Figures
- Line m at y 240, line n at y 700, x 100 to 1250, arrowheads, italic labels m / n at the right end.
- Main: A (180, 240), B (446, 700), C (613, 240), D (1089, 700). Labels: 72 at A (between m's right side and AB), 41 at B (inside the corner), 58 at C (inside),
  x at D (between n's LEFT side and DC). Really drawn: 60, 50, 66, x = 44 (nearest choice 41, not the answer).
- Variant: A (180, 240), B (502, 700), C (583, 240), D (905, 700). Labels 64, 50, 71, x. Really drawn 55, 45, 45, x = 55.

## Scenes
- intro: main figure from frame 0; a dot runs A-B-C-D and lands as "x?" glows at D.
- question: L2 lines m, n pulse, path redraws. L3 the 72 label. L4 41, then 58. L5 x at D. L6 chips pulse one by one.
- asked: L1 the three labels glow, then x. L2 the 72 arc glows (right of A, under m), then the x arc (left of D, above n). No Z.
- sol1-start: L2 Z outline (m's right side, AB, n's left side). L3 green arc 72 on the LEFT of B. L4 the straight line at B: three arcs, 180.
  L5 row `180 - 72 - 41 = 67`, violet arc 67 on the RIGHT of B.
- sol1-finish: L1 Z along BC, 67 on the LEFT of C. L2 three arcs under m at C, 180. L3 row `180 - 67 - 58 = ?` with "?" on the right of C.
  L4 Z along CD, the "?" slides to D as x. L5 `x = 55`, chip 55 green.
- sol2: fresh figure. L1 shade ABC and BCD. L2 72, 41 in ABC. L3 `180 - 72 - 41 = 67` at C. L4 Z along BC, 67 at B in BCD. L5 58 at C,
  `180 - 67 - 58 = 55`, x = 55. L6 pill "The triangles are already there".
- traps: L1-L2 card 41, the two slanted sides at B in red. L3 card 58, same at C. L4-L5 card 67, side BC red, then CD glows.
  L6-L7 card 125 = 180 - 55, arc on the RIGHT of D in red, x on the left in green.
- variant / try2: variant figure and question text. variant-answer: L1 `180 - 64 - 50 = 66`. L2 Z, 66 at C. L3 `180 - 66 - 71 = ?`, Z to D. L4 43.
- recap: L1 path with Z outlines. L2 straight line with three arcs, 180. L3 sign-off "Happy bouncing!".

## Not on screen before
- 55 (as x) before sol1-finish L5; 67 as an angle before sol1-start L5; 43 before variant-answer L4 (66 not before L1). The two triangles of sol2 are not shaded earlier.

## Traps
41 copies the corner at B; 58 copies the corner at C (our story, no bank note); 67 stops at the angle BC makes with the lines; 125 = 180 - 55.

## Thumb
Chip "AMC 8 Practice". Hook "Landing Angle?" (last word red). Main figure, the path as a thick bouncing line, labels 72, 41, 58 and a big x at D. No 67, no Z outline. Never the answer.
