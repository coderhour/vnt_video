# Build brief: 2026-12-24-square-inside-pentagon

Question `amc_practice_amc8_geometry_template:c1-109` (Level 4). Answer **81°** (index 3). Variant answer **75°**. Parent: none to copy (NEAR); some lines come word for word from 2026-11-18-pentagon-equilateral and 2026-12-14-pentagon-angle-at-f.
Badge: "AMC 8-style · Level 4". Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): Square \(ABFG\) is drawn inside regular pentagon \(ABCDE\), as shown. What is the measure of \(\angle AEG\)?
Choices (in order): 18°, 72°, 78°, 81°, 99°. Chips show values WITHOUT letters: the points are also called A, B, C…

## Global rules
- Must not show early: 18° (as a figure label) before sol1-split L2; 162 before sol1-iso L4; 81 (label, tick or green chip) before sol1-iso L6; 30/150/75 before variant-answer.
- Pre-pause scenes show no angle values except the five chips. Shown = said. Numbers ≥ 48 px, one idea per row, never chain equations.
- Traps red #ef4343, correct green #21c45d. Stage above y ≈ 860.

## Shared figure (px on 1920×1080, y down), OFF-SCALE on purpose
A (380, 790), B (732, 790), C (854, 444), D (556, 246), E (258, 444), F (732, 438), G (380, 438)
The drawn target angle measures 73.4°, nearest the choice 72°, so a protractor on the screen does not give the answer (asserted in verify.py). Keep these points for the
whole video; labels carry the true values. Equation panel x ≈ 1000–1880. Point labels ≥ 48 px, outside the shapes.
Pentagon outline dark; square ABFG filled violet #7b61ff 12%; triangle AEG teal #0cc281 outline; segment EG dark. Target arc at E amber, `?`.

## Scenes
### intro / question / asked / try1
- Intro: the whole figure from frame 0, target arc with `?`, no numbers. question L1–L2: each named shape glows as it is said, prompt card on the right; L3: five chips, one per value, in bank order. asked L1: equal ticks on the sides, equal arcs at the corners; L2: the target arc pulses. try1: Countdown 5, card and chips stay.
### sol1-corner (chapter "Solution 1")
- L1: only the pentagon at full strength, other shapes at 15%; "?" arc on each corner. L2: diagonals AC and AD (A is one end of both) draw in; three triangles tint lightly, tag "3 triangles".
- L3: `3 × 180° = 540°`. L4: `540° ÷ 5 = 108°`, then 108° pops on all 5 corners. Diagonals fade out at the end.
### sol1-split
- L1: zoom ~1.6x on A, 108° arc (E to B). L2: violet 90° wedge (GAB) and teal 18° wedge (EAG); `108° − 90° = 18°`. L3: ring on A (18°), then arrow to the amber `?` at E.
### sol1-iso
- L1: AE glows teal, AG violet. L2: AB glows; one tick each on AE, AB, AG; `AE = AB = AG`. L3: triangle AEG fills; equal `?` arcs at E and G, tag "isosceles".
- L4: `180° − 18° = 162°`. L5: `162° ÷ 2 =` with an EMPTY box. L6: box fills `81°`, arcs at E and G show 81°, chip 81° goes green (chime at line end).
### sol2 (chapter "Solution 2: test the choices")
- L1: chips move up; triangle AEG with 18° at A and `x`, `x`. L2: template `x + x + 18° = 180°`. L3: `72° + 72° + 18° = 162°`, red "too small". L4: `78° + 78° + 18° = 174°`, red "too small". L5: `81° + 81° + 18° = 180°`, green tick. L6: "When?" pill, no new numbers.
### traps (one red card per wrong choice, headed by its value)
- 18 (L1): angle EAG glows at A, "right angle, wrong corner".
- 72 (L2–L3): red `180° − 108° = 72°`; the turn arrow outside corner B (extension of AB) labelled 72°, far from triangle AEG.
- 78 (L4): `78° + 78° + 18° = 174°`, "6° short" (no invented slip: the bank gives none).
- 99 (L5–L6): red `180° − 81° = 99°`, then `99° + 99° = 198°`, "more than 180°".
### variant, try2 (Countdown 5), variant-answer
Hexagon ABCDEF, square ABGH inside, segment FH, amber arc at F. Right half, off-scale: A (1281, 780), B (1559, 780), C (1699, 500), D (1559, 220), E (1281, 220), F (1141, 500), G (1559, 457), H (1281, 457). Question text on the left; no angle values before variant-answer.
L1: diagonals from A, 4 triangles, `4 × 180° = 720°`. L2: `720° ÷ 6 = 120°`. L3: at A `120° − 90° = 30°`. L4: ticks AF, AH; `180° − 30° = 150°`, `150° ÷ 2 =` empty box. L5: `75°` (chime).
### recap
L1: card "108° − 90°" at a shared corner. L2: card "equal sides → equal base angles". L3: `<SignOff … text="Keep looking closely!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"How Wide?"** (last word red). The shared figure, big, with `?` on the target arc. No angle values, no ticks, no chips, no helper line.
