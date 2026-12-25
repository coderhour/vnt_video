# Build brief: 2026-12-24-square-outside-pentagon

Question `amc_practice_amc8_mock_test_template:c2-083` (Level 4). Answer **9°** (index 0). Variant answer **15°**. Parent: none to copy (NEAR); some lines come word for word from 2026-11-18-pentagon-equilateral and 2026-12-14-pentagon-angle-at-f.
Badge: "AMC 8-style · Level 4". Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): A regular pentagon \(ABCDE\) and a square \(ABFG\) share side \(AB\). The square is outside the pentagon. What is \(\angle AEG\) in degrees?
Choices (in order): 9°, 18°, 27°, 36°, 54°. Chips show values WITHOUT letters: the points are also called A, B, C…

## Global rules
- Must not show early: 162 before sol1-gap L3; 18 as a figure label before sol1-iso L3; the dashed stretch of GA before sol2; 9 before sol1-iso L5; 15 before variant-answer L5.
- Pre-pause scenes show no angle values except the five chips. Shown = said. Numbers ≥ 48 px, one idea per row, never chain equations.
- Traps red #ef4343, correct green #21c45d. Stage above y ≈ 860.

## Shared figure (px on 1920×1080, y down), OFF-SCALE on purpose
A (400, 570), B (642, 570), C (763, 368), D (521, 207), E (279, 368), F (642, 812), G (400, 812)
The drawn target angle measures 15.7°, nearest the choice 18°, so a protractor on the screen does not give the answer (asserted in verify.py). Keep these points for the
whole video; labels carry the true values. Equation panel x ≈ 1000–1880. Point labels ≥ 48 px, outside the shapes.
Pentagon outline dark, violet #7b61ff 8% fill; square ABFG amber #f5a524 12% below it; EG dark. Target arc at E teal, `?`. The bank has no figure: this one is ours. When 9° is a label, use a leader line; the wedge is thin.

## Scenes
### intro / question / asked / try1
- Intro: the whole figure from frame 0, target arc with `?`, no numbers. question L1–L2: each named shape glows as it is said, prompt card on the right; L3: five chips, one per value, in bank order. asked L1: equal ticks on the sides, equal arcs at the corners; L2: the target arc pulses. try1: Countdown 5, card and chips stay.
### sol1-corner (chapter "Solution 1")
- L1: only the pentagon at full strength, other shapes at 15%; "?" arc on each corner. L2: diagonals AC and AD (A is one end of both) draw in; three triangles tint lightly, tag "3 triangles".
- L3: `3 × 180° = 540°`. L4: `540° ÷ 5 = 108°`, then 108° pops on all 5 corners. Diagonals fade out at the end.
### sol1-gap
- L1: zoom on A, full circle, `360°`. L2: wedges 108° and 90°, `108° + 90° = 198°`. L3: `360° − 198° = 162°`; wedge EAG teal 162°.
### sol1-iso
- L1: AB glows; ticks on AE, AB, AG. L2: triangle AEG fills, equal `?` arcs at E and G. L3: `180° − 162° = 18°`, tag "both together". L4: `18° ÷ 2 =` EMPTY box. L5: `9°`, chip green (chime).
### sol2 (chapter "Solution 2: stretch a side")
- L1: dashed line grows from A straight up, continuing GA, into the pentagon. L2: square-corner marks on both sides of AB at A (GAB and line-AB), 90°. L3: `108° − 90° = 18°`, amber wedge between the dashed line and AE.
- L4: straight line G–A–dashed: 18° + angle EAG = 180°. L5: beside it, triangle: `E + G + angle EAG = 180°`; the two EAG parts strike together, leaving `E + G = 18°`. L6: `18° ÷ 2 =` EMPTY box. L7: `9°` (chime). L8: "When?" pill.
### traps (one red card per wrong choice, headed by its value)
- 18 (L1): E and G arcs together, `18°`, then a "÷ 2" stamp.
- 36 (L2–L3, answered on L4): red `(180° − 108°) ÷ 2 = 36°` in two rows (`180° − 108° = 72°`, `72° ÷ 2 = 36°`); then the true top angle glows green.
- 54 (L5): red `108° ÷ 2 = 54°`; EG glows, passing left of A, outside the pentagon.
- 27 (L6): `27° + 27° = 54°` against `18° to share` (no slip behind it: the bank says no angle gives 27).
### variant, try2 (Countdown 5), variant-answer
Hexagon ABCDEF on top of square ABGH, segment FH, amber arc at F. Right half, off-scale: A (1341, 575), B (1499, 575), C (1578, 398), D (1499, 220), E (1341, 220), F (1262, 398), G (1499, 780), H (1341, 780). Question text on the left; no angle values before variant-answer.
L1: diagonals from A, 4 triangles, `4 × 180° = 720°`. L2: `720° ÷ 6 = 120°`. L3: `360° − 120° − 90° = 150°` at A. L4: ticks AF, AH; `180° − 150° = 30°`, `30° ÷ 2 =` EMPTY. L5: `15°` (chime).
### recap
L1: full-turn pie at A. L2: isosceles card. L3: `<SignOff … text="Bye for now!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"How Sharp Is E?"** (last word red). The shared figure, big, with `?` on the target arc. No angle values, no ticks, no chips, no helper line.
