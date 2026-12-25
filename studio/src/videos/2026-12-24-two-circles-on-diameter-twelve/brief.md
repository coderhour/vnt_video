# Build brief: 2026-12-24-two-circles-on-diameter-twelve

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_mixed_template:c1-820`.
Answer **4** (choice C, index 2). Variant (AB = 16, shaded 30π) answer **6**. NEAR `2026-10-30-nested-circles-ring` / `2026-11-30-arbelos-tangent-circle` (nothing reused).

Prompt (verbatim): "Point \(C\) is on diameter \(AB\) of a circle, with \(AB = 12\) and \(AC < CB\). Circles with diameters \(AC\) and \(CB\) are drawn inside the big circle, as shown (not drawn to scale). The shaded region has area \(16\pi\). What is \(AC\)?"
Choices A to E: 2, 3, 4, 5, 6.

## Figure (OFF scale until the pause)
Bank proportions: AB = 240, AC = 60, CB = 180. A ruler reads AC = 3, a wrong choice; verify.py asserts it. Labels A, C, B, "12" on AB, note "not drawn to scale". Shade the big circle minus both small ones.
At 3× scale: AB = 720 px, small circles 180 and 540 px across.
From sol1 L7 on, morph to true scale: AC : CB = 4 : 8 (radii 2 and 4, small circles 240 and 480 px across when AB = 720). Drop the "not drawn to scale" note then.

## Scenes
- intro: big circle, the two inner circles roll in; "?" on the smaller one's diameter.
- question: L2 AB with 12; L3 C with "AC < CB"; L4 the circles draw; L5 shading, "16π"; L6 choices.
- asked: L1 the note pulses. L2 radius = half of diameter on a neutral circle, no number.
- sol1: L1 radius 6. L2 36π. L3 36π − 16π = 20π on the two small circles. L4 r + s = 6. L5 r² + s² = 20. L6-L8 list table: 1, 5 → 26; 2, 4 → 20 ✓; 3, 3 → 18.
- sol1-answer: L1 a slider moves C toward the middle and the total falls. L2 radius 2 marked. L3 diameter drawn, empty box. L4 4, chip C.
- sol2: square of side r + s cut in four. Side 6, area 36; tiles r², s² tinted together (20), rectangles rs + rs (16), each 8; then 2 and 4.
- traps: L1 rows: r × s = 8; AC = 2r, CB = 2s; AC × CB = 4 × 8 = 32. A radius 2 against diameter 4. B ruler on the off-scale picture reading 3, 3 × 9 = 27. D 5 × 7 = 35. E C at the center, equal circles.
- variant: same off-scale figure (AC : CB = 1 : 3, a ruler would read 4), note "not drawn to scale", labels 16 and 30π. variant-answer: 64π, 34π, 3 and 5 → 9 + 25, then 6 on L5 with the figure at true scale (6 : 10).

## Not before
20π: sol1 L3. The pair 2, 4: sol1 L7. AC = 4: sol1-answer L4. True-scale figure: sol1 L7. Variant 34π: L2; 3, 5: L3; 6: L5.

## Thumb
Hook "16π Left Over" with the off-scale figure and "?" on AC. No radii, no 4.

## Global rules
- Caption line numbers are 1-based in each scene. Shown == said: a number appears when it is spoken, not before.
- Numbers at least 48 px, one step per row, no chained equations. Trap cards red `#ef4343`, correct green `#21c45d`.
- Full prompt + choice row on screen by about 8 s and kept through `try1` (countdown 5 s). `try2`: only the variant question, countdown 5 s.
- Reveal chimes land at the END of the reveal line. `recap` last line = `<SignOff>` with that line's last sentence.
