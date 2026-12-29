# 2026-12-24-hypotenuse-15-inner-circle (amc_practice_amc8_geometry_template:c1-801)
**Answer:** 36, choice D (index 3). **Variant** (hypotenuse 50, radius 10): 120.

**Prompt (verbatim):** A right triangle has hypotenuse \(15\). The circle inside the triangle that touches all three sides has radius \(3\). What is the perimeter of the triangle?
**Choices:** A \(18\), B \(30\), C \(33\), D \(36\), E \(42\)

**Parent:** 2026-12-14-incircle-missing-leg (NEAR). Borrow its touch points, little square and equal-piece ticks; no square border, no corner letters here.
Sibling: 2026-12-24-circle-in-legs-20-21. The bank has no figure. Level badge "AMC 8-style · Level 4".

## Figures (px, y down; circle #0cc281 with pale fill; pairs: square corner #0cc281, top x #7b61ff, right y orange)
- **Before the pause, OFF-scale, tag "not to scale":** square corner (200,700), right corner (860,700), top corner (200,480). Circle center (292.2,607.8), radius 92.2.
  Labels 15 on the long side, 3 on a radius drawn up and to the right, not to a touch point. (Rulers give 34.0 and 51.3, nearest 33 and 42; asserted in verify.py.)
- **From sol1 on, TO SCALE, 50 px per unit:** square corner (200,800), top (200,350), right (800,800). Center (350,650), radius 150.
  Touch points: left leg (200,650), bottom leg (350,800), long side (440,530).
- **Variant card:** the off-scale drawing with 50 and 10. In variant-answer the to-scale figure, relabelled (15 px per unit; same shape, 30-40-50).

## Not on screen before
- Touch points: sol1-pieces:0. Little square and the 3s: sol1-pieces:5. x and y: sol1-add:0. 18 as a sum: sol1-add:2. `2 x 18` with an empty box: sol1-add:3.
  36 outside the choice chips, tick on D: sol1-add:4. Legs 9 and 12, leftovers 6 and 9: sol2 only (never in sol1).
- Variant: 60 in variant-answer:1 (`2 x 60`, empty box), 120 in :2, 30 and 40 in :3.

## Scenes (scene:line, lines from 0)
- intro:0 off-scale triangle with circle, both legs flicker with "?".
- question:0 name; :1 prompt card, 15 pulses on the long side; :2 circle and 3 pulse; :3 choice chips one by one.
- asked:0 a dot runs around the triangle, legs show "?"; :1 only 15 and 3 stay bright. try1:0 pause card.
- sol1-pieces:0 three touch dots; :1 the outline snaps into six pieces, counter 1 to 6, two per corner; :2 pairs get matching ticks; :3 dashed mirror line from a corner to the center;
  :4 two radii to the legs; :5 right-angle marks, little square fills, 3 on both leg pieces.
- sol1-add:0 x, x at the top, y, y at the right; :1 `x + y = 15` on the long side; :2 one piece per corner lifts into a row, `3 + x + y = 3 + 15 = 18`;
  :3 the other three pieces form an equal second row, `2 x 18`, empty box; :4 box fills with 36, D ticks green, chime at line end; :5 the x and y labels fade to "?".
- sol2:0 `15 = 3 x 5`; :1 small 3-4-5 triangle grows three times as big: 9, 12, 15; :2 circle of radius 3 in the corner, `9 - 3 = 6`, `12 - 3 = 9`;
  :3 leftovers swing onto the long side, `6 + 9 = 15`, tick; :4 `9 + 12 + 15 = 36`; :5 tag "same perimeter for every fit"; :6 pill "Looks like a triangle you know? Try it".
- traps:0 card C, one green piece missing, `2 x 15 + 3 = 33`; :1 card B, both missing, `2 x 15 = 30`; :2 card A, one row of pieces, `3 + 15 = 18`;
  :3 card E, all four square sides red, `30 + 12 = 42`; :4 the two radii inside fade out.
- variant:0 off-scale figure with 50; :1 circle with 10, "?". No choices. try2:0 pause card.
- variant-answer:0 10 on both corner pieces, `x + y = 50`; :1 `10 + 50 = 60`, `2 x 60`, empty box; :2 `120`, chime; :3 30, 40, 50 on the sides, `30 + 40 + 50 = 120`.
- recap:0 matching pairs glow; :1 card `perimeter = 2 x (long side + radius)`, tag "right triangle"; :2 SignOff "Happy hunting!".

## Traps
- C: one radius on the legs instead of two. - B (no note): square corner forgotten. - A (no note): one piece per corner, half the trip. - E (no note): all four sides of the little square, 30 + 12.

**Thumb:** chip "AMC 8 Practice", hook "Both Legs Missing" (last word red), the off-scale figure with 15, 3 and "?" on both legs. No touch points, no answer.

## As built (differs from the plan above)
- To-scale figure is 40 px higher: square corner (200,760), top (200,310), right (800,760), center (350,610); touch points (200,610), (350,760), (440,490).
- Question card and all five chips are up from the start of `question`; the chips pulse one by one on question:3. Asked, pause and question keep the choices and the figure.
- sol1-pieces:3 folds the lower half of the right corner's kite over the dashed mirror line. sol1-add: copies of the pieces fly into two bar rows. No confetti.
- traps: choice row on top, the trap chip turns red with its picture and is struck; C ends on "Each leg has its own 3" (narration reworded).
- variant-answer uses the same to-scale figure (15 px per unit) with one bar row. SignOff starts on "happy".
- Reworded for the voice check: recap:2 "When some lengths are missing..."; traps:0 reworded because "one piece of three" reads two ways.
- words.json is up to 14 frames off on some numbers; the fixed offsets, read from the waveform, are in `SHIFT` in Composition.tsx (recheck them if a line is re-voiced).
- sol2:1: the small triangle grows on "times as big", so its 3, 4, 5 stay up >= 2 s.
