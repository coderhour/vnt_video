# Brief: 2026-12-24-circle-on-diamond-rug (NEAR; nearest video 2026-12-22-square-in-hexagon is unrelated)
Question `amc_practice_amc8_mixed_template:c1-767`. Answer **B, 12** (index 1). Variant answer **156** square inches.
Sibling: `2026-12-24-rhombus-side-to-side` (same rhombus, asks for the distance 24). Its true-scale rhombus and cut-and-slide drawing can be shared.

Prompt (verbatim): "A rug is a rhombus with diagonals of \(30\) and \(40\) inches. What is the radius, in inches, of the largest circle that fits on the rug?"
Choices: A 10, B 12, C 15, D 20, E 24.

## Figures
- **Before the pause (off-scale):** rug with half diagonals 198 px (vertical, diagonal label 30) and 440 px (horizontal, label 40). The circle is a small dashed one (radius about 90 px) that
  pulses with "?" and never touches a side. Even a snug circle would read near 14 or 8 (nearest choices 15 and 10). Checked in verify.py.
- **From sol1-grow:** true scale, 18 px per unit: half diagonals 270 / 360 px, snug circle radius 216 px. The circle touches each side at a right angle to the radius.
- Rug fill warm with a woven border (flat, no words on it). Radius green #0cc281, diagonals purple #7b61ff, side orange, traps #ef4343.

## Not on screen before
- 12 as a radius, or B marked: answer L2. The radius is labelled "r" until then.
- 15, 20 as legs: sol1-side L2. 25: sol1-side L4. 300: sol1-area L3. 24 as a distance: sol2 L4.
- Variant: 12 (diameter): variant-answer L1. 156: L3. 78: L4.

## Scenes (lines 1-based)
1. **intro**: the rug, the dashed circle pulses.
2. **question**: L2 diagonals draw, labels 30 and 40; L3 dashed circle with radius "?"; L4 chips A to E.
3. **asked**: L1 a circle slides over an edge, red flash, back on. L2 radius from center to rim.
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-grow**: L1 circle at the crossing point grows. L2 stops at all four sides, four touch dots. L3 the circle nudges sideways and would cross a side; two opposite sides glow.
   L4 diameter from side to side. L5 one radius to a side, right-angle mark, label r.
6. **sol1-side**: L1 half ticks, right-angle mark. L2 one quarter lifts out, 15 and 20. L3 `15² + 20² = 225 + 400 = 625`. L4 `625 = 25²`, side 25.
7. **sol1-area**: L1 `15 × 20 ÷ 2`. L2 the triangle turns, base 25, height r, `25 × r ÷ 2`. L3 `25 × r = 300`.
8. **answer**: L1 `300 ÷ 25 =`. L2 "12 inches" green, chime at line end. L3 chip B ticked.
9. **sol2**: L1 the four quarters light up one by one, `15 × 20 ÷ 2 = 150`, `4 × 150 = 600`. L2 cut and slide (corners (0,0), (25,0), (32,24), (7,24); triangle left of x = 7 moves 25). L3 labels 25 and "?".
   L4 `600 ÷ 25 = 24`, then `24 ÷ 2 = 12`, circle back in. L5 tip card.
10. **traps**: L1 E, the diameter. L2 C, circle radius 15 reaches the two near corners, overhang red. L3 D, circle radius 20 (reaches the far corners), overhang red. L4 A, circle radius 10, gap 2 all four sides.
11. **variant**: rhombus with a snug circle, side 13, radius 6. Draw off-scale (side : radius about 13 : 5). No choices, no diagonals.
12. **try2**: Countdown 5.
13. **variant-answer**: L1 diameter 12 side to side. L2 `13 × 12`. L3 "156 square inches" green, chime at line end. L4 `13 × 6 = 78` red.
    True shape if drawn to scale: half diagonals 3√13 and 2√13 (never written on screen).
14. **recap**: L1 snug circle, diameter equals the gap. L2 SignOff "See you at the next puzzle!".

## Traps in one line each
A 10: fits, but 2 inches of room are left at every side. C 15: half the 30 diagonal (bank). D 20: half the 40 diagonal. E 24: diameter (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"Will It Fit?"** ("Fit?" red). Rug with 30 and 40 on the diagonals and a dashed circle too big for it. No 12, no 24, no side length.
