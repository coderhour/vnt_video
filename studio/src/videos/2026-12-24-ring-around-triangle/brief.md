# Brief: 2026-12-24-ring-around-triangle (NEAR; nearest 2026-11-19-two-circles-right-triangle, only stock lines borrowed)
Question `amc_practice_amc8_geometry_template:c1-809`. Answer **C, 36π** (index 2). Variant answer **25π**.

Prompt (verbatim): An equilateral triangle has side 12. One circle passes through its three corners, and a smaller circle fits inside it, touching all three sides. What is the area of the shaded ring between the two circles?
Choices: A 9π, B 12π, C 36π, D 48π, E 144π.

## Figure (from the bank SVG)
- Center O. Big circle radius 2k, small circle radius k (k = 170 px → 340 / 170). Triangle corners at 90°, 210°, 330° on the big circle; bottom side touches the small circle at M, straight below O. Side = 2k√3 ≈ 589 px.
- Ring grey-green fill, small circle white, triangle outline on top. Label 12 under the bottom side.
- The shape is fixed by the question (an equilateral triangle forces both circles), so it can't be drawn off-scale. No radius is drawn and no other length labelled before the pause.
- Colours: big radius purple #7b61ff, small radius green #0cc281, half side orange, traps #ef4343.

## Must not be on screen early
- Any radius, center dot, right triangle or "6" before sol1-triangle. "2r" before sol1-double 4. 12π / 48π before sol1-area 4. 36π / choice C marked before sol1-area 6.
- sol2: "6²" before line 2. Variant: "5" before variant-answer 1, 25π before variant-answer 4.

## Scenes (new drawings)
1. **intro**: figure from frame 0, ring shading sweeps round once. No numbers.
2. **question**: line 2 triangle + 12; line 3 big circle draws, then small circle draws; line 4 ring shades, choice row A–E.
3. **asked**: line 1 big disk − small disk = ring as three little icons. Line 2 chips "big radius?" "small radius?" (no lines in the figure).
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-triangle**: line 1 dot O. Line 2 OM green with a right-angle mark at M. Line 3 mirror line through O and the top corner, then 6 | 6 under the bottom side. Line 4 OB purple to the bottom right corner B; right triangle OMB fills.
6. **sol1-double**: line 1 60° arc at B, then OB splits it, 30° in triangle OMB. Line 2 triangle OMB flips over MB (to O' below the side), second 30° arc. Line 3 triangle OBO' outlined: BO = BO', 60° at B, "equilateral". Line 4 OO' = r + r beside OB: "big radius = 2 × small radius".
7. **sol1-area**: line 1 labels r, 2r, 6 on OMB. Line 2 `r² + 6² = 4r²`. Line 3 `3r² = 36`, `r² = 12`. Line 4 small disk "12π", big disk "4 × 12π = 48π". Line 5 `48π − 12π =`. Line 6 36π, choice C green, ring pulses.
8. **sol2**: clean figure with OMB; R and r labels. Line 2 `R² − r² = 6²`. Line 3 `ring = πR² − πr²`. Line 4 `= π(R² − r²) = π × 6²` ✓. Line 5 tip card "Only want the ring? Use half the side."
9. **traps**: 1 (B) small disk red "12π = the hole". 2 (D) big disk red without the hole. 3–4 (E) `π × 12²` ✗, then the 12 shrinks to the 6 on OMB. 5 (A) 6 halves to 3, `π × 3²` ✗; the 6 is already half of the side.
10. **variant**: regular hexagon, circle through the corners, circle touching the sides, ring shaded, one side labelled 10. No radii. (Big radius : small radius = 2 : √3.)
11. **try2**: Countdown 5, variant stays.
12. **variant-answer**: line 1 touch point in the middle of the labelled side, 5 | 5. Line 2 right triangle fills. Line 3 `R² − r² = 5² = 25`. Line 4 25π. Line 5 the 5 | 5 side glows, the other sides fade.
13. **recap**: line 1 two circles with a shared center and a line across the big one touching the small one. Line 2 half the line lights up, `ring = π × (half the line)²`. Line 3 SignOff "Keep exploring!".

## Traps in one line each
A = π(6 ÷ 2)² (halved twice); B = small circle; D = big circle; E = π × 12² (whole side, not half).

## Thumb
Hook "Only a 12?" ("12?" red). The bank figure with the ring shaded and 12 below. No radius, no center dot, no right triangle, no 6.
