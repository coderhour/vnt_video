# Build brief: 2026-12-24-corners-on-circle-34
AMC 8-style explainer, `amc_practice_amc8_geometry_template:c1-799` (Level 4). Answer **60** (Choice B, index 1). Variant answer **48**.
Nearest video: 2026-12-01-rhombus-diagonal-sum (NEAR). Sibling in this batch: 2026-12-24-diagonal-29-around-82 (same algebra, other pictures).
Prompt (verbatim): "A rectangle has perimeter 34, and all four of its corners are on a circle with diameter 13. What is the area of the rectangle?"
Choices in order: A 30, B 60, C 65, D 78, E 120.
## Global rules
- Line numbers are 1-based within each scene. `caption_digits` is on. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` only, one equation per row (never a chain).
- Shown == said: each number appears on the line that says it. All 5 choices are plain chips until the reveal line. Trap cards #ef4343, correct #21c45d.
- Badge / chips say "AMC 8-style". Pause cards: Countdown 5. Reveal lines: chime at the end of the line.
- Never show the variant answer 48 before its own line in variant-answer.
## Figure (the bank has none; OFF-scale before the pause; asserted in verify.py)
Circle diameter 500 px with a 400 by 300 rectangle in it (rulers give 69 to 81, never 60). True shape 5:12 (462 by 192) from sol1-sides L6 on.
Diameter 13: draw it as a separate dimension bar under the circle, NOT through a corner. Chip "perimeter 34".
Before sol1-diagonal: no diagonal of the rectangle, no 17. Never 5, 12 or 60 before the lines that say them.
## Scenes
- intro L1: circle and rectangle, the four corner dots light up, "Area = ?".
- question L2: outline traced, "perimeter 34"; L3: corner dots, dimension bar 13; L4: choice chips.
- asked L1: outline glows, then the bar 13; L2: sides "?", inside shaded.
- sol1-diagonal L1: four equal spokes from the center to the corners; L2: diagonals drawn, crossing point pulses; L3: crossing point = center; L4: one diagonal labelled 13.
- sol1-sides L1: "34 / 2 = 17", "length + width = 17"; L2: right triangle, 13, "leg + leg = 17"; L3: card 5-12-13, "5 + 12 = 17"; L4: "25 + 144 = 169", "13² = 169"; L5: legs bar of total 17, the split slides both ways and the long side shrinks, then grows (no numbers), back to 5 and 12; L6: morph to true shape, sides 5 and 12, "5 × 12 = ?"; L7: 60, chip B green.
- sol2 (ring, 20 px per unit, square with corners (0,0) and (17,17); tilted square (5,0), (17,5), (12,17), (0,12)): L1 four triangles slide in; L2 one side marked 5 part + 12 part = 17; L3 tilted square, side 13; L4 "17² = 289", "13² = 169"; L5 "289 - 169 = 120"; L6 pairs of triangles join into two rectangles, "120 / 2 = 60"; L7 when-to-use pill.
- traps L1 (A 30): one triangle, "\dfrac{5 × 12}{2} = 30"; L2 (E 120): four triangles; L3-L4 (C 65): "5 × 13 = 65", the diagonal flashes red; L5 (D 78): "\dfrac{12 × 13}{2} = 78".
- variant: circle diameter 500, rectangle 464 by 186 (off-scale, ratio 2:5; true 3:4), a radius bar 5 outside, chip "perimeter 28".
- variant-answer L1: radius 5 doubles to 10; L2: "28 / 2 = 14"; L3: "14² = 196", "10² = 100", "196 - 100 = 96"; L4: "96 / 2 = ?"; L5: 48; L6: true shape 6 by 8, "6 + 8 = 14", "36 + 64 = 100".
- recap L1: diagonal = diameter; L2: the two given facts; L3 SignOff "Until next time!".
## Traps
A halved product (bank), one triangle. E twice the product (bank). C side times diagonal. D half of 12 × 13.
## Thumb
Hook "One Hidden Length" with the off-scale circle and rectangle, "13" bar and "34" chip. No diagonal, no 5 or 12, no 60.
