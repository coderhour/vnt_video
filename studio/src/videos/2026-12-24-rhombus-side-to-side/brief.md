# Brief: 2026-12-24-rhombus-side-to-side (NEAR; nearest 2026-12-01-rhombus-diagonal-sum, same shape, other question)
Question `amc_practice_amc8_geometry_template:c1-341`. Answer **C, 24** (index 2). Variant answer **120/13**.

Prompt (verbatim): "A rhombus has diagonals of length \(30\) and \(40\). What is the distance between two opposite sides of the rhombus?"
Choices: A 12, B 20, C 24, D 25, E 30.

## Figures
- **Before the pause (off-scale):** diagonals 440 px (label 30, vertical) and 800 px (label 40, horizontal), so half diagonals 220 / 400. No right-angle mark, no half ticks.
  Against either label the gap between sides reads near 26 or 19 (nearest choices 25 and 20). Checked in verify.py.
- **From sol1-side:** morph to true scale, 18 px per unit: half diagonals 270 (15) and 360 (20), side 450 (25). Tag "drawn to scale".
- **Lying on a side (sol1-slide), 18 px per unit, y up:** corners (0,0), (25,0), (32,24), (7,24). Cut along x = 7: triangle (0,0), (7,0), (7,24) slides 25 to the right. Never label the 7.
- Colours: diagonals purple #7b61ff, distance green #0cc281, side orange, traps #ef4343.

## Not on screen before
- 24 as a distance, or C marked: answer L2 (before that only a plain chip). Label the green distance "?".
- 15, 20 as legs: sol1-side L3. 25 as a side: sol1-side L4. 1200: sol1-area L1. 600: sol1-area L3. 12 as a height: sol2 L3.
- Variant: 5, 12, 13: variant-answer L1. 120: L2. 120/13: L4.

## Scenes (lines 1-based)
1. **intro**: off-scale rhombus, both diagonals drawn with labels 30 and 40; two opposite sides glow.
2. **question**: L2 figure and labels; L3 the two opposite sides glow, green "?" arrow between them; L4 chips A to E.
3. **asked**: L1 equal ticks on the four sides, parallel arrows. L2 the green segment lands at right angles on both sides.
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-side**: L1 half ticks and right-angle mark. L2 four triangles tint. L3 labels 15, 20 on one. L4 `3-4-5 × 5 = 15-20-25`. L5 25 on all four sides.
6. **sol1-area**: L1 box 30 by 40 round the rhombus, `30 × 40 = 1200`. L2 box splits into four 15 by 20 rectangles, half of each filled. L3 `1200 ÷ 2 = 600`.
7. **sol1-slide**: L1 rhombus turns to lie on a side, cut, slide. L2 rectangle, labels 25 and "?". L3 `25 × ? = 600`. L4 `4 × 25 = 100`, then `6 × 100 = 600`; do not write 6 × 4.
8. **answer**: L2 "24 units" green, chime at line end. L3 chip C ticked.
9. **sol2**: L1 one quarter triangle, `15 × 20 ÷ 2 = 150`. L2 it turns so 25 is the base, height h from the right angle. L3 `25h ÷ 2 = 150`, `25h = 300`, `h = 12`.
   L4 back in the rhombus: the height runs from the center to a side, a second one to the opposite side, in one straight line. L5 `12 + 12 = 24`. L6 tip card.
10. **traps**: L1 A, center to side only. L2 D, a slanted side next to the straight-across segment. L3 E, the 30 diagonal. L4 B, center to corner, 20.
11. **variant**: rhombus off-scale (half diagonals 200 / 340 px), labels 10 and 24. No choices.
12. **try2**: Countdown 5.
13. **variant-answer**: L1 triangle 5-12-13. L2 `10 × 24 ÷ 2 = 120`. L3 `13 × ? = 120`. L4 `\dfrac{120}{13}` green, chime at line end. L5 `9 < 120/13 < 13`.
14. **recap**: L1 two cards, `area = half of 30 × 40` and `area = side × distance`. L2 SignOff "Keep measuring!".

## Traps in one line each
A 12: center to one side only. B 20: half the 40 diagonal. D 25: the side (bank). E 30: a whole diagonal (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"How Wide?"** ("Wide?" red). Off-scale rhombus, diagonals 30 and 40, green arrow "?" between two sides. No 24, no 25, no box.
