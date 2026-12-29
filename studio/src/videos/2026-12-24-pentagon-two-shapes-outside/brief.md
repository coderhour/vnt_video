# Build brief: 2026-12-24-pentagon-two-shapes-outside

Question `amc_practice_amc8_geometry_template:c1-122` (Level 4). Answer **39°** (index 2). Variant answer **45°**. Parent: none to copy (NEAR); some lines come word for word from 2026-11-18-pentagon-equilateral and 2026-12-14-pentagon-angle-at-f.
Badge: "AMC 8-style · Level 4". Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): \(ABCDE\) is a regular pentagon. Equilateral triangle \(ABF\) and square \(BCGH\) are drawn outside it, as shown. What is the measure of \(\angle BFH\)?
Choices (in order): 24°, 36°, 39°, 51°, 102°. Chips show values WITHOUT letters: the points are also called A, B, C…

## Global rules
- Must not show early: 102 as a figure label before sol1-gap L4; 78 before sol1-iso L4; 39 before sol1-iso L5; 51 as a figure label before sol2 L3; 45 before variant-answer L5.
- Pre-pause scenes show no angle values except the five chips. Shown = said. Numbers ≥ 48 px, one idea per row, never chain equations.
- Traps red #ef4343, correct green #21c45d. Stage above y ≈ 860.

## Shared figure (px on 1920×1080, y down), OFF-SCALE on purpose
A (300, 590), B (542, 590), C (590, 352), D (421, 212), E (252, 352), F (421, 832), G (828, 401), H (780, 638)
The drawn target angle measures 35.0°, nearest the choice 36°, so a protractor on the screen does not give the answer (asserted in verify.py). Keep these points for the
whole video; labels carry the true values. Equation panel x ≈ 1000–1880. Point labels ≥ 48 px, outside the shapes.
Pentagon outline dark; triangle ABF violet #7b61ff 12%; square BCGH amber #f5a524 12%; FH dark. Target arc at F (BFH) teal, `?`.

## Scenes
### intro / question / asked / try1
- Intro: the whole figure from frame 0, target arc with `?`, no numbers. question L1–L3: each named shape glows as it is said, prompt card on the right; L4: five chips, one per value, in bank order. asked L1: equal ticks on the sides, equal arcs at the corners; L2: the target arc pulses. try1: Countdown 5, card and chips stay.
### sol1-corner (chapter "Solution 1"): reuse the parent's `sol1-corner` drawing (walker + turn arrows)
- L1: other shapes at 15%; a walker goes round the pentagon, a turn arrow OUTSIDE each corner, counter 1 to 5.
- L2: `360° ÷ 5 = 72°`. L3: dotted extension of AB past B, wedges 72° + 108° fill the straight line; `180° − 72° = 108°`, then 108° on all corners.
### sol1-gap
- L1: zoom on B, full circle round B, `360°`. L2: wedges 108° (pentagon) and 90° (square). L3: wedge 60°, small `180° ÷ 3 = 60°`. L4: `108° + 90° + 60° = 258°`, `360° − 258° = 102°`; wedge FBH teal 102°.
### sol1-iso
- L1: shared sides AB then BC glow. L2: one tick each on BF, BA, BC, BH; `BF = BA = BC = BH`. L3: triangle FBH fills, equal `?` arcs at F and H.
- L4: `180° − 102° = 78°`, then `78° ÷ 2 =` EMPTY box. L5: `39°`, chip green (chime).
### sol2 (chapter "Solution 2: cut the triangle in half")
- Redraw triangle FBH alone, large. L1: line from B to M, the middle of FH. L2: ticks BF, BH; halves flip onto each other; square-corner mark at M. L3: `102° ÷ 2 = 51°`, 51° in both halves at B. L4: right triangle FBM: `90° − 51° =` EMPTY. L5: `39°`. L6: "When?" pill.
### traps (one red card per wrong choice, headed by its value)
- 51 (L1): half triangle again, 51° at B in red, `102° ÷ 2 = 51°`, arrow to F.
- 102 (L2): the gap at B, "a step, not the answer".
- 36 (L3–L4, answered on L5): red `(180° − 108°) ÷ 2 = 36°` in two rows (`180° − 108° = 72°`, `72° ÷ 2 = 36°`); then the true top angle glows green.
- 24 (L6–L7): square's wedge wrongly labelled 60° in red; L7 `360° − 108° − 60° − 60° = 132°`, `180° − 132° = 48°`, `48° ÷ 2 = 24°`; then 60° struck, green 90°.
### variant, try2 (Countdown 5), variant-answer
Hexagon ABCDEF, triangle ABG below AB, square BCHI on BC, segment GI, amber arc at G (BGI). H is next to C, I is next to B. Right half, off-scale: A (1212, 577), B (1435, 577), C (1547, 423), D (1435, 268), E (1212, 268), F (1100, 423), G (1323, 732), I (1628, 667), H (1740, 512). Question text on the left; no angle values before variant-answer.
L1: six turn arrows, `360° ÷ 6 = 60°`, `180° − 60° = 120°`. L2: round B `360° − 120° − 60° − 90° = 90°`. L3: square-corner mark at B, ticks BG, BI. L4: `180° − 90° = 90°`, `90° ÷ 2 =` EMPTY. L5: `45°` (chime).
### recap
L1: full-turn pie at a corner, gap teal. L2: isosceles card. L3: `<SignOff … text="Catch you next time!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"Tip to Tip"** (last word red). The shared figure, big, with `?` on the target arc. No angle values, no ticks, no chips, no helper line.

## As built
- Voice line reworded: recap L3 "Grow some shapes…" → "Add some shapes to a hexagon or a square, and see what gaps you get." (TTS heard "Try").
- After review: no zoom; every off-scale figure carries "Not drawn to scale"; holds sol1-corner 1.2, traps 1.4; 45° only at G in variant-answer.
- Pentagon wedge grey, square amber, triangle violet, gap green. sol2 and the 51/36 traps use a true-to-scale triangle FBH (`HalfTri`).
- asked also shows the question card + chips (right column: "Regular" and "Goal" rows). Variant figure is shifted left (dx −355) in try2 so the countdown fits.
- Thumb "Tip to Tip": figure with the teal `?` at F, labels A–H, no values.
