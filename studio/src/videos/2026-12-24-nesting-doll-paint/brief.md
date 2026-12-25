# 2026-12-24-nesting-doll-paint (amc_practice_amc8_geometry_template:c1-660)
**Answer:** 16 mL, choice A (index 0). **Variant answer:** 5 mL (each lantern half as tall, largest 320 mL, fourth-largest)

**Prompt (verbatim):** A set of nesting dolls all have the same shape. Each doll is \(\tfrac23\) as tall as the next larger doll. It takes \(81\) mL of paint to cover the outside of the largest doll. How many mL does it take to cover the third-largest doll?
**Choices:** A \(16\), B \(24\), C \(27\), D \(36\), E \(54\)

**Parent:** none (NEAR; the wording neighbour is a different problem). All scenes are new. Lines are scene:line, counted from 0.

## Figure
One rounded nesting-doll silhouette (head + body + scarf), drawn once and scaled. Largest green #0cc281, second violet #7b61ff, third amber.
**Before the pause draw heights 100 : 85 : 72** with a "not to scale" note (the true third doll would be 44). True heights 9 : 6 : 4
(for example 450, 300, 200 px) from sol1-steps:0 on. Lanterns: 100 : 85 : 72 : 61 before the pause, true 8 : 4 : 2 : 1 from variant-answer:0.

## Not on screen before
- 4/9: sol1-patch:4. 36 (except the choices row): sol1-steps:1. 16 (except the choices row): sol1-steps:3. 5: variant-answer:3.
- The words "square" / "area ratio" never before the pause.

## Scenes
- intro:0 three dolls in a row, the big one gets painted, "?" over a smaller one.
- question:1 the dolls line up; :2 bracket "2/3 as tall" between neighbours; :3 tag "81 mL" on the largest; :4 "? mL" on the third; :5 choices.
- asked:0 the dolls get numbers 1, 2, 3, the third glows; :1 "height x 2/3" bracket, then "paint x ?". try1 pause card.
- sol1-patch:0 magnifier on the largest doll, one green square patch; :1 its 3 by 3 grid, count 9; :2 "x 2/3" on both sides;
  :3 the same patch on doll two: 2 by 2 little squares of the SAME size, count 4; :4 9 -> 4, "paint x 4/9".
- sol1-steps:0 true-scale dolls, 81; :1 arrow "x 4/9", 81 / 9 = 9, 9 x 4 = 36; :2 second arrow, 36 / 9 = 4, 4 x 4 = ?; :3 reveal 16 mL, badge A.
- sol2:0 the height bars only; :1 two arrows, 2/3 x 2/3; :2 4/9 as tall; :3 (4/9)(4/9) = 16/81; :4 16/81 x 81 = 16, tick; :5 tip card.
- traps:0 a ladder "x 2/3" with 4 rungs (step 1 width, height; step 2 width, height): 81, 54, 36, 24, 16; then one red card per line:
  :1 rung 1 = 54; :2 rung 2 = 36; :3 rung 3 = 24; :4 81 / 3 = 27 (off the ladder).
- variant:0 four lanterns, "half as tall"; :1 320 mL; :2 "? mL" on the fourth. try2 pause.
- variant-answer:0 patch 2 by 2 -> 1; :1 three arrows "/ 4"; :2 320, 80, 20, ?; :3 reveal 5 mL.
- recap:0 "length x k, area x k squared"; :1 three dolls, two arrows; :2 SignOff "Keep on puzzling!".

## Traps
- B 24: multiplies by 2/3 three times, not four (bank note: cubing instead of squaring).
- C 27: one third of 81 ("third-largest" misread; ours, no bank note).
- D 36: only one step, the second doll's paint (bank note).
- E 54: multiplies by 2/3 itself, once (bank note).

**Thumb:** chip "AMC 8 Practice", hook "How much paint?" (last word red); three dolls at the off-scale heights, tag "81 mL" on the largest, "?" on the third. No 4/9, no patch grid, no 16.
