# Scene brief: 2026-12-24-leaning-shape-defb
Question `amc_practice_amc8_mixed_template:c1-965` (AMC 8, Level 4). Answer **36** (choice index 3, the fourth choice). Variant answer **42**.
Relation: NEAR (new scenes; `2026-12-14-three-parallel-paths` has the same first two cuts but asks for a length).
Prompt: "In triangle ABC, point D is on AB with AD : DB = 2 : 3. Point E is on AC with DE parallel to BC, and point F is on BC with EF parallel to AB.
The area of triangle ABC is 75. What is the area of the shaded shape DEFB?"
Choices: 12 / 27 / 30 / 36 / 45.

## Figures (screen px, y down; A, B, C never move)
A (440, 150), B (140, 760), C (1040, 760). For a cut at fraction t of AB: D, E at t down AB and AC, F at t along BC from B.
- BEFORE the pause: OFF scale (t = 29%), tag "not to scale": D (353, 326.9), E (614, 326.9), F (401, 760). Both cuts stay truly parallel. Measuring gives about 31, nearest 30 (asserted).
- AFTER the pause: exact t = 2/5: D (320, 394), E (680, 394), F (500, 760). Glide there at `sol1:0`.
- Parallel marks: single arrowheads on DE and BC, double arrowheads on EF and AB.
- Equation panel x 1130-1860. Labels: D left, E right, F below, vertices outside.
- Colours: DEFB green #0cc281 at 25%; top copy violet, bottom right copy amber, both pale.

## Scenes
- intro: whole figure from frame 0; DEFB shades, "?".
- question: 0 name line. 1 ABC, D pops, chip "2 : 3". 2 DE draws, arrowheads. 3 EF draws, double arrowheads. 4 "area 75", DEFB shades, "?". 5 choice pills as spoken.
- asked: 0 AB: "2 parts" on AD, "3 parts" on DB. 1 DE with BC pulse, then EF with AB.
- try1: question, figure, choices; `<Countdown seconds={5}>`.
- sol1: 0 ADE and EFC tint. 1 ADE beside a faint ABC outline, equal angle marks at D and B, E and C. 2 brackets "2/5 wide", "2/5 tall". 3 "2/5 × 2/5 = 4/25". 4 "75 ÷ 25 = 3, 4 × 3 = 12", 12 lands on ADE.
- sol1b: 0 EFC tints, equal angle marks at F and B, E and A. 1 AC split 2/5 and 3/5. 2 "3/5 × 3/5 = 9/25, 9 × 3 = 27" on EFC. 3 "12 + 27 = 39, 75 − 39 =". 4 badge "36", choice 36 turns green, chime at the end.
- sol2: 0 five equal parts on each side (4 marks). 1 the 12 inner lines draw, one direction at a time. 2 rows light: 1, 3, 5, 7, 9, counter to 25. 3 "75 ÷ 25 = 3" in one tile.
  4 D and E pulse on their marks, DE and EF glow on the grid. 5 DEFB outline fills with whole tiles. 6 rows 3, 4, 5 of the shape light, 4 tiles each, counter 4, 8, 12. 7 "12 × 3 = 36". 8 tip card.
- traps: red cards. 0 "12 = top", "27 = bottom right". 1 "2/5 × 75 = 30", "3/5 × 75 = 45". 2 "side fraction used for area". 3 a tile grid copy: shrink wide, then shrink tall, "fraction × fraction".
- variant: tag "not to scale", t = 1/3: D (340, 353.3), E (640, 353.3), F (440, 760). 0 "area 112", "1 : 3". 1 arrowheads, DEFB "?".
- try2: pause card; `<Countdown seconds={5}>`.
- variant-answer: exact t = 1/4: D (365, 302.5), E (590, 302.5), F (365, 760). 0 "1/4 wide, 1/4 tall". 1 "1/16 × 112 = 7". 2 "9/16 × 112 = 9 × 7 = 63". 3 "7 + 63 = 70, 112 − 70 =". 4 badge "42", chime.
- recap: 0 small copy lifts off the triangle. 1 "side fraction × side fraction". 2 `<SignOff text="See you soon!" />`.

## Traps
12 = top triangle. 27 = bottom right triangle. 30 = 2/5 of 75. 45 = 3/5 of 75 (side fractions used as area fractions).

## Not on screen too early
No tints on ADE / EFC, no fractions of AC and no tile grid before the pause. 12 and 27 only as choice pills before `sol1:4` / `sol1b:2`. 36 not before `sol1b:4`. 42 not before `variant-answer:4`.

## Thumb
Hook "Size the Leaning Shape" (last word red). Chip "AMC 8 Practice". Off-scale figure, DEFB shaded with "?", chips "2 : 3" and "75". No answer, no grid, no tinted triangles.

## As built (differences from the plan above)
- Pause cards (try1): question card across the top, small figure (0.62) bottom left, choices and "not to scale" in the middle, countdown at 0.75 size on the right (clears the captions). try2 the same ring size.
- asked: brackets "2 parts" / "3 parts" outside AB (D's letter moves inside the figure meanwhile). sol1: mini ABC (dashed) + ADE with equal angle marks in the right panel for lines 1-2, "2/5 wide" under DE, "2/5 tall" bracket with guide lines at x 790; rows 2/5 x 2/5 = 4/25, 1/25 x 75 = 3, 4 x 3 = 12.
- sol1b: arcs at F,B / E,A; brackets 2/5 and 3/5 on AC; rows 3/5 x 3/5 = 9/25, 9 x 3 = 27, 12 + 27 = 39, 75 - 39 = 36; badge 36 + choices (36 green) + chime at the end of line 4.
- sol2: rows lit alternately violet/amber as 1,3,5,7,9 are spoken (sum shown as 1 + 3 + 5 + 7 + 9 = 25, no running totals); tile near C labelled 3; shape bands labelled 4; no confetti.
- traps: cards 12/27 (line 0), 30 / 45 with their fraction (line 1), "side fraction used as area fraction" (line 2); line 3: dashed red copy shrinks wide, then tall, with "2/5 x 2/5".
- variant-answer: 1/4 wide / 1/4 tall brackets until line 2; badges 7, 63, 42; chime at the end of line 4. recap: the small copy lifts off to the right; no confetti.

## After review
- try1: card at y 124, figure 0.58, countdown at x 1650. sol1b: 2/5 and 3/5 drawn on AC itself, not on an outside bracket. variant-answer: "to scale" chip, 3/4 on EC.
- traps: 30 / 45 cards say "2/5 of 75" / "3/5 of 75"; the shrinking copy is violet. sol2: green tint off while the rows are counted. Thumb: "not to scale" under the figure.
