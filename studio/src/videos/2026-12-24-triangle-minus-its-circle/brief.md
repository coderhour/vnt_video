# Brief: 2026-12-24-triangle-minus-its-circle (script only; Composition not built yet)
Question `amc_practice_amc8_mock_test_template:c2-536` (Level 4). Answer **210 − 36π** (choice B, index 1). Variant (legs 30, 40) answer **600 − 100π**.
Prompt (verbatim): "A circle fits inside a right triangle with legs \(20\) and \(21\), touching all three sides. What is the area of the part of the triangle outside the circle?"
Choices A–E, in order: 210 - 49π, 210 - 36π, 210 - 25π, 210 - 16π, 420 - 36π.
Parent: `2026-11-19-two-circles-right-triangle` (NEAR: borrow its three-slices and touch-point drawings, with the numbers below). No outer circle here.
`narration.json` + `verify.py` are the contract. Lines are 1-based per scene. Text ≥ 48 px, KaTeX ≥ 56 px, stage above y 860, equation panel x 980–1880, one idea per row.

## Colours
triangle fill (the part wanted) amber, light; circle green #0cc281, WHITE inside when "cut out"; slices blue / violet / amber tints; traps red #ef4343.

## Figures
- **Q, OFF-scale** (intro, question, asked, try1): right angle bottom-left, 900 px across (label 21), 540 px up (label 20). Circle radius 195.2 px, centre
  195.2 px from both legs. The long side has no label. A ruler on the labels gives radius 4.6 or 7.2, never nearest 6 (verify.py).
- **S, true scale** (from sol1-sides L1): 21 across, 20 up, 28 px per unit: 588 × 560. Centre (6, 6), radius 6. Touch points (6, 0), (0, 6), and
  (6 + 6·20/29, 6 + 6·21/29) ≈ (10.14, 10.34) on the long side.
- **V, OFF-scale** (variant, try2): 900 across (label 40), 450 up (label 30), circle radius 171.9 px.
- **V true** (variant-answer): 40 across, 30 up, 17 px per unit (680 × 510), centre (10, 10), radius 10, long side 50.

## Never before it is spoken
29 before sol1-sides L4; radius 6 before sol1-slices L5; no slices or radii drawn before the solution; ✓ on B only at sol1-answer L3.
Variant: long side 50, radius 10, 600 − 100π not before variant-answer L2, L3, L5.

## Scenes
- **intro**: figure Q; the circle lifts out like a paper disc and drops back, leaving the amber rest; "?".
- **question** L1 legs pulse. L2 circle. L3 amber part pulses, prompt card on the right. L4–L5 the five choices pulse as read. L6 name line.
- **asked** L1 "triangle − circle". L2 chips "legs 20, 21 → area", "circle: radius = ?".
- **try1** pause card, countdown 5.
- **sol1-sides** L1 morph Q → S, the 20 × 21 rectangle ghosted. L2 "20 × 21 = 420", "420 ÷ 2 = 210". L3 "20² = 400", "21² = 441". L4 "841 = 29²", label 29.
- **sol1-slices** L1 three slices. L2 three radii with right-angle marks. L3 "slice = ½ × base × r", the bases light up around the edge.
  L4 "20 + 21 + 29 = 70", "70 ÷ 2 = 35". L5 "35 × r = 210", "r = 6".
- **sol1-answer** L1 "π × 6 × 6 = 36π". L2 circle lifts out, "210 − 36π = ?" must NOT be shown: show only "triangle − circle". L3 "210 − 36π", B ✓, chime.
- **sol2** L1–L2 zoom on the corner, little square, both pieces r. L3 equal colour pairs from the other two corners. L4 leg pieces 14 and 15 slide onto the long
  side (colours only, don't label 14 and 15). L5 "20 + 21 = 41", "41 − 29 = 12", "2 radii = 12", "r = 6". L6 when-to-use pill.
- **traps** E (L1–L2; bank note: the triangle's area doubled): rectangle red, half of it greyed. L3 heading "test: 35 × r must be 210".
  Table, one row per line: A r = 7 → 245 (L4), C r = 5 → 175 (L5), D r = 4 → 140 (L6); L7 r = 6 → 210 ✓. The bank gives no slip for A, C, D: don't invent one.
- **variant** figure V + card, no choices. **try2** countdown 5.
- **variant-answer** L1 "30 × 40 ÷ 2 = 600". L2 "30² + 40² = 2500 = 50²". L3 "30 + 40 = 70", "70 − 50 = 20", "r = 10". L4 "10 × 10 = 100", "circle = 100π". L5 result, chime.
- **recap** L1 three slices with equal heights r. L2 "area = r × half the perimeter". L3 SignOff "Happy slicing!".

## Thumb
Hook "Cut It Out" + figure Q with the disc half lifted, labels 20 and 21. No slices, no radius, no choice, no pi expression.
