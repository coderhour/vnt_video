# Brief: 2026-12-24-leg-twelve-stretched (NEAR; nearest 2026-12-01-whole-bisector-120 is unrelated)
Question `amc_practice_amc8_geometry_template:c1-433`. Answer **E, 37** (index 4). Variant answer **41**.
Sibling: `2026-12-24-leg-24-triangles` (counts the triangles with a leg of 24); its leg-setup scene is close to sol1-setup here.

Prompt (verbatim): "A right triangle has whole-number side lengths, and one leg is \(12\). What is the largest possible length of its hypotenuse?"
Choices: A 13, B 15, C 20, D 35, E 37.
All whole triangles with a leg of 12: 5-12-13, 9-12-15, 12-16-20, 12-35-37.

## Figures
- **Before the pause (off-scale):** generic right triangle, legs 240 px vertical (label 12) and 300 px across, no other label but "?" on the hypotenuse.
  Read against the 12, the hypotenuse is about 19 (nearest choice 20). In intro the far corner slides right and back; end on 300 px, never stop at 700 px.
- True triangle (after the answer), 20 px per unit: legs 240 and 700 px, hypotenuse 740 px.
- Colours: leg 12 orange, b green #0cc281, c purple #7b61ff, traps #ef4343.

## Not on screen before
- 37, 35 (other than plain chips), or E marked: 37 at answer L2, 35 at answer L4. `74 ÷ 2` may show at sol1-pairs L5, without its result.
- 144: sol1-setup L3. The pairs: sol1-pairs L4 and L5.
- Variant: 81 before variant-answer L1; 82 before L2; 41 before L3; 40 before L4.

## Scenes (lines 1-based)
1. **intro**: leg 12 stands still, the far corner slides, the longest side stretches.
2. **question**: L2 triangle with 12; L3 "?" on the hypotenuse; L4 chips A to E.
3. **asked**: L1 legs glow, right-angle mark, then the hypotenuse. L2 tag "whole number" on both unknown sides.
4. **try1**: Countdown 5, question and figure stay.
5. **sol1-setup**: L1 labels b, c. L2 `12² + b² = c²`. L3 `c² − b² = 144`. L4 `c² − b² = (c − b)(c + b)`. L5 `c² + bc − bc − b²`, the two bc parts cross out. L6 `(c − b)(c + b) = 144`.
6. **sol1-pairs**: L1 `(c − b) + (c + b) = 2c`, the b's cross out. L2 "sum = 2c, so it must be even". L3 bars for a few pairs of product 144 (1 · 144, 2 · 72, 3 · 48, 12 · 12) with lengths only, no numbers.
   L4 `1 × 144`, `1 + 144 = 145` "odd" ✗. L5 `2 × 72`, `2 + 72 = 74` "even" ✓, `c = 74 ÷ 2`.
7. **answer**: L2 "37" green, chime at line end. L3 chip E ticked. L4 `72 − 37 = 35`, true triangle. L5 `35² = 1225`, `1225 + 144 = 1369 = 37²`.
8. **sol2**: L1 b² and c² as nested squares, the gap labelled 144. L2 step 1: gap "odd" ✗, 144 is even. L3 step 2: `(b + 2)² = b² + 4b + 4`, L-shaped gap 2b + 2b + 4.
   L4 `4b + 4 = 144`, `b = 35`, `c = 37`. L5 a wider L with the same area on a smaller square. L6 right triangle, leg 12 fixed, b shrinks and c shrinks with it. L7 tip card.
9. **traps**: L1 A 5-12-13. L2 B 9-12-15, C 12-16-20 (all to one scale, 12 upright). L3 the 12-35-37 triangle slides in behind, longest. L4 D: the leg 35 lit red, the hypotenuse green.
10. **variant**: generic triangle, leg 9, "?" on the hypotenuse, legs 220 × 280 px. No choices.
11. **try2**: Countdown 5.
12. **variant-answer**: L1 `9² = 81`, `1 × 81`. L2 `1 + 81 = 82` "even" ✓, `82 ÷ 2`. L3 "41" green, chime at line end. L4 `81 − 41 = 40`, triangle 9-40-41.
13. **recap**: L1 `leg² = (c − b)(c + b)`. L2 rule card "smallest factor, even sum", then SignOff "Happy solving!".

## Traps in one line each
A 13, B 15, C 20: real triangles with a leg of 12, but not the largest. D 35: the other leg (bank).

## Thumb
Chip "AMC 8 Practice". Hook **"Stretch It!"** (red). Upright leg 12 with a long dashed hypotenuse running off to "?". No 5-12-13, no 35, no 37.

## As built (differences from the plan above)
- Scene ids as in narration.json; `sol1-setup` L5 shows `c² + bc − bc − b²` then the two bc's crossed out, `= c² − b²`.
- sol1-pairs L3: four bars (1·144, 2·72, 3·48, 12·12; green + violet segments, lengths only), top bar boxed "start here"; they leave at L4.
- answer: chips on top, "37 units!" (L2), true triangle 12-35-37 at 20 px per unit left, three check rows right; chime + confetti at the end of L2.
- sol2: b² / c² nested squares with a 144 gap (thin L at step 1, 2b + 2b + 4 strips at step 2), second wider-gap pair of equal gap area at L5, then a triangle with leg 12 where b and c shrink, tip card "step of 1 ✗, step of 2 ✓".
- asked: question card and chips stay on top, figure below as in question; no "b" yet.
- traps: 12-upright triangles at 12 px per unit (13, 15, 20 fade in with their lines, 12-35-37 slides in), D lights the leg 35 red and the hypotenuse green.
- intro: far corner slides from 300 px out to 560 px and back to 300 (hypotenuse reads at most about 30 against the 12).
