# Builder brief: 2026-12-24-corner-b-onto-diagonal

Question `amc_practice_amc8_geometry_template:c1-961`. Answer **3** (index 0). Variant (5 by 12) answer **10/3**.
NEAR `2026-12-01-diagonal-fold-overlap` (there the crease IS the diagonal; here corner B lands on it). Its fold helper may help from sol1 on, the numbers don't.

Prompt: Rectangle \(ABCD\) has \(AB = 6\) and \(BC = 8\). It is folded along \(AE\), with \(E\) on side \(BC\), so that corner \(B\) lands at \(B'\) on the diagonal \(AC\), as shown. What is \(BE\)?
Choices: 3, 4, 5, 6, 8.

## Rules for every scene
- Point letters collide with choice letters: the choice row shows VALUES ONLY, no A to E on the chips. The voice names a choice by its value.
- New numbers appear on the line that says them. Maths at least 48 px. Wrong choices red #ef4343, right answer #21c45d, shaded area #0cc281, helper lines #7b61ff.
- Reveal: green tick on the right chip, one strong beat, soft chime at the end of the line. Pause cards: Countdown 5, question still visible.

## Figure
A bottom left, B bottom right, C top right, D top left. 1 unit = 80 px: 480 × 640 px. Units, y up: A (0,0), B (6,0), C (6,8), D (0,8).
True fold (sol1 on): E (6, 3), B′ (3.6, 4.8) on AC, flap A B′ E, dashed ghost A B E. Right angle at B′ (never print these coordinates).
**Before the pause (intro, question, asked, try1, Thumb): a FLAT sheet**, off-scale on purpose: diagonal AC, dashed fold line from A to a point E drawn 11/20 of the way up BC (reads 4.4, nearest choice 4), a curved arrow from B to a dot B′ on AC, labels 6 (under AB) and 8 (left of AD), grey "not to scale" note. No landed flap: an exact fold reads nearest 3 with one of the two labels in every shape of rectangle (checked in verify.py).
At sol1 L1 E slides to its true place, the note goes, and the flap folds over.

## Scenes (lines 1-based)
- **intro**: flat sheet, diagonal, corner B lifts slightly, arrow to the diagonal. No numbers.
- **question**: card and figure. L2 6 and 8. L3 dashed AE, dot E. L4 arrow B to B′, then BE pulses with "?". L5 chips.
- **asked**: L1 AE traced from A to E. L2 BE pulses.
- **sol1**: L1 true fold. L2 AB′ = 6, B′E = BE = x. L3 6² + 8² = 36 + 64 = 100, AC = 10. L4 10 − 6 = 4 on B′C. L5 right angle inside the flap at B′. L6 the matching right angle on the C side.
- **sol1b**: triangle E B′ C enlarged. L1 legs x, 4. L2 EC = 8 − x. L3 x² + 4² = (8 − x)². L4 64 − 16x + x². L5 x² struck on both sides, 16 = 64 − 16x. L6 16x = 48, "BE = 48 ÷ 16 =" with an empty slot. L7 3, tick.
- **sol2**: L1 triangle ABC, ½ × 6 × 8 = 24. L2 ABE and AEC in two tints. L3 ½ × 6 × x = 3x. L4 AEC, base 10, height B′E = x with its right angle. L5 5x. L6 8x = 24, x = 3. L7 when-card.
- **traps** (one red card per value): L1 4 on B′C. L2 small triangle with BE = 4, EC = 4, leg 4: struck. L3 5 at half of AC, 5 on EC. L4 6 on AB′. L5 8, E slides to C, fold line = diagonal, folded B lands off it (at (−1.68, 5.76), outside the sheet).
- **variant**: flat 5 by 12 sheet, same rules (E drawn 11/20 up BC, note), labels 5 and 12.
- **variant-sol**: true fold. L1 25 + 144 = 169, AC = 13. L2 ½ × 5 × 12 = 30. L3 ½ × 5x + ½ × 13x = 9x. L4 9x = 30, x = 30/9. L5 10/3.
- **recap**: L1 fold replay, "lengths and angles stay". L2 SignOff, text "See you at the next fold!".

## Traps
4 is B′C; 5 is half of AC (and EC); 6 is AB′; 8 is all of BC.

## Not on screen too early
Landed flap, x, 10, 4 on B′C, right angles before their sol1 lines; 3 on BE before sol1b L7; 5 on EC before the traps; the variant's 13 and 10/3 before their lines.

## Thumb
Chip "AMC 8 Practice". Hook "Where Does It Crease?". The flat pre-pause sheet, 6 and 8, arrow from B, "?" on BE. No flap, no answer.
