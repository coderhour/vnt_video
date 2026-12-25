# Brief: 2026-12-24-square-under-semicircle
Question `amc_practice_amc8_mixed_template:c1-009` (AMC 8-style, Level 5). Answer **20** (choice B, index 1). Variant (radius 15): **180**.

Prompt (verbatim): "A square sits inside a semicircle with center \(O\) and radius \(5\). One side of the square lies on the diameter, and the other two corners of the square are on the curved edge. What is the area of the square?"
Choices: A 16, B 20, C 25, D 40, E 50.

## Scenes
- intro / question / asked: half circle with the square, radius 5 marked; drawn OFF-scale (flattened) before the pause.
- try1: pause with question, choices and figure.
- triangle / pyth / area (solution 1): radius to a top corner, right triangle with legs h and 2h; h^2 + 4h^2 = 25, h^2 = 5, area = 4h^2 = 20.
- mirror / mirror-solve (solution 2): flip over the diameter; an x by 2x rectangle in a full circle, diagonal 10; 5x^2 = 100, area x^2 = 20.
- traps: every wrong choice.
- variant / try2 / variant-answer: radius 15; h^2 = 45, area 180 (check: 20 x 9).
- recap: a corner on a circle is one radius from the center.

## Traps
- C 25: radius times itself; a 5 by 5 square's corner is 5 up and 2.5 across, outside the arc.
- A 16: a 3-4-5 triangle with side 4 gives a box 6 wide and 4 tall, not a square.
- D 40: the whole mirrored rectangle, which is two squares.
- E 50: biggest square in a FULL circle (diagonal 10); here there is only half a circle.

## Parent
`2026-11-16-square-in-semicircle` (twin): same figure, but it asked for the half circle minus the square. All shaded-region material is gone.
