# Builder brief: 2026-12-25-bisector-to-the-circle

Question `amc_practice_amc10_geometry_template:c1-338` (AMC 10, level 4).
Prompt: In triangle ABC, AB = 6, AC = 8, and BC = 7. The bisector of angle A meets BC at D and meets the circle through A, B, C again at E. What is DE?
Choices: A 1, B 2, C 3, D 4, E 6. Answer **2, choice B** (index 1).
Core trick: the bisector gives BD = 3, DC = 4; AD = 6; crossing chords (AD · DE = BD · DC = 12) give DE = 2.
Variant: AB = 14, AC = 21, BC = 25 → BD = 10, DC = 15, AD = 12, **DE = 25/2**. `verify.py` asserts every number below.
Hook pattern: **trap-first** (adding the pieces; resolved in `traps` lines 0 and 1).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.

Title: "Angle Bisector Hits a Circle: Is DE 1? | AMC 10 Geometry" (56). **Thumb hook: "Don't Add!"**
Pairs considered (title hook → thumb hook):
1. "Angle Bisector Hits a Circle: Is DE 1?" → "Don't Add!" (chosen)
2. "Bisector Hits the Circle: Is DE Really 6?" → "Too Early!"
3. "Triangle 6, 7, 8 in a Circle: Find DE" → "Think It's 3?"
4. "Angle Bisector to the Circle: Find DE" → "Not the Middle!"
5. "Angle Bisector Meets Circle: How Long Is DE?" → "Think It's 6?"
Why 1 beats 2: title and thumb tell one story (adding the pieces gives 1), and it keeps the full search words "angle bisector" and "circle".

**Related videos, don't copy their scenes:** `2026-11-12-angle-bisector-theorem` (its check scene uses a 6, 8 triangle),
`2026-11-19-power-of-a-point`, `2026-11-30-arc-midpoint-incenter` (same picture, other question), `2026-12-22-outside-bisector-ae`.

## Figure (maths coordinates, y up, true to scale)
- B(0, 0), C(7, 0), A(1.5, 5.809) [height = √33.75], D(3, 0), E(3.5, -1.936), F(1.5, 0) = foot of the height.
- Circle center (3.5, 2.195), R = 4.131. **Never draw or mark the center**: it isn't used. E is the lowest point of the circle; nobody says so.
- A, D, E lie on one straight line. F is left of D. It is the middle of BD, not of BC.
- About 75 px per unit (circle ≈ 620 px), figure on the left, equation panel on the right.
- Label slots: A above-left of its point, outside the circle. B left, C right. E below its point. D **above-right** of its point (the line AD
  is above-left, DE is below). F **above-left** of its foot, with a small right-angle mark on the right side of the height.
  6 left of the middle of AB. 8 right of the middle of AC. BC = 7 on a dimension bracket at y ≈ -2.9, under the E label, full width B to C.
  3 below the middle of BD (1.5, -0.4). 4 below the segment DC at (4.7, -0.4), inside triangle CED later. AD's label 6 right of AD at (2.75, 2.5).
  DE's "?" or 2 left of DE at (2.9, -1.0). In the picture DE is about 151 px long, so a 48 px label fits.
- Keep the 7 on its bracket at all times: a 7 printed on BC right of D would read as DC = 7.
- Variant: B(0, 0), C(25, 0), A(7.6, 11.758), D(10, 0), E(12.5, -12.247); circle center (12.5, 0.255), R = 12.503. About 25 px per unit.
  The center is almost on BC and angle A is almost, but not exactly, 90°: never draw the center or a right-angle mark at A.

Colours: the two halves of angle A and every angle equal to them green `#0cc281` (one arc); the angles AEB and ACB purple `#7b61ff` (double arc);
bisector AE orange, with DE thicker; traps red `#ef4343`; correct answer `#21c45d`.

## Global rules
- The choice row is the only place where 1, 2, 3, 4, 6 appear as lengths of DE before the reveal. No badge, no highlight on B before `sol1-copy` line 5.
- No 3 or 4 on BD, DC before `sol1-split` line 4. No 6 on AD before `sol1-height` line 7. No tick marks "AD = AB" before that line.
- Do not draw CE before `sol1-copy` line 0, or BE before `sol2-big` line 0. F and the height only in `sol1-height`.
- In `asked`, DE and AD get a "?" each. In `intro`, no numbers at all.
- In the variant, show none of 10, 15, 150, 294, 144, 12, 25/2 before their `variant-a` line.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices below count from 0.

## Scenes
1. **intro**. Figure from frame 0 (triangle, circle, line A-D-E, letters), no numbers. Line 0: chord BC, then chord AE glow; the four pieces
   at D get small "+" signs between them. Line 1: the "+" signs turn red and are struck out.
2. **question**. Full question card up from line 0, with the figure. Line 2: 6, 8, 7 pop on their words. Line 3: green arcs on both halves
   of angle A, then D pulses, the circle glows, E pulses. Line 4: DE thick orange with "?"; choice row A 1, B 2, C 3, D 4, E 6 pops on the words.
3. **asked**. Line 0: both halves of angle A fill green, equal arcs. Line 1: DE pulses. Line 2: "?" on D (a "where?" tag), then "?" on AD.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; the figure with 6, 8, 7 and the choices stay visible.
5. **sol1-split** ("Solution 1: a shrunken copy"). Dim the circle and DE. Line 0: D tag "where?". Line 1: draw the two perpendicular drops from D
   to AB and AC, right-angle marks at both feet, equal tick marks (both 2.905 long, feet 5.25 from A along each side; don't print a length).
   Line 2: shade ABD and ADC in two colours; with bases AB = 6 and AC = 8: `\dfrac{\text{area }ABD}{\text{area }ADC} = \dfrac{6}{8}`.
   Line 3: fade the drops, draw the dashed height from A to BC (no letter F yet), bases BD and DC glow; row `\dfrac{BD}{DC} = \dfrac{6}{8}`.
   Line 4: `= \dfrac{3}{4}`, BC cut into 7 unit parts (3 and 4), then labels 3 and 4.
6. **sol1-height**. Main triangle only, circle dimmed, 3 and 4 kept in the slots below. Line 0: height A to F, right-angle mark, letter F. Line 1: `BF = x`,
   `FC = 7 - x` on two brackets under BC (move the 3 and 4 aside or fade them here; bring them back on line 6).
   Line 2: shade triangle ABF, row `h^2 = 36 - x^2`. Line 3: shade triangle AFC, row `h^2 = 64 - (7 - x)^2`.
   Line 4: rows `36 - x^2 = 64 - (49 - 14x + x^2)`, then `36 - x^2 = 15 + 14x - x^2` with both `-x^2` cancelled, then `36 = 15 + 14x`.
   Line 5: `14x = 21`, `x = \dfrac{21}{14} = \dfrac{3}{2}`. Line 6: BD = 3 splits at F into 3/2 and 3/2, equal ticks.
   Line 7: triangle ABF flips over the height onto triangle ADF, exact fit; equal ticks on AB and AD, label 6 on AD.
7. **sol1-copy**. Bring the circle back at full strength. Line 0: CE draws in; shade ABD and CED. Line 1: vertical angles ADB and CDE get the same mark
   (a grey triple arc). Line 2: arc BE (lower left) glows; from it, green arcs at A (angle BAE) and at C (angle BCE).
   Line 3: lift a copy of ABD out to the right panel beside CED, both turned the same way: A ↔ C, B ↔ E, D ↔ D (it is a turn plus a flip).
   Line 4: AD = 6 ↔ CD = 4, `6 \to 4`, `\times \dfrac{4}{6} = \times \dfrac{2}{3}`. Line 5: BD = 3 ↔ DE, `3 \times \dfrac{2}{3} = 2`; label 2 on DE,
   Answer badge 2, choice B turns green. Chime at the END of line 5.
8. **sol2-chords** ("Solution 2: two products"). Clean figure with 6, 8, 3, 4; AD's 6 and DE's 2 go back to "?". Line 1: `\dfrac{AD}{DC} = \dfrac{BD}{DE}` with ABD and CED shaded
   (keep only this pair's shading). Line 2: `AD \cdot DE = BD \cdot DC`, chords AE and BC glow in turn. Line 3: `AD \cdot DE = 3 \cdot 4 = 12`.
   Line 4: "?" on AD and DE; the 12 row moves to the top of the panel and stays there.
9. **sol2-big**. Line 0: BE draws in, CE fades; shade ABE, then ADC (they overlap in ABD: use outlines plus light fills, one at a time). Line 1: green arcs at A in both;
   arc AB (upper left) glows, purple double arcs at E (AEB) and C (ACB). Line 2: `\dfrac{AB}{AD} = \dfrac{AE}{AC}`.
   Line 3: `AD \cdot AE = 6 \cdot 8 = 48`. Line 4: bracket AE = AD + DE along the line; `48 = AD \cdot (AD + DE) = AD^2 + AD \cdot DE`.
   Line 5: the 12 row flies into the last term: `48 = AD^2 + 12`, `AD^2 = 36`, `AD = 6`. Line 6: `6 \cdot DE = 12`, `DE = 2` ✓ (chime at the end).
   Line 7: side note "Works for any triangle: AD² = AB · AC − BD · DC".
10. **traps** ("Common traps"). Figure with 3, 4, 6 and 2, one red card per choice. Line 0: card A `3 + 4 = 7`, `7 - 6 = 1`. Line 1: `6 + 2 = 8 \neq 7` in red,
    beside it `6 \cdot 2 = 3 \cdot 4 = 12` in green. Line 2: cards C `BD = 3`, D `DC = 4`; each piece glows red on its word. Line 3: card E `AD = 6`; AD glows red,
    then an arrow continues from D to E.
11. **variant-q** ("Your turn: a variant"). Variant figure with letters and green arcs. Line 0: 14, 21, 25 on their words (25 on a bracket below E). Line 1: DE orange "?".
12. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
13. **variant-a**. Line 0: `\dfrac{14}{21} = \dfrac{2}{3}`, `2 + 3 = 5`, `25 \div 5 = 5`; BC in five parts. Line 1: labels 10 and 15, `10 \cdot 15 = 150`.
    Line 2: `14 \cdot 21 = 294`. Line 3: `AD^2 = 294 - 150 = 144`, with the reminder `AD \cdot AE = AD^2 + AD \cdot DE`. Line 4: label 12 on AD.
    Line 5: `12 \cdot DE = 150`, `DE = \dfrac{150}{12} = \dfrac{25}{2}`; Answer badge (chime at the end).
14. **recap** ("Recap"). Main figure. Line 0: green arcs, then 6 : 8 on the sides and 3 : 4 on BC. Line 1: `6 \cdot 2 = 3 \cdot 4`; the "+" from the intro is struck out.
    Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Don't Add!"** at 96 px on two lines ("Add!" in red). Figure, big: circle, triangle with 6, 7, 8, the bisector with green
arcs at A, DE thick orange with one large "?" beside it. No 2, no 3 or 4, no choices, no captions.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
