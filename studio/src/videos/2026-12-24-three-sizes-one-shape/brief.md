# Brief: 2026-12-24-three-sizes-one-shape (NEAR; nearest 2026-11-19-rectangle-three-triangles, only stock lines borrowed)
Question `amc_practice_amc8_geometry_template:c1-672`. Answer **C, 25** (index 2). Variant answer **121**.

Prompt (verbatim): Three triangles all have the same shape. Their areas are 4, 9 and x. The shortest side of the third triangle is as long as the shortest sides of the other two put together. What is x?
Choices: A 13, B 16, C 25, D 36, E 169.

## Figure
- One scalene shape for all three (sides 5 : 6 : 7), the SHORTEST side at the bottom, coloured orange. Areas written inside: 4, 9, x.
- With base (0,0)–(5,0), left side 6 and right side 7, the top corner is at (1.2, 5.88).
- **Before the pause: OFF-scale**, shortest sides drawn 2.4 : 2.7 : 5.1 (the third really is the other two end to end), tag "not to scale". Measuring gives about 18 or 32, nearest B or D.
- From sol1-scale 5 on: true sides 2 : 3 : 5 (e.g. 60 px per step: 120, 180, 300 px).
- Colours: triangle 1 green #0cc281, triangle 2 purple #7b61ff, triangle 3 blue-grey, shortest sides orange, traps #ef4343.

## Must not be on screen early
- "2 steps", "3 steps" before sol1-add 1; 5 before sol1-add 2; no tiny-triangle grid before sol2; 25 / choice C marked before sol1-add 5.
- Variant: 4, 7, 11 not before variant-answer 1, 2, 3; 121 before variant-answer 4.

## Scenes (new drawings)
1. **intro**: three triangles pop in, small to large. No numbers.
2. **question**: line 2 the three in a row; line 3 labels 4, 9, x; line 4 the two orange short sides slide down end to end; line 5 the third one's short side lines up under them; line 6 choice row A–E.
3. **asked**: line 1 triangle 1 grows into triangle 2's outline. Line 2 two chips, "4, 9, x: areas" and "clue: sides" (no arrow between them: turning areas into sides is the method).
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-scale**: line 1 a plain triangle. Line 2 it doubles, "×2 wide, ×2 tall". Line 3 `2 × 2 = 4`, then `3 × 3 = 9`. Line 4 tiny triangle, area 1. Line 5 tiny → area 4 (×2), tiny → area 9 (×3), true scale now.
6. **sol1-add**: line 1 tiny shortest side = 1 step, tick marks 2 and 3 on the other two. Line 2 segments join, `2 + 3 = 5`. Line 3 tiny → third, ×5. Line 4 `x = 5 × 5 =`. Line 5 25, choice C green.
7. **sol2**: line 1 the tiny copies start to fill triangle 1 (lines parallel to the sides, every other copy turned half a turn). Line 2 three rows light up from the top: 1, 3, 5. Line 3 triangle 1 `1 + 3 = 4`, triangle 2 `1 + 3 + 5 = 9`. Line 4 triangle 3 fills five rows, 1, 3, 5, 7, 9. Line 5 `1 + 3 + 5 + 7 + 9 = x` ✓.
8. **traps**: 1 (A) `4 + 9 = 13` ✗ "areas". 2–3 (D) `2 × 3 = 6, 6 × 6 = 36` ✗, "together = add". 4–5 (E) `(4 + 9)² = 169` ✗. 6 (B) `4 × 4 = 16`, a 4-step bar under the 2 + 3 bar, too short.
9. **variant**: three triangles, areas 16, 49, "?"; OFF-scale short sides 4.8 : 6 : 10.8, "not to scale".
10. **try2**: Countdown 5, variant stays.
11. **variant-answer**: true 4 : 7 : 11. Line 1 `16 = 4 × 4`. Line 2 `49 = 7 × 7`. Line 3 `4 + 7 = 11`, `11 × 11 =`. Line 4 121. Line 5 `16 + 49 = 65` ✗.
12. **recap**: line 1 "sides × k → area × k × k". Line 2 flow "area → √ → add sides → square", SignOff "See you next time!".

## Traps in one line each
A = areas added; B = side 4, but 2 + 3 = 5 (no natural slip); D = sides multiplied, then squared; E = areas added, then squared.

## Thumb
Hook "What Is x?" ("x?" red). The three off-scale triangles with 4, 9, x and orange shortest sides. No steps, no grid.
