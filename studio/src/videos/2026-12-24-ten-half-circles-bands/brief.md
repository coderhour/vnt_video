# Build brief: 2026-12-24-ten-half-circles-bands

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_geometry_template:c1-768`.
Answer **55π/2** (choice C, index 2). Variant (radii 1 to 8) answer **18π**. NEAR `2026-11-29-circle-in-the-gap` (unrelated, nothing reused).

Prompt (verbatim): "Ten half circles have the same center and radii \(1, 2, 3, \dots, 10\). The bands between them are shaded in turn, starting with the outer band, as shown. What is the total shaded area?"
Choices A to E: 45π/2, 25π, 55π/2, 50π, 55π.

## Figure
Bank figure: ten half circles on one base line, equal steps, base marked 1, 2, 3 and 10. Shade 10-9, 8-7, 6-5, 4-3, 2-1; radius-1 half disk white.
Equal spacing is given in the question (radii 1, 2, 3, …), and the answer is an area, so a to-scale drawing gives no ruler shortcut.
Use about 80 px per unit at full size (width 1600, height 800), about 50 px per unit beside text. Show no area number before `try1`.

## Scenes
- intro: the arcs draw from the inside out like a rainbow, then the shading drops in.
- question: L1 name; L2-L4 prompt with base labels; L4 shading pulses band by band from outside; L5 the shaded total gets a "?", L6 choice chips.
- asked: L1 tags "shaded / white" step inward, the smallest half disk outlined "white". L2 counters 5 and 5.
- sol1-band: L1 lift the outer band out. L2 half-circle formula ½πr². L3 radii 9 and 10 marked. L4 100 − 81 = 19. L5 "½ · 19π".
- sol1-all: L1-L4 each band lights and its row appears: 64 − 49 = 15, 36 − 25 = 11, then 7, then 3. L5 the sum 55 in a box. L6 "½ × 55 × π" may show only an empty result box. L7 55π/2, chip C.
- sol2: L1 five pairs coloured (10-9 with 9-8, …, 2-1 with the half disk). L2 81 − 64 = 17. L3 "+2 → +π". L4 the ladder 19, 17, 15, 13, 11, 9, 7, 5, 3, 1. L5 "5 pairs: +5π". L6 whole 50π. L7-L8 bar of length 50π split 45π + 5π, then 45π halved.
- traps: A white pieces glow (45π/2). B bar cut in the middle (25π), L3 the pairs show shaded longer. D whole half disk (50π). E mirror image completes full circles (55π).
- variant: same picture with 8 half circles, base marked 1, 2, 3, 8. variant-answer: 15, 11, 7, 3 → 36 → ½ → 18π (L4 only).
- recap: rule row "half band = ½ π (R² − r²)".

## Not before
55 or 55π/2 as a result: sol1-all L5 / L7 (in the choice row only until then). "White = 45π/2": sol2 L8. 36: variant-answer L2. 18π: variant-answer L4.

## Thumb
Hook "Gray or White?" with the ten shaded half circles, no areas, no choices.

## Global rules
- Caption line numbers are 1-based in each scene. Shown == said: a number appears when it is spoken, not before.
- Numbers at least 48 px, one step per row, no chained equations. Trap cards red `#ef4343`, correct green `#21c45d`.
- Full prompt + choice row on screen by about 8 s and kept through `try1` (countdown 5 s). `try2`: only the variant question, countdown 5 s.
- Reveal chimes land at the END of the reveal line. `recap` last line = `<SignOff>` with that line's last sentence.
