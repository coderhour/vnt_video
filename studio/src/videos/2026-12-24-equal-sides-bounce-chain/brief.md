# Build brief: 2026-12-24-equal-sides-bounce-chain

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-042` (Level 4). **Answer x = 62** (index 2). **Variant answer 64.**
Script written for this question; nearest video by topic: `2026-11-29-zigzag-bend-bisectors` (parallel-line figure, Z outlines, arcs; its numbers and story are different).
Prompt (verbatim, math marks removed): "Lines m and n are parallel. Points A, C, E are on m and points B, D are on n. Also AB = AC, BC = BD, and CD = CE. What is the value of x?"
Choices, in this order: 44, 56, 62, 68, 118. The other givens are on the figure.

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
- Line m at y 240, line n at y 700 (variant: y 260 and 680), x 80 to 1330, arrowheads, italic labels m / n at the right end.
- Main: A (140, 240), B (526, 700), C (675, 240), D (1061, 700), E (1257, 240). Labels: 44 at A (between m's right side and AB), x at E (between m's LEFT side and ED).
  Tick marks: AB and AC one tick, BC and BD two, CD and CE three (AC, CE lie on m; BD lies on n). Really drawn: 50 at A, x = 67 (nearest choice 68, not the
  answer); "equal" sides are drawn within 17% of each other, the ticks say they are equal.
- Variant: A (140, 260), B (678, 680), C (830, 260), D (1183, 680), E (1303, 260). Label 28 at A, x at E, same ticks. Really drawn 38 at A, x = 74.

## Scenes
- intro: main figure from frame 0; the three triangles light up one after another, "x?" glows at E.
- question: L2 lines, then A, C, E, then B, D. L3 the tick pairs pulse in turn. L4 the 44, then x. L5 chips pulse one by one.
- asked: L1 shade ABC, BCD, CDE in turn. L2 the ticks, then CDE with x.
- sol1-start: L1 ABC only, others dim. L2 equal arcs at C and B, no values. L3 `180 - 44 = 136`. L4 `136 / 2 = 68` at both.
- sol1-finish: L1 Z outline m / BC / n, 68 jumps to angle CBD. L2 BC, BD ticks. L3 `180 - 68 = 112`, `112 / 2 = 56` at D. L4 Z outline n / CD / m, 56 jumps to angle DCE.
  L5 `180 - 56 = 124`, `x = 124 / 2`. L6 62, chip 62 green.
- sol2: one general isosceles triangle, "tip" and two "base" labels. L2 `tip + base + base = 180`. L3 `half tip + base = 90`. L4 `base = 90 - half tip`, arrow "base = next tip".
  L5 `90 - 22 = 68`. L6 `90 - 34 = 56`, `90 - 28 = 62`. L7 pill "Same step again and again".
- traps: L1 card 44, tip at A red, base angle at E green. L2 card 68 at ACB. L3 card 56 at BDC, CDE still dim. L4-L5 card 118 = 180 - 62, arc on the RIGHT of E in red.
- variant / try2: variant figure, 28 at A (L1), x at E (L2).
- variant-answer: L1 `90 - 14 = 76`. L2 `90 - 38 = 52`. L3 `x = 90 - 26`. L4 64.
- recap: L1 ticks, base arcs, Z arrow. L2 triangles numbered 1, 2, 3. L3 the chain runs on, with a dashed mark "60" (each angle is twice as close to 60 as the one before).
  L4 sign-off "See you next time!".

## Not on screen before
- 68 as an angle before sol1-start L4; 56 before sol1-finish L3; 62 (as x) before sol1-finish L6; 64 before variant-answer L4; the 60 before recap L3.

## Traps
44 copies the angle at A (our story, no bank note); 56 stops at angle BDC; 68 stops at angle ACB; 118 = 180 - 62.

## Thumb
Chip "AMC 8 Practice". Hook "Where Does It End?" (last word red). Main figure, three triangles in three light tints with ticks, 44 at A and a big x at E. No 68, no 56. Never the answer.
