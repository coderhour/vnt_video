# Build brief: 2026-12-24-three-lines-two-bends

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-038` (Level 4). **Answer x = 80** (index 3). **Variant answer 83.**
Script written for this question; nearest video by topic: `2026-11-29-zigzag-bend-bisectors` (parallel-line figure, Z outlines, arcs; its numbers and story are different).
Prompt (verbatim, math marks removed): "Lines k, m and n are parallel, with A on k, B on m, and C on n. Also angle PBQ = 100°. What is the value of x?"
Choices, in this order: 55, 70, 75, 80, 100. The other givens are on the figure.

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
- Lines k, m, n at y 150, 440, 730, x 100 to 900, arrowheads, italic labels k / m / n at the right end.
- Main: A (180, 150), B (260, 440), C (200, 730), P (384, 293), Q (483, 627). Labels: 30 at A (between k's right side and AP), 75 at P (opening left), 100 at B (between BP and BQ, opening right,
  line m runs through it), 25 at C (between n's right side and CQ), x at Q (opening left). The 100 is on the figure (the bank gives it in the prompt).
  Really drawn: 35, 85, 90, 20, x = 60 (nearest choice 55, not the answer).
- Variant: A (180, 150), B (260, 440), C (200, 730), P (439, 300), Q (448, 598). Labels 20, 62, 90, 35, x. Really drawn 30, 68, 78, 28, x = 68. Write "90" as a number, no square corner mark.

## Scenes
- intro: main figure from frame 0; a dot runs A-P-B-Q-C, "x?" glows at Q.
- question: L2 lines k, m, n, then A to P. L3 P to B to Q to C. L4 labels 30, 75, 25. L5 100 at B, then x. L6 chips pulse one by one.
- asked: L1 QB and QC glow. L2 line m glows where it runs through corner B (no values).
- sol1-start: L2 dashed helper line through P (y 293), two pieces left of P. L3 Z outline k / AP / helper, upper piece 30 green.
  L4 `75 - 30 = 45`, lower piece violet. L5 Z outline helper / BP / m, 45 above m at B.
- sol1-finish: L1 the 100 splits, upper 45. L2 `100 - 45 = 55` below m. L3 dashed helper line through Q (y 627), Z, upper piece 55. L4 Z, lower piece 25.
  L5 `x = 55 + 25`. L6 80, chip 80 green.
- sol2: fresh figure. L1 two columns "opens left" / "opens right". L2 P, Q go left; A, B, C go right. L3 matching pieces link in pairs (30-30, 45-45, 55-55, 25-25).
  L4 `30 + 100 + 25 = 155`. L5 `75 + x = 155`, `x = 80`. L6 pill "Many bends, one angle missing".
- traps: L1-L2 card 55, upper piece of x lit, lower piece "+25" missing. L3-L4 cards 75 and 100, two pieces shown at each corner.
  L5-L6 card 70 = 45 + 25, the 45 above m in red, the 55 below m in green.
- variant / try2: variant figure; L1 20 and 62, L2 90, 35 and x.
- variant-answer: L1 `62 - 20 = 42`. L2 `90 - 42 = 48`. L3 `48 + 35`. L4 83. L5 `62 + 83 = 20 + 90 + 35`.
- recap: L1 one bend with a helper line and two Z's. L2 the pieces light up down the path. L3 sign-off "Keep zigging and zagging!".

## Not on screen before
- Helper lines before sol1-start L2 (P) and sol1-finish L3 (Q); 45 before sol1-start L4; 55 as an angle before sol1-finish L2; 80 before sol1-finish L6; 83 before variant-answer L4.

## Traps
55 stops at the angle between BQ and m; 70 = 45 + 25, the wrong piece of B (our story, no bank note); 75 copies P; 100 copies B.

## Thumb
Chip "AMC 8 Practice". Hook "Last Corner = ?" (last part red). Main figure, path thick, labels 30, 75, 100, 25 and a big x at Q. No helper lines. Never the answer.
