# Build brief: 2026-12-24-quarter-circle-two-halves

AMC 8-style, Level 4, question `amc_practice_amc8_geometry_template:c1-770`. Answer **18π − 36** (choice C, index 2). Variant answer **50π − 100**.
NEAR (new script); no parent scenes needed; nearest by wording `2026-12-21-circle-over-corner-arcs` is a different problem.
`narration.json` and `verify.py` are the contract. Lines are 1-based within a scene. Frame 1920×1080, stage above y ≈ 860.

Prompt (verbatim): "A quarter circle has center \(O\) and radius \(12\). Half circles are drawn inside it on both straight edges, as shown. What is the area of the shaded region?"
Choices: A 36 − 9π, B 9π − 18, C 18π − 36, D 36π − 72, E 18π.

## Not on screen before its line
- ✓ on C and "= 18π − 36": sol1-leaf L6. The leaf in its own color: sol1-swap L1. P and line OP: sol1-leaf L1–L2. The 6 by 6 square: sol2 L1.
- Before the pause the overlap stays plain white like the rest of the half circles. 50π − 100: variant-answer L4.

## Figure
O bottom left; 50 px per unit: O (300, 780), quarter circle radius 600 to (900, 780) and (300, 180). Lower half circle: center (600, 780), radius 300,
bulging up. Left half circle: center (300, 480), radius 300, bulging right. They cross at O and P (600, 480). Label 12 along the bottom edge.
Shaded = quarter circle minus both half circles: ONE region touching the arc, with thin ends toward the two outer corners; it meets the leaf only at P.
Shape is fixed by the 12, so nothing can be drawn off-scale; don't print a grid before the pause. Shaded gray, leaf green, slices split by OP.

## Scenes
- intro: quarter circle draws on, the half circles grow from the two edges, the rest shades gray.
- question: L2 O and 12, L3 the half circles, L4 the shaded region pulses, L5–L6 choice row. asked: L1 shaded region glows; L2 each edge 12 wide,
  radius 6. try1 / try2: PauseCard.
- sol1-areas: L1 `π · 12² = 144π`; L2 `144π ÷ 4 = 36π`; L3 `π · 6² = 36π`, half `18π`; L4 `18π + 18π = 36π`, balance with the quarter circle.
- sol1-swap: L1 leaf lights, tag "×2"; L2 leaf and gray region pulse in turn; L3 `shaded = leaf`.
- sol1-leaf: L1 P at the top of the lower half circle, 6 across, 6 up; L2 OP; L3 slice = quarter sector (center (600, 780), from O to P) minus the right triangle O–(600, 780)–P;
  L4 `36π ÷ 4 = 9π`, `6 · 6 / 2 = 18`; L5 `9π − 18`, `× 2`; L6 `18π − 36` + ✓ C, chime.
- sol2: L1 square O, (600, 780), P, (300, 480); L2 OP, lower triangle lies in the lower half circle, upper one in the left; L3 the two outside quarters
  (right of x = 600, above y = 480) `9π` each; L4 `36 + 18π`; L5 `36π − (36 + 18π) = 18π − 36`.
- traps: a card per choice. B one slice; D two leaves; E half the quarter circle, against the covered `36 + 18π`; A the square minus a quarter circle of radius 6 centered at one of its
  corners, e.g. (600, 780): the leftover sits in the square, inside the left half circle.
- variant-answer: L1 `100π`, `50π` each; L2 `50π + 50π = 100π`; L3 `2 × (25π − 50)`; L4 `50π − 100`, chime.
- recap: L1 card `total equal → missed = overlap`; L2 SignOff "Happy leaf hunting!".

## Traps
- 9π − 18 (B): one slice of the leaf. 36π − 72 (D): the leaf counted twice. 18π (E): half the quarter circle; the half circles cover over 80%.
- 36 − 9π (A): the 6 by 6 square minus a quarter circle of radius 6.

## Thumb
Hook "What's Left Over?" (chip "AMC 8 Practice"). Figure: the quarter circle with both half circles, gray region, label 12. No leaf color, no P, no square.

## As built (Composition.tsx)
Figure origin is O (260, 770) at 50 px per unit in the question (O (130, 770) at 36 px in the solutions, 26 px in `asked`); the 12 label sits under the bottom edge, the 6s are green radii in `asked`.
Question card + choices are on screen from frame 0 of `question`, `asked` (card on top, five chips, figure below), `try1`. Leaf (green) first appears at sol1-swap L1; ✓ C at sol1-leaf L6 `c`; 50π − 100 at variant-answer L4.
Trap A shows the dashed radius-6 quarter disc centred (6, 0) and the red leftover corner in the square; trap E tints the half of the quarter circle above the line y = x.
After review: fraction rows are `÷` rows, doubling is its own row `leaf = 2 × (…)`, "whole = 36π" sits above the arc, trap A also shows the 6 by 6 square. The figure is rigid, so it stays to scale (see verify.py).
