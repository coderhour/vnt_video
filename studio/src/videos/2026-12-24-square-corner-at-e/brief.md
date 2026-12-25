# 2026-12-24-square-corner-at-e (amc_practice_amc8_geometry_template:c1-447)
**Answer:** 50, choice B (index 1). **Variant:** 75 (rectangle AB = 12, BC = 17, BE = 9).

**Prompt (verbatim):** Square \(ABCD\) shown has side \(16\). Point \(E\) is on side \(BC\) with \(BE = 12\), and point \(F\) is on side \(CD\) so that \(\angle AEF\) is a right angle. What is the area of triangle \(AEF\)?
**Choices:** A 25, B 50, C 96, D 100, E 104

**Parent:** 2026-12-22-forty-five-in-square (NEAR: same square, E and F, but the right angle is at E, not 45 degrees at A; reuse only its square helper and corner-cutting scene, relabelled AMC 8).

Colours: AEF green #0cc281, ABE violet #7b61ff, ECF amber #f5a524, ADF light grey-blue; traps red #ef4343. Fractions as \dfrac, no decimals. Line numbers start at 0 in each scene. Off-scale figures carry "not drawn to scale".

## Figures (px, y down; A bottom-left, B bottom-right, C top-right, D top-left). The angle at E is a true right angle in every drawing.
- **OFF-SCALE, intro to try1 and Thumb:** A (160, 800), B (720, 800), C (720, 240), D (160, 240), E (720, 492), F (581.4, 240). Measuring suggests 75 (nearest 96), or 140 from BE.
- **TRUE, from sol1:0 (slide E and F, 35 px a unit):** E (720, 380), F (615, 240). The bank SVG is to scale: don't use it before the pause.
- **Variant, off-scale (variant, try2):** A (180, 800), B (660, 800), C (660, 280), D (180, 280), E (660, 488), F (524.8, 280).
- **Variant, true (variant-sol, 34 px a unit):** A (200, 820), B (608, 820), C (608, 242), D (200, 242), E (608, 514), F (404, 242).

## Not on screen before
- Equal-angle arcs: sol1:4. 3/4: sol1-lengths:0. 4 and 3: sol1-lengths:2. 20: :3; 5: :4. 50 or choice B lit: sol1-area:2 (":1" shows "= ?"). 13, 96, 6, 104: sol2. Variant 75: variant-sol:5.

## Scenes
- intro:0 off-scale figure, AEF fills green, the right-angle mark at E draws.
- question:0 prompt card + choices at once; :1 16 under AB, 12 beside BE; :2 F dot, right-angle mark pulses; :3 AEF glows; :4 choices pulse in order; :5 name line.
- asked:0 a set square turns into place at E, one edge along EA, the other pointing to F; :1 CF pulses with "?". try1:0 pause card, 5 s.
- sol1:0 morph to the true figure, ABE violet, ECF amber; :1 right-angle marks at B and C; :2 the three angles at E fan out along BC, 180°, middle 90°; :3 AEB + FEC = 90°; :4 AEB + BAE = 90°, same arc on BAE and FEC;
  :5 a ghost of ABE turns and shrinks onto ECF: A to E, B to C, E to F (strong beat).
- sol1-lengths:0 legs 16 and 12, 12/16 = 3/4; :1 AB and EC thick, same colour; :2 16 − 12 = 4, 3/4 × 4 = 3; :3 16² + 12² = 400, AE = 20; :4 4² + 3² = 25, EF = 5.
- sol1-area:0 AE thick "base", EF thick "height"; :1 1/2 × 20 × 5 = ?; :2 reveal 50, badge B (strong beat).
- sol2:0 3 on CF, the white triangles lift off; :1 16 × 16 = 256; :2 96 in ABE, 6 in ECF; :3 DF = 13, 104 in ADF; :4 96 + 6 + 104 = 206; :5 256 − 206 = 50, tick.
- traps:0 D: 20 × 5 = 100, a full 20 by 5 rectangle, twice AEF; :1 A: 100, 50, 25; :2 C: ABE filled, 96; :3 E: ADF filled, 104.
- variant:0 off-scale rectangle, 12 and 17; :1 BE = 9, F, right-angle mark; :2 AEF "?". No choices. try2:0 pause, 5 s.
- variant-sol:0 true variant, EC = 17 − 9 = 8; :1 9/12 = 3/4, CF = 3/4 × 8 = 6; :2 144 + 81 = 225, AE = 15; :3 64 + 36 = 100, EF = 10; :4 1/2 × 15 × 10 = ?; :5 reveal 75.
- recap:0 ABE and ECF lit on side BC; :1 3/4 on both; :2 SignOff "Bye for now!".

## Traps
- A 25: halved twice. C 96: triangle ABE (bank note). D 100: 20 × 5 without halving (bank note). E 104: triangle ADF.

## Thumb
Chip "AMC 8 Practice", hook "Where does F go?" (last word red), off-scale square, AEF shaded with its right-angle mark, 16 and 12. No 3, 4, 5, 20 or 50.
