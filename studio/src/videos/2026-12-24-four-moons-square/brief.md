# Brief: 2026-12-24-four-moons-square (script only; Composition not built yet)
Question `amc_practice_amc8_mixed_template:c1-723` (Level 4). Answer **36** (choice C, index 2). Variant (12 by 16 rectangle) answer **192**.
Prompt (verbatim): "A square with side \(6\) has its corners on a circle. A semicircle is drawn outward on each side of the square. What is the total area of the four shaded crescents outside the circle?"
Choices: A 9, B 18, C 36, D 54, E 72.
Relation: NEAR (no parent scenes to copy; nearest is `2026-10-30-half-circle-petals`: half circles drawn INWARD, another problem). Lines are 1-based per scene. Text >= 48 px, KaTeX >= 56 px, stage y < 860.
Every number spoken is on screen at that moment, and nothing else. Badge "AMC 8-style · Level 4". Traps in red #ef4343, correct in green #0cc281.

Colours: crescents violet #7b61ff, square green #0cc281, caps amber #f59f0a, circle outline dark.

## Figures
- **Figure M** = the bank SVG geometry x 2.3: square (90,90)-(210,210), circle center (150,150) radius 84.85, half circles of radius 60 centered on the middles of the sides.
  Full size 552 px. True to scale (the prompt fixes the shape; crescents cannot be measured with a ruler). Label "6" under the square's bottom side, inside.
- **Caps** = circle minus square, four thin pieces, each inside its half circle. Before the pause: no tint on the caps, no diagonal, no radius.
- **Figure V** (variant): rectangle 384 x 288 px (24 px per unit), circle radius 240, half circles of radius 192 (top, bottom) and 144 (left, right): 672 wide, 672 tall. Labels 12 and 16.

## Never before it is spoken
Caps tinted (sol1-caps L1), 36 except as choice C (sol1-answer L2), "crescents = square" (sol1-caps L4), 9 as an area (sol2 L3). In the variant: 100π before L2, 192 before L6.

## Scenes
- **intro** L1: Figure M, crescents fill one by one. **question**: L2 square and circle, L3 half circles, L4 crescents pulse, L5 choices. **asked** L1: one crescent outlined; L2: icons of a square, a circle and a half circle.
- **try1**: pause card, countdown 5.
- **sol1-circle** L1: the diagonal through the center. L2 "6² + 6² = 72". L3 "r² = 72 / 4 = 18". L4 "circle = 18π".
- **sol1-halves** L1: one half circle, width 6, radius 3, "full circle: 9π". L2: four halves pair into two circles, "2 x 9π = 18π", "=" sign to the big circle.
- **sol1-caps**: two rows. L1 "circle = square + 4 caps". L2 "half circles = 4 crescents + 4 caps". L3 the caps slide out of both rows. L4 "crescents = square".
- **sol1-answer** L1 "6 x 6". L2 36, chime. L3 tick on C.
- **sol2** L2: both diagonals, one quarter slice, "18π / 4 = 4½π". L3: its triangle "36 / 4 = 9", "cap = 4½π - 9". L4: "half circle = 4½π", "crescent = 4½π - (4½π - 9) = 9". L5 "4 x 9 = 36". L6 pill "just one crescent?".
- **variant**: Figure V, "?" on the crescents. **try2**: same, countdown 5.
- **variant-answer** L1 "12² + 16² = 144 + 256 = 400". L2 "d = 20, r = 10, 100π". L3 opposite halves slide together: radius 6 (from the 12 sides) and radius 8 (from the 16 sides). L4 "36π + 64π = 100π". L5 the four caps slide away from both, "crescents = rectangle", "12 x 16". L6 192, chime.
- **recap** L1: the two rows of sol1-caps again, caps leaving. L2: crescents turn into the square. L3 SignOff "See you soon!".

## Traps (one card per choice, small Figure M)
- A 9 (L1): one crescent. B 18 (L2; bank note): the square cut in half. E 72 (L3; bank note): the square twice, and "6² + 6²". D 54 (L4; no known slip): 1½ squares beside the 1 square it must be.

## Thumb
Hook "How Much Purple?" + Figure M with violet crescents. No 36, no pi, no caps.
