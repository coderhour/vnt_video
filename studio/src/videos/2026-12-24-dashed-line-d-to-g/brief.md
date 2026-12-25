# Build brief: 2026-12-24-dashed-line-d-to-g

Question `amc_practice_amc8_mock_test_template:c2-703` (Level 4). Answer **9°** (index 0). Variant answer **24°**. Parent: none to copy (NEAR); some lines come word for word from 2026-11-18-pentagon-equilateral and 2026-12-14-pentagon-angle-at-f.
Badge: "AMC 8-style · Level 4". Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): Square \(ABCD\) and regular pentagon \(ABEFG\) share side \(AB\) and lie on opposite sides of it, as shown. What is the measure of angle \(ADG\)?
Choices (in order): 9°, 18°, 27°, 36°, 81°. Chips show values WITHOUT letters: the points are also called A, B, C…

## Global rules
- Must not show early: 162 before sol1-gap L3; 18 as a figure label before sol1-iso L3; 81 as a figure label before sol2 L3; 9 before sol1-iso L5; 24 before variant-answer L5.
- Pre-pause scenes show no angle values except the five chips. Shown = said. Numbers ≥ 48 px, one idea per row, never chain equations.
- Traps red #ef4343, correct green #21c45d. Stage above y ≈ 860.

## Shared figure (px on 1920×1080, y down), OFF-SCALE on purpose
A (400, 570), B (642, 570), C (642, 812), D (400, 812), E (763, 368), F (521, 207), G (279, 368)
The drawn target angle measures 15.2°, nearest the choice 18°, so a protractor on the screen does not give the answer (asserted in verify.py). Keep these points for the
whole video; labels carry the true values. Equation panel x ≈ 1000–1880. Point labels ≥ 48 px, outside the shapes.
Square ABCD amber #f5a524 12% below AB; pentagon ABEFG violet #7b61ff 8% above; DG DASHED (as in the bank figure). Target arc at D teal, `?`. Pentagon corners in order are A, B, E, F, G (not A–E). When 9° is a label, use a leader line; the wedge is thin.

## Scenes
### intro / question / asked / try1
- Intro: the whole figure from frame 0, target arc with `?`, no numbers. question L1–L2: each named shape glows as it is said, prompt card on the right; L3: five chips, one per value, in bank order. asked L1: equal ticks on the sides, equal arcs at the corners; L2: the target arc pulses. try1: Countdown 5, card and chips stay.
### sol1-corner (chapter "Solution 1"): reuse the parent's `sol1-corner` drawing (walker + turn arrows)
- L1: other shapes at 15%; a walker goes round the pentagon, a turn arrow OUTSIDE each corner, counter 1 to 5.
- L2: `360° ÷ 5 = 72°`. L3: dotted extension of AB past B, wedges 72° + 108° fill the straight line; `180° − 72° = 108°`, then 108° on all corners.
### sol1-gap
- L1: zoom on A, full circle, `360°`. L2: wedges 90° and 108° fade to grey, `360° − 90° − 108°`. L3: `= 162°`; wedge DAG teal 162°.
### sol1-iso
- L1: AB glows, ticks run round both shapes. L2: `AD = AG`; triangle ADG fills, equal `?` arcs at D and G. L3: `180° − 162° = 18°`, tag "both together". L4: `18° ÷ 2 =` EMPTY box. L5: `9°`, chip green (chime).
### sol2 (chapter "Solution 2: cut the triangle in half")
- Redraw triangle ADG alone, large, lying with DG level and drawn taller than true (tag "not to scale"). L1: line from A to M, the middle of DG. L2: ticks AD, AG; halves flip onto each other; square-corner mark at M. L3: `162° ÷ 2 = 81°` in both halves at A. L4: right triangle ADM: `90° − 81° =` EMPTY. L5: `9°`. L6: "When?" pill.
### traps (one red card per wrong choice, headed by its value)
- 81 (L1): half triangle, 81° at A in red, arrow to D.
- 18 (L2): D and G arcs together, `18°`, then a "÷ 2" stamp.
- 36 (L3–L4, answered on L5): red `(180° − 108°) ÷ 2 = 36°` in two rows (`180° − 108° = 72°`, `72° ÷ 2 = 36°`); then the true top angle glows green.
- 27 (L6): `27° + 27° = 54°` against `18° to share` (no natural slip: just shown to fail).
### variant, try2 (Countdown 5), variant-answer
Hexagon ABCDEF above AB, pentagon ABGHI below, segment FI, amber arc at F (AFI). Not to be confused with the sibling square-outside-pentagon. Right half, off-scale: A (1346, 517), B (1494, 517), C (1568, 368), D (1494, 220), E (1346, 220), F (1272, 368), G (1539, 679), H (1420, 780), I (1301, 679). Question text on the left; no angle values before variant-answer.
L1: six turn arrows, `360° ÷ 6 = 60°`, `180° − 60° = 120°`. L2: wedges 120° and 108° at A. L3: `360° − 120° − 108° = 132°`. L4: ticks AF, AI; `180° − 132° = 48°`, `48° ÷ 2 =` EMPTY. L5: `24°` (chime).
### recap
L1: full-turn pie at A, uncovered part teal. L2: isosceles card. L3: `<SignOff … text="See you soon!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"Join the Corners"** (last word red). The shared figure, big, with `?` on the target arc. No angle values, no ticks, no chips, no helper line.
