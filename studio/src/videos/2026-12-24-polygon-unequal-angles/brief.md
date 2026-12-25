# 2026-12-24-polygon-unequal-angles
AMC 8-style, `amc_practice_amc8_geometry_template:c1-132`. Answer **26** (choice C, index 2). Variant (all angles under 160°) answer **13**.
Prompt: "A convex polygon has interior angles that are all whole numbers of degrees, and no two are equal. What is the greatest number of sides it can have?"
Choices: A 20, B 25, C 26, D 27, E 36.
Parent: `2026-11-30-angles-under-170` (AMC 10-style, cap 170°, answer 18). Here the only cap is 180° (convex).

## Scenes
- intro, question, asked: an example 12-gon (not the answer); convex means every interior angle is under 180°.
- try1: question, choices, figure, 5 s countdown.
- sol1-sum: angle sum (n − 2) × 180; use the biggest different angles 179, 178, …
- sol1-27: target 4500, biggest total 4482, 18 short; more sides makes the gap grow.
- sol1-26: target 4320, 179 + … + 154 = 4329; shrink 154 to 145. 26 sides.
- sol2: exterior turns add to 360. 1 + … + 27 = 378 is too big; 1 + … + 26 = 351, make the last turn 35.
- variant, try2: a 7-sided example (not the answer).
- variant-answer: turns at least 21; 21 + … + 33 = 351, make 33 into 42; 13 sides.
- recap: smallest turn, add the smallest different turns, see how many fit in 360°.

## Traps
- A 20: possible (turns 1 to 19 and 170), but not the most.
- B 25: starting the turns at 2; a turn of 1 (angle 179°) is allowed.
- D 27: the smallest 27 turns already add to 378 > 360.
- E 36: 36 equal turns of 10° would make all angles equal.
