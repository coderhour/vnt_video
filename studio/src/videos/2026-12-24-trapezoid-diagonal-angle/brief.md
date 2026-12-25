# 2026-12-24-trapezoid-diagonal-angle (amc_practice_amc8_geometry_template:c1-035)
**Answer:** 110, choice D (index 3). **Variant** (angle AOB = 124°, find angle ABC): 56°.

**Prompt (verbatim):** In trapezoid \(ABCD\), \(AB \parallel DC\), \(AD = DC = CB\), and \(\angle ABC = 70^\circ\). Diagonals \(AC\) and \(BD\) meet at \(O\). What is the value of \(x\)?
**Choices:** A 35, B 70, C 105, D 110, E 140. In the bank figure x marks angle AOB (the voice says so).

**Parent:** 2026-11-18-trapezoid-equal-sides-angle (TWIN: same equal-sides angle chase). Reuse its `trap` helper, ticks, Z path, y arcs, mirror line.
**Differences:** both diagonals are drawn; no right angle at C (remove that box); 70° is given at B; x sits at O in triangle AOB, not at B;
Solution 2 is new (no equilateral triangles).

Colours: y arcs green #0cc281, x and 2y violet #7b61ff, equal-side ticks amber, traps red #ef4343. Line numbers start at 0 in each scene.

## Figures (px, y down; A bottom-left, B bottom-right, C top-right, D top-left; diagonals AC and BD; one tick on AD, DC, CB)
- **OFF-SCALE, intro to try1 and the Thumb:** sides 340, base angle 50°: A (140, 760), B (917.1, 760), C (698.5, 499.5), D (358.5, 499.5),
  O (528.5, 578.8). Measured, O reads 130 (nearest choice 140). The bank SVG is to scale (110 at O): don't use its proportions.
- **TRUE, from sol1-name:0 (morph the base angle 50 → 70, no angle values while it moves):** sides 400: A (180, 780), B (853.6, 780),
  C (716.8, 404.1), D (316.8, 404.1), O (516.8, 544.2), mirror line x = 516.8.
- **Variant, off-scale (variant, try2):** sides 380, base angle 72°: A (180, 780), B (794.9, 780), C (677.4, 418.6), D (297.4, 418.6), O (487.4, 556.6).
  **Variant, true (variant-answer):** base angle 56°: A (140, 780), B (945, 780), C (732.5, 465), D (352.5, 465), O (542.5, 566).

## Not on screen before
- 35: sol1-iso:4. 110, or choice D lit: sol1-sum:3 (sol1-sum:2 shows "180° − 70° = x").
- Corner C or D as 110: sol2:2. Variant 56: variant-answer:4; don't write y = 28 (not said).

## Scenes
- intro:0 off-scale figure with ticks, both diagonals, "x°" arc at O inside AOB. No 70 yet.
- question:0 full prompt card + choices at once, AB and DC glow; :1 ticks pulse; :2 "70°" arc at B; :3 O and the x arc pulse, note "not
  drawn to scale"; :4 choices pulse in order; :5 name line.
- asked:0 chips "AB ∥ DC", "AD = DC = CB", "∠ABC = 70°"; :1 goal chip "x = ∠AOB", triangle AOB outlined. try1:0 pause card, 5 s.
- sol1-name:0-3 = parent (morph, y at CAB, Z path D-C-A-B, y at DCA). Diagonal BD dimmed here and in sol1-iso.
- sol1-iso:0-3 = parent (ADC shaded, y at DAC, merge to 2y at A, mirror line); :4 new: 2y at A and 70° at B linked across the mirror,
  2y = 70°, y = 35°.
- sol1-sum:0 BD back to full, y arc CAB flips over the mirror to ABD, both read 35°; :1 AOB shaded, 35° + 35° + x = 180°; :2 180° − 70° = x;
  :3 reveal 110°, badge D (strong beat).
- sol2 (new, true figure, arcs cleared except 70° at B):0 DOC outlined, "?" at O inside it; :1 AB, DC and CB glow, corner B + corner C = 180°;
  :2 110° at C, mirror, 110° at D; :3 ADC shaded, 180° − 110° = 70°, 70° ÷ 2 = 35°, 35° at DCA; :4 BCD shaded, 35° at BDC; :5 DOC shaded, its two 35° arcs,
  110° at O; :6 the arc at O turns half a turn onto AOB, x = 110°, tick; :7 tip card.
- traps (true figure, small):0 A: y arc at A in red, "35° = y"; :1 B: arc at B in red, "70° is here", arrow to O; :2 C: 70 + 35 = 105; :3 green 35° arcs at A and B; 35° + 35° + 105° = 175°,
  "not 180°"; :4 E: 2 × 70 = 140; :5 the same arcs; 35° + 35° + 140° = 210°, "not 180°".
- variant:0 off-scale variant figure, ticks, both diagonals; :1 "124°" at O inside AOB, "?" at B, "not drawn to scale". No choices. try2:0 pause, 5 s.
- variant-answer:0 true variant figure, y at CAB, DCA, DAC, 2y at A; :1 y at ABD, 2y at B; :2 y + y + 124° = 180°; :3 2y = 180° − 124° = ?, arrow from 2y to
  corner B; :4 reveal 56° at B.
- recap:0-3 = parent, with the main figure; row on :1 is 35° + 35° + x = 180°; :3 SignOff "Go chase some angles!".

## Traps
- A 35: stops at y, angle CAB (bank note).
- B 70: gives corner B (bank note).
- C 105: adds 70 and 35; the angle sum of AOB would be 175.
- E 140: doubles 70 (bank note); the angle sum of AOB would be 210.

**Thumb:** chip "AMC 8 Practice", hook "Can you chase it?" (last word red), off-scale figure with ticks, 70° at B, x° at O. No 35, no 110.
