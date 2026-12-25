# Build brief: 2026-12-24-tilted-square-two-lines

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-027` (Level 4). **Answer x = 62** (index 3). **Variant answer 67.**
Script written for this question; nearest video by topic: `2026-11-29-zigzag-bend-bisectors` (parallel-line figure, Z outlines, arcs; its numbers and story are different).
Prompt (verbatim, math marks removed): "Lines m and n are parallel. Square ABCD has A on m and C on n. What is the value of x?"
Choices, in this order: 28, 45, 52, 62, 118. The other givens are on the figure.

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
- Main (a TRUE square with corner marks): A (460, 240), B (710, 450), C (500, 700), D (250, 490). Labels: 28 at A (between m's right side and AB),
  x at C (between n's RIGHT side and CB). Really drawn 40 and x = 50 (nearest choice 52, not the answer). E, for sol2 only: (1008, 700).
- Variant (a true rhombus): A (460, 240), B (626, 478), C (440, 700), D (273, 462). Labels 43 at A, 110 inside corner B, x at C. Really drawn 55, 105, 50.

## Scenes
- intro: main figure from frame 0, the square rocks a little and settles; "x?" glows at C.
- question: L2 lines, then square, A and C pulse. L3 the 28 label and AB. L4 x and CB. L5 chips pulse one by one.
- asked: L1 both marked angles glow. L2 four corner marks glow, tag "square: every corner 90".
- sol1-start: L1 B glows. L2 dashed helper line through B, y 450, x 100 to 1250. L3 the two pieces of corner B (LEFT of B): upper green, lower violet.
  L4 Z outline m / AB / helper, upper piece 28. L5 Z outline n / CB / helper, lower piece x.
- sol1-finish: L1 `28 + x = 90`. L2 `x = 90 - 28`. L3 `x = 62`, chip 62 green.
- sol2: fresh figure, no helper line. L1 AB extends (dashed) through B to E on n. L2 Z outline m / AE / n, 28 at E. L3 90 inside the square at B and 90 on
  the other side of BC. L4 shade triangle BCE, right-angle mark at B, "other two: 90". L5 `28 + x = 90`, x = 62. L6 pill "Prefer a triangle?".
- traps: L1-L2 card 28, the broken path A-B-C in red with the turn at B. L3-L4 card 45 = 90 / 2, then the unequal pieces 28 and "?" at B.
  L5 card 52, row `28 + 52 = 80`, not 90. L6-L7 card 118 = 180 - 62, arc on the LEFT of CB in red, x on the right in green.
- variant / try2: rhombus figure with four equal tick marks, 110 at B (L1), 43 at A (L2), x at C (L3).
- variant-answer: L1 helper line through B, 43 and x. L2 `43 + x = 110`. L3 `x = 110 - 43`. L4 67.
- recap: L1 one corner floating between lines, helper line draws. L2 two colored pieces match two colored angles. L3 sign-off "See you at the next one!".

## Not on screen before
- The helper line before sol1-start L2; point E before sol2 L1; 62 before sol1-finish L3; 67 before variant-answer L4. `90 - 28` not before sol1-finish L2.

## Traps
28 copies the angle at A; 45 halves the right angle; 52 is a subtraction slip by ten (our story, no bank note); 118 = 180 - 62.

## Thumb
Chip "AMC 8 Practice". Hook "How Tilted?" (last word red). The main square, big, between two thick lines, 28 at A and a big x at C. No helper line, no point E. Never the answer.
