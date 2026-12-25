# 2026-12-24-circle-in-legs-20-21 (amc_practice_amc8_geometry_template:c1-794)
**Answer:** 6, choice B (index 1). **Variant** (legs 24 and 32): 8.

**Prompt (verbatim):** A circle is drawn inside a right triangle with legs \(20\) and \(21\), touching all three sides. What is the radius of the circle?
**Choices:** A \(3\), B \(6\), C \(9\), D \(10\), E \(12\)

**Parent:** 2026-11-19-two-circles-right-triangle (NEAR). Borrow its little-square and three-slices drawings; there is no outer circle here, and no four-triangle square.
Also useful: 2026-12-14-incircle-missing-leg (touch points, pieces). Sibling: 2026-12-24-hypotenuse-15-inner-circle. The bank has no figure. Level badge "AMC 8-style · Level 4".

## Figures (px, y down; circle #0cc281 with pale fill, radii and r pieces #7b61ff)
- **Before the pause, OFF-scale, tag "not to scale":** corner C (200,700), B (860,700), A (200,400). Circle center (317.5,582.5), radius 117.5.
  Labels 20 beside CA, 21 under CB, "?" on a radius drawn up and to the right, not to a touch point. (Rulers give 7.8 and 3.7, nearest 9 and 3; asserted in verify.py.)
- **From sol1 on, TO SCALE, 28 px per unit:** C (200,800), A (200,240), B (788,800). Center O (368,632), radius 168.
  Touch points: on CA (200,632), on CB (368,800), on AB (483.9,510.3).
- **Variant card:** the off-scale drawing with 24 beside CA and 32 under CB. In variant-answer to scale, 17 px per unit: C (200,800), A (200,392), B (744,800), O (336,664), radius 136.

## Not on screen before
- Long side 29: sol1-long:3. Touch points, little square: sol1-pieces:0-1. 41 and 2r: sol1-solve:0. 12 as a result: sol1-solve:1 (show "half of 12", no result).
  6 outside the choice chips, tick on B: sol1-solve:2. The leftovers 14 and 15 are never spoken: don't label them.
- Variant: 40 in variant-answer:1, 56 and 16 in :2, 8 in :3.

## Scenes (scene:line, lines from 0)
- intro:0 off-scale triangle, the circle grows from a dot until it touches all three sides, "?" on its radius.
- question:0 name; :1 prompt card, legs 20 and 21 pulse; :2 circle glows, three sides blink; :3 choice chips one by one.
- asked:0 the two legs and the square corner glow; :1 a radius glows, "?". try1:0 pause card.
- sol1-long:0 long side glows; :1 `20^2 + 21^2`; :2 `400 + 441 = 841`; :3 `29 x 29 = 841`, 29 on the long side.
- sol1-pieces:0 three touch dots, radii to both legs; :1 right-angle marks, little square fills; :2 r on both pieces at C; :3 leftovers `20 - r` and `21 - r` in two colors;
  :4 pairs at A and B get matching ticks; :5 dashed mirror line from A to O, then from B to O; :6 both leftovers swing onto the long side and meet at the touch point.
- sol1-solve:0 `(20 - r) + (21 - r) = 41 - 2r`, then `41 - 2r = 29`; :1 `2r = 41 - 29 = 12`, tag "half", empty box; :2 box fills, `r = 6`, B ticks green, chime at line end.
- sol2:0 triangle fills, `\dfrac{1}{2} x 20 x 21 = 210`; :1 lines from O to the corners, three tints; :2 each slice's base and height r; :3 `20 + 21 + 29 = 70`;
  :4 `\dfrac{1}{2} x 70 x r = 35r`; :5 `210 \div 35 = 6`, tick; :6 pill "Know all three sides? Use slices".
- traps:0 card E, diameter line, `2r = 12`; :1 card A, `12 \div 4 = 3`; :2 card C, `29 - 20 = 9`; :3 `11 + 12 = 23`, the two leftovers fail to meet on the long side (gap in red);
  :4 card D, `20 \div 2 = 10`, `10 + 11 = 21`, a wider gap.
- variant:0 off-scale figure with 24, 32; :1 circle glows, "?". No choices. try2:0 pause card.
- variant-answer:0 `576`, `1024`; :1 `576 + 1024 = 1600 = 40 x 40`; :2 `24 + 32 = 56`, `56 - 40 = 16`, tag "half", empty box; :3 `r = 8`, chime.
- recap:0 legs unfold into long side plus two radii; :1 three step icons: add, take away, halve; :2 SignOff "Happy drawing!".

## Traps
- E (no bank note): stops at 2r, the diameter. - A: divides by four instead of two. - C: long side minus short leg. - D: half the shorter leg.

**Thumb:** chip "AMC 8 Practice", hook "Tuck It In!" (last word red), the off-scale figure with 20, 21 and "?" on the radius. No touch points, no little square, no 29, no answer.
