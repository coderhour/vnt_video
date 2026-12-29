# Brief: 2026-12-24-half-circles-two-sides (built)
Question `amc_practice_amc8_geometry_template:c1-763` (Level 4, badge "AMC 8-style · Level 4"). Answer **48 − 8π** (choice B, index 1). Variant answer **108 − 18π**.
Prompt (verbatim): "A square has side \(8\). Half circles are drawn inside it on its bottom side and its left side, as shown. What is the area of the shaded region outside both half circles?"
Choices: A \(64 - 16\pi\), B \(48 - 8\pi\), C \(80 - 16\pi\), D \(64 - 8\pi\), E \(64 - 4\pi\).
Similar video `2026-12-24-quarter-circle-two-semicircles` (NEAR, not built yet): half circles in a quarter circle. No scene is reused as it is.
Lines are 1-based per scene. Text at least 48 px, KaTeX at least 56 px, everything above y 860. Figure on the left, rows on the right (x 1000-1880).
## Colours
Shaded region gray, green #0cc281 when found. Bottom half circle blue #3c83f6 outline, left one amber #f59f0a, leaf violet #7b61ff, traps red #ef4343.

## Figure H (80 px per unit)
Square x 180-820, y 140-780; its bottom left corner (180, 780). Bottom half circle: centre (500, 780), radius 320, going up. Left half circle: centre (180, 460), radius 320, going right.
The arcs meet at the corner (180, 780) and at the square's centre (500, 460). Labels 8 under the bottom side and right of the right side. White half discs on a gray square, as in the bank.
The shape is fixed by the question, so it can't be drawn off-scale; the answer has pi in it and no length in the figure gives it. Before the pause no grid, no centre dot, no leaf colour.

## Never before it is spoken
Leaf tint before sol1-halves L3; the centre before sol1-leaf L1; four small squares before sol2 L1; 48 − 8π (except as choice B) and a tick on B before sol1-answer L4. Variant: grid before variant-answer L1, 108 − 18π before L5.

## Scenes (as built; pixel positions below are 20 px higher than written)
- **intro** L1 the two half circles grow from the bottom left corner, the rest shades gray. **question** L2 "8", L3 each half circle traced, L4 gray region pulses, L5 choices pulse (the question text and choices are up from the scene start).
- **asked** L1 "8 × 8 = 64", "shaded = square − white". L2 each diameter glows, "radius 4". **try1** pause card, countdown 5.
- **sol1-halves** L1 "π × 4 × 4 = 16π". L2 "8π + 8π = 16π". L3 leaf turns violet, tag "×2". Small full circle, radius 4, in the panel; its lower half fades for "half of that".
- **sol1-leaf** L1 dots at both tips. L2 radii 4 from (500, 800) up to the centre and from (180, 480) across to it, tag "4 = radius". L3 the centre dot pulses, both arcs glow. L4 cut line from (180, 800) to (500, 480); the upper piece (above the cut) shown as the quarter circle with
  centre (500, 800) minus the triangle (180, 800), (500, 800), (500, 480). Panel: picture equation quarter circle − triangle = piece. L5 "4π", "8". L6 "4π − 8", then "2 × (4π − 8) = 8π − 16".
- **sol1-answer** bar to scale: 16π = 8π + 16 + leaf (L1-L2). L1 "16π − leaf". L2 "16π − (8π − 16) = 8π + 16". L3 "64 − 8π − 16". L4 "= 48 − 8π", region green, tick on B, chime at line end.
- **sol2** L1 lines x = 500 and y = 480 cut the square into four. L2 level lines "4 up" and "4 across". L3 top right "16". L4 bottom right "16 − 4π" (white quarter circle, centre (500, 800)). L5 top left "16 − 4π", mirror flip over the diagonal.
  L6 bottom left white, cut from (180, 800) to (500, 480): lower half glows blue, upper half amber. L7 "3 × 16 = 48", "− 4π − 4π", "48 − 8π". L8 pill "arcs on grid lines → cut along the grid".
- **traps** choice chips with the current trap marked red, large Figure H with the part taken away in red; C also shows the bottom left small square outlined red with the leaf inside it. **variant**, **try2** Figure H labelled 12, no choices.
- **variant-answer** four squares "6 × 6 = 36"; "36π", "9π"; "36", "0", "36 − 9π" twice; "108", "18π"; then "108 − 18π".
- **recap** L1 "add − overlap (once)", L2 "whole − white", L3 SignOff "See you next time!".

After review: sol1-leaf L4 note "2 matching pieces", L5 a 4 on both legs of the triangle; sol2 L1 note "cut into 4 equal squares"; recap heading "The big idea".

## Traps
A 64 − 16π overlap taken away twice (bank). D 64 − 8π one half circle only (bank). E 64 − 4π one quarter circle only. C 80 − 16π a whole small square, 16, used as the overlap.

## Thumb
Hook "Find the Leftover" with Figure H and one label 8. No leaf tint, no grid.
