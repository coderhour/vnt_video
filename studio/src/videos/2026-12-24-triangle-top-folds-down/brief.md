# Brief: 2026-12-24-triangle-top-folds-down (NEAR; nearest 2026-10-31-bisector-parallel is unrelated, only stock lines borrowed)
Question `amc_practice_amc8_geometry_template:c1-957`. Answer **B, 48** (index 1). Variant answer **68**.

Prompt (verbatim): A paper triangle has base 12 and height 12. It is folded along the dashed line, which is parallel to the base and 4 above it, so the top part folds down over the base. What is the area of the folded shape?
Choices: A 40, B 48, C 56, D 64, E 72.

## Figure (from the bank SVG; maths units, y up)
- Triangle (0,0), (12,0), top corner (5,12). Fold line y = 4, from (5/3, 4) to (29/3, 4). Height dashed at x = 5, labels 12 (base), 12 (height), 4 (below the line).
- Folded flap: (5/3, 4), (29/3, 4), tip (5, −4). It crosses the base at x = 10/3 and x = 22/3 (width 4).
- **Before the pause: OFF-scale**, base : height drawn 6 : 5 (e.g. 600 x 500 px, line at one third of the drawn height), tag "not to scale". Reading with the base gives 40, with the heights 57.6 (nearest C).
- From sol1-pieces on: true shape, about 45 px per unit; leave 4 units free below the base for the tip.
- Colours: paper front green tint, flap back purple tint, overlap darker, tip orange, traps #ef4343.

## Must not be on screen early
- No folded picture before the pause: show the fold only as a dashed line and a curved arrow. No tip below the base before sol1-tip 1.
- 8 (flap) before sol1-pieces 2, 72 before sol1-pieces 1, 40 before sol1-pieces 6. 48 / choice B marked before sol1-tip 6.
- Variant: no folded picture before variant-answer 4, 68 before variant-answer 6.

## Scenes (new drawings)
1. **intro**: the triangle with the dashed line, a curved arrow hints the fold. No numbers.
2. **question**: line 2 labels base 12, height 12; line 3 dashed line + 4; line 4 arrow over the top part; line 5 choice row A–E.
3. **asked**: line 1 chip "area covered on the table". Line 2 icon: two overlapping squares, the overlap outlined once ("2 layers, count once").
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-pieces**: line 1 `½ × 12 × 12 = 72`. Line 2 height splits 12 = 4 + 8. Line 3 flap and whole triangle side by side, same shape. Line 4 base 8 on the fold line. Line 5 `½ × 8 × 8 = 32` in the flap. Line 6 `72 − 32 = 40` in the bottom piece.
6. **sol1-tip**: line 1 the flap flips down over the line (scaleY 1 → −1 about y = 4), brackets 8 and 4. Line 2 bracket 4 below the base. Line 3 tip: 4 tall, 4 wide, `½ × 4 × 4 = 8`. Line 4 arrows: flap edges go in, paper edges go out. Line 5 `40 + 8 =`. Line 6 48, choice B green, outline of the folded shape pulses.
7. **sol2**: line 1 72 with the double layer hatched. Line 2 trapezoid labels 8, 4, height 4. Line 3 `(8 + 4) ÷ 2 = 6`, `6 × 4 = 24`. Line 4 "2 layers → count 1". Line 5 `72 − 24` ✓.
8. **traps**: 1 (A) bottom piece only, the tip flashes. 2–3 (D) `72 − 8` ✗, tip visible, then the hatched part fades as "hidden". 4 (E) unfolded triangle. 5–6 (C) `72 − 16` ✗; the flap cut into 4 equal small copies, the tip is 1 of 4 (heights halved, widths halved).
9. **variant**: triangle base 20, height 10, top corner at x = 8, dashed line 4 up; OFF-scale (draw base : height = 3 : 2), "not to scale".
10. **try2**: Countdown 5, variant stays.
11. **variant-answer**: true shape. Line 1 `½ × 20 × 10 = 100`. Line 2 "base = 2 × height". Line 3 flap 6 tall, 12 wide, 36; bottom `100 − 36 = 64`. Line 4 fold: tip 2 tall, 4 wide, 4. Line 5 `64 + 4 =`. Line 6 68.
12. **recap**: line 1 folded shape with the double layer hatched. Line 2 `folded = whole − overlap`, SignOff "Happy folding!".

## Traps in one line each
A = bottom piece only; C = 72 − half the flap (16); D = 72 − tip (8); E = the unfolded triangle.

## Thumb
Hook "Flip the Top!" ("Top!" red). Unfolded off-scale triangle, dashed line, curved arrow, labels 12, 12, 4. No tip, no folded picture.
