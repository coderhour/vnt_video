# Builder brief: 2026-12-25-altitude-crosses-bisector

Question `amc_practice_amc10_geometry_template:c5-130` (AMC 10, level 4).
Prompt: Right triangle ABC has its right angle at C, with CA = 7 and CB = 24. Segment CH is the altitude to AB. The bisector of angle A meets CH at P and CB at Q. The figure is not drawn to scale. What is CP?
Choices: A 21/4, B 168/31, C 168/25, D 7, E 75/4. Answer **21/4, choice A** (index 0).
Core trick: an angle chase shows CP = CQ (isosceles triangle CPQ), then CQ comes from areas: 7x + 25x = 168.
Variant: CA = 8, CB = 15, AB = 17 → **CP = 24/5**. `verify.py` asserts every number below.
Hook pattern: **trap-first** (CP = CA = 7; resolved in `traps` lines 3 and 4).
Sign-off: `<SignOff text="Now go try the variant again without me!" />`.

Title: "7-24-25 Triangle: How Long Is CP? | AMC 10 Geometry" (51). **Thumb hook: "Find This Piece!"**
Pairs considered (title hook → thumb hook):
1. "7-24-25 Triangle: How Long Is CP?" → "Find This Piece!" (chosen)
2. "Altitude Meets Bisector: How Long Is CP?" → "Think It's 7?"
3. "Where an Altitude Crosses a Bisector" → "Spot the Twins!"
4. "One Triangle, Two Secret Equal Sides" → "Which Two?"
5. "7-24-25 Triangle: Stop at P!" → "Not the Altitude!"
Why 1 beats 2: it names the well-known triangle people search for, and neither title nor thumb rules out a choice or hints at the equal sides.

## Figure (maths coordinates in px, y up; NOT to scale, on purpose)
- C(0, 0), A(320, 0), B(0, 760), H(271.8, 114.4), P(195.8, 82.5), Q(0, 212.5). T(195.8, 294.9) = foot of the perpendicular from Q to AB (never lettered).
- The question says the figure is not to scale: keep a small "not to scale" tag beside the figure in every scene. The right angles, the bisector
  and CP = CQ are still exact in this drawing (CP = CQ = 212.5, PQ = 235.1, AP = 149.1, CH = 294.9). **Don't change the legs' shape**: the
  bank's own figure makes triangle CPQ look equilateral and AP look equal to CP. Neither is true.
- Triangle height 760 is the maximum for the stage: scale it to about 0.9, figure on the left, equation panel on the right.
- **Zoom:** the action is at the bottom. For `sol1-angles`, `sol2-*` and `asked` line 2, zoom about 1.7x on the part below y ≈ 330 (CB and AB run off the top
  of the zoom window, with a fade). For `sol1-area` use the full figure.
- Labels: C below-left, A below-right, B above. H right of its point, outside the triangle. Q left of its point. P **above** its point, a little left
  (between AP's line and CH's upper part is too narrow). 7 below the middle of CA. 24 left of CB at y ≈ 480, clear of Q. 25 right of the middle of AB.
  CP's "?" or value below-right of the middle of CP. x (for CQ) left of the middle of CQ.
- Right-angle marks at C and at H (H's mark on the A side, below-left of AB). AQ is solid orange, CH solid blue; CP thicker.
- Angles in the drawing: green = 33.6° (each half of A), purple = 56.4°. Never print degree values other than 90°.
- Variant: the same drawing with labels 8, 15, 17 (still tagged "not to scale").

Colours: green `#0cc281` = half of angle A (single arc), purple `#7b61ff` = 90° − green (double arc), traps red `#ef4343`, correct answer `#21c45d`.

## Global rules
- No tick marks on CP and CQ, and no "CP = CQ", before `sol1-angles` line 7. In `variant-*`, not before `variant-a` line 1.
- No 25 on AB before `sol1-area` line 1. No 17 before `variant-a` line 0. No 120, 25x or 24/5 before their lines.
- Before `sol1-area` line 6, 21/4 appears only in the neutral choice row. No highlight on choice A before `sol1-area` line 7.
- CH's length 168/25 is not shown before `sol2-finish` line 2 (the choice row aside).
- Segment QT is drawn only in `sol1-area`. Purple marks appear one at a time, on their lines.
- Every spoken number is on screen at that moment, KaTeX with `\dfrac`, ≥ 48 px. Rows end before x ≈ 1880; stage above y ≈ 860.
- Line indices count from 0.

## Scenes
1. **intro**. Figure with letters and "7" on CA from frame 0. Line 0: CP glows, tag "CP = 7?" turns red. Line 1: the red link between CP and CA
   breaks. Do NOT glow CQ: that gives the trick away.
2. **question**. Full question card from line 0, with the figure. Line 0: right-angle mark at C. Line 1: 7, then 24 on their words. Line 2: CH draws in, mark at H.
   Line 3: AQ draws from A with two green arcs; P, then Q pulse. Line 4: "not to scale" tag pulses, CP thick with "?"; the choice row appears.
3. **asked**. Line 0: calm. Line 1: right angle at H glows, then the two green arcs fill. Line 2: CP pulses from C up to P; PH stays dim.
4. **try1**. Pause card, hold 5, `<Countdown seconds={5}>`; figure with 7, 24, "?" and the choices stay visible.
5. **sol1-angles** ("Solution 1: chase the angles"). Zoomed figure. Line 0: CP "?".
   Line 1: shade triangle ACQ, mark C, green at A. Line 2: panel `\angle Q = 90^\circ - \text{green}`; purple arc at Q (angle CQA).
   Line 3: ACQ fades, shade APH, mark H, the other green arc. Line 4: `\angle APH = 90^\circ - \text{green}`; purple arc at P in triangle APH.
   Line 5: lines AQ and CH glow as an X through P; the purple arc turns across to angle CPQ. Line 6: shade CPQ with both purple arcs (at Q and at P).
   Line 7: from the arc at Q an arrow to CP, from the arc at P an arrow to CQ; equal ticks; `CP = CQ`. The aha beat.
6. **sol1-area**. Full figure, ticks kept. Line 0: CQ labelled x. Line 1: `7^2 + 24^2 = 49 + 576 = 625`, `AB = 25`; label 25 on AB.
   Line 2: the bisector glows, both sides of angle A glow. Line 3: QC (right angle at C) labelled x, then QT with a right-angle mark at T, also x.
   Line 4: shade triangle ACQ (base 7, height x), then triangle ABQ (base 25, height x). Line 5: `2 \times \text{area}`: `7x + 25x = 7 \cdot 24`, each term in its triangle's colour.
   Line 6: `32x = 168`, `x = \dfrac{168}{32} = \dfrac{21}{4}`. Line 7: value slides from CQ to CP; Answer badge, choice A green, chime at the END of the line.
7. **sol2-ratio** ("Solution 2: split the altitude"). Zoomed clean figure, no purple marks, no ticks, no x; CP back to "?". Line 0: CH glows, P cuts it.
   Line 1: outline ACH, then shade ACP and APH in two colours. Line 2: short equal drops from P: to AC (right-angle mark, foot (195.8, 0)) and PH itself;
   `\dfrac{\text{area }ACP}{\text{area }APH} = \dfrac{AC}{AH}`. Line 3: drops fade; CP and PH thick, AH glows as the shared height (it is perpendicular to CH);
   `\dfrac{CP}{PH} = \dfrac{AC}{AH}`. Line 4: copy ACH out to the panel beside a small ABC, both turned the same way (A ↔ A, H ↔ C, C ↔ B); mark angle A and the right angles.
   Line 5: `\dfrac{AC}{AH} = \dfrac{AB}{AC} = \dfrac{25}{7}`, so `CP : PH = 25 : 7`.
8. **sol2-finish**. Line 0: a bar for CH beside the figure, cut into 32 equal parts, 25 coloured + 7 grey; `25 + 7 = 32`. Line 1: `7 \cdot 24 = 25 \cdot CH`
   (first base CA with height CB, then base AB with height CH). Line 2: `CH = \dfrac{168}{25}`. Line 3: `CP = \dfrac{25}{32} \cdot \dfrac{168}{25}`, both 25s struck out.
   Line 4: `= \dfrac{168}{32} = \dfrac{21}{4}` ✓, chime at the end. Line 5: side note "Know the altitude? Split it 25 : 7."
9. **traps** ("Common traps"). Figure on the left, one red card per choice. Line 0: card B `\dfrac{7}{7 + 24} \cdot 24 = \dfrac{168}{31}`, 24 in the bottom struck red, beside it
   `\dfrac{7}{7 + 25} \cdot 24 = \dfrac{21}{4}` in green. Line 1: CA and AB glow with the green arcs. Line 2: card C `CH = \dfrac{168}{25}`; all of CH glows red, then PH fades off.
   Line 3: card D `CP = CA = 7`, both glow red. Line 4: `CP < CH = \dfrac{168}{25} < \dfrac{175}{25} = 7`. Line 5: card E `QB = 24 - \dfrac{21}{4} = \dfrac{75}{4}`; QB glows red.
10. **variant-q** ("Your turn: a variant"). Line 0: same figure, labels change to 8 and 15 on their words; no 17. Line 1: CP "?".
11. **try2**. Pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.
12. **variant-a**. Line 0: `8^2 + 15^2 = 64 + 225 = 289 = 17^2`; label 17. Line 1: ticks and x on CP and CQ. Line 2: `8x + 17x = 8 \cdot 15`.
    Line 3: `25x = 120`, `x = \dfrac{120}{25} = \dfrac{24}{5}`; Answer badge, chime at the end.
13. **recap** ("Recap"). Main figure, no numbers. Line 0: green arcs, AQ draws, P and Q pulse. Line 1: CP and CQ glow with ticks, arrow from C to each.
    Line 2: `<SignOff start={at(scene, 2, 0.1)} … />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice", hook **"Find This Piece!"** at 96 px ("Piece!" in red). Figure, big, cropped to the bottom part: CA with 7, CH and AQ crossing at P, right-angle marks,
CP thick orange with a large "?". No equal ticks anywhere, no 21/4, no choices.

## Description
Replace the line "CHAPTERS" in `videos/<slug>/meta.json` with the chapter lines from tts.py.
