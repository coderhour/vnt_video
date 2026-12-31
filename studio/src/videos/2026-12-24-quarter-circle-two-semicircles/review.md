# Review: 2026-12-24-quarter-circle-two-semicircles
Maths, answer (2π − 4, B), variant (8π − 16), arcs, petal, shaded region, trap figures: all correct against `verify.py` and the narration. No leak before the reveals.

1. MUST · question / asked / try1: the two rows of choice chips overlapped (row pitch 86, chip height ~96). Fix: pitch 106; smaller pulse so C stays inside x 1880.
2. MUST · sol1-white:4–5, variant-answer:2–4: the upper quarter circle was amber like the square, but the equations say amber = 4, blue = π; half the square stayed blue. Fix: both quarter circles blue, the whole square amber.
3. MUST · sol1-white:5: "the white part is 4 + 2π" pulsed the outline of the WHOLE quarter circle, shaded region included. Fix: outline only the white part.
4. MUST · sol1-white, variant-answer: the amber "2" / "4" labels sat on the arcs, "M" on the dashed line, lines ran over the dots. Fix: labels outside the figure, dots on top, "4" / "8" leaves when the halves are marked.
5. MUST · traps: the strike hid the minus sign ("4π  8") and ran past the chip for A. Fix: ✗ after the value.
6. MUST · variant-answer:0: the fraction touched the row above. Fix: more space.
7. NICE · split equations had no space round "=", "−", "+" ("−4 =?"). Fix: spacing in `EqSplit`.
8. NICE · sol1-total:2: "≈ 2.28" had no "where from". Fix: "2 × 3.14 − 4" above it.
9. NICE · sol2:4–5: "the little square" was only in the zoom, without O and P; the working vanished before the result. Fix: outline it in the figure, label O and P, keep the rows.
10. NICE · sol1-whole: the mini quarter circle was green (= shaded region). Fix: amber like its word.
11. NICE · sol1-total:1: confetti over the "?". Fix: lower.
12. NICE · verify.py comment said "4" is the only length before the pause; asked:1 also says "radius 2". Fix: comment. The figure is to scale because the question fixes its shape; its only labelled length, 4, is nearest C.

## Fixed
1. pitch 106, pulse 1.03.
2. both quarter circles blue, square amber.
3. new `white` path pulsed.
4. labels outside, dots drawn last, `labelEnd`.
5. ✗ in the chip, `Strike` removed.
6. rows moved to y 115 / 225.
7. `EqSplit` adds the spacing.
8. added.
9. outline, O and P added; rows stay.
10. amber.
11. y 510 (the falling pieces still cross the rows for under a second).
12. comment corrected, no assert changed.
