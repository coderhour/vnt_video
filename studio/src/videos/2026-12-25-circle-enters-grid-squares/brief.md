# Builder brief: 2026-12-25-circle-enters-grid-squares

Question `amc_practice_amc10_geometry_template:c5-054` (AMC 10, level 4): The plane is cut into unit squares by the lines x = n and y = n for every integer n. How many of these unit squares have points of the circle x² + y² = 65 in their interior?
Core trick: count the circle's grid-line crossings, merge the two crossings at each lattice point on the circle.
Choices: A 36, B 48, **C 52** (correct), D 60, E 68. Variant (x² + y² = 50): 48. `verify.py` asserts every number below.
Line refs = `scene[i]`, 0-based. Hook pattern: **surprise** (radius √65 is not whole, yet the circle hits grid corners).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

Title + thumb pairs considered:
1. **"This Circle Enters How Many Squares? | AMC 10 Geometry" + "68 Is a Trap!"** (chosen)
2. "Circle on a Grid: Not 68 Squares! | AMC 10 Geometry" + "Count Again!"
3. "Radius √65 Meets the Grid | AMC 10 Geometry" + "Corner Trap!"
4. "Walk Around This Circle | AMC 10 Coordinate Geometry" + "How Many Squares?"
5. "Circle vs. Grid Corners | AMC 10 Lattice Points" + "One Step, Two Lines"
Chosen over #2 because the title asks the whole puzzle by itself and leaves the trap number to the thumb.

## Global rules
- Before `sol1-answer[0]`: never show 13 or a running total. Before `sol1-answer[1]`: never show 52 except in the choices row, and highlight no choice.
- Before `sol1-quarter[5]`: no text naming a corner's coordinates (the intro rings corners without labels or a count). Before `sol2-corners[5]`: never show 16 as the corner count (16 = 4² in the height table and the list of squares is fine).
- Before `sol2-walk[7]`: never show 68 except in the choices row. Before `variant-sol[4]`: never show 48 in the variant scenes; before `variant-sol[0]`: no hint of its corners or line count.
- Before `sol1-quarter[6]`: no square shaded. A square is shaded only when the voice counts it.
- **The two "peeking" squares are nearly invisible at normal scale.** The circle pokes only √65 − 8 ≈ 0.06 of a unit past y = 8 and x = 8. Circle stroke ≤ 4 px, and use the magnifier below. Never exaggerate the bulge; the inset has equal x and y scales.
- Every plot uses equal x and y scales and the exact radius √65 (or √50); y goes up in maths, down on screen. Draw the circle through its corners exactly.
- Colours: circle primary `#0cc281`; grid light grey, axes darker grey; entered squares light green fill; crossings small violet `#7b61ff` dots; corners `#7b61ff` rings; traps `#ef4343`.
- KaTeX ≥ 48 px, stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards. No decimals on screen, use "8 + a bit" or "between 6 and 7".

## Figures
- **Full plot** P(x, y) = (480 + 41x, 475 − 41y), grid lines −9…9 (screen 111–849 × 106–844). Circle centre (480, 475), r = 41√65 ≈ 330.6. Right panel x 930–1880.
- **Quarter plot** Q(x, y) = (140 + 78x, 800 − 78y), grid 0…9 (screen 140–842 × 98–800). Arc from (0, √65) to (√65, 0). Column labels 0…8 under the lines at y ≈ 832, heights 1…8 left of the axis.
- **Magnifier** (circular or rounded inset with a thin leader line to its spot), 480 px per unit: top one shows 0 ≤ x ≤ 1, 7.85 ≤ y ≤ 8.2 (480 × 168 px); the arc starts 30 px above the line y = 8 at x = 0 and comes down to (1, 8). The right one is its mirror: 0 ≤ y ≤ 1, 7.85 ≤ x ≤ 8.2 (168 × 480 px), arc from (8, 1) to (8 + a bit, 0). Inset the plots' empty space: the bottom-left inside of the arc, or the right panel.
- **Corner zoom** around (4, 7): 3 ≤ x ≤ 5, 6 ≤ y ≤ 8, 250 px per unit. The arc comes from square [3,4]×[7,8] and goes to [4,5]×[6,7], diagonal neighbours; [4,5]×[7,8] and [3,4]×[6,7] stay unshaded.
- **Variant plot**: P with circle r = 41√50 ≈ 289.9.

Entered squares in the top-right quarter, by lower-left corner: (0,8) | (1,7) | (2,7) | (3,7) | (4,6) | (5,6), (5,5) | (6,5), (6,4) | (7,3), (7,2), (7,1) | (8,0). Per column: 1, 1, 1, 1, 1, 2, 2, 3, 1 = 13. The other quarters are mirror images.
Corners in this quarter: (1, 8), (4, 7), (7, 4), (8, 1). Variant: (1, 7), (7, 1), (5, 5).

Heights table for solution 1 (row = x, y² = 65 − x², height):
0: 65, 8 + a bit · 1: 64, 8 · 2: 61, 7–8 · 3: 56, 7–8 · 4: 49, 7 · 5: 40, 6–7 · 6: 29, 5–6 · 7: 16, 4 · 8: 1, 1

## Scenes
- **intro** (full plot from frame 0): [0] radius drawn from the centre to a non-corner point, tag "√65"; on "grid corners" three rings pulse on (4, 7), (−7, 4) and (1, −8), unlabelled.
- **question**: figure left; full question card and choices row right from the first frame. [0] grid lines sweep (vertical, then horizontal), "x = n", "y = n" highlighted. [1] circle traces, x² + y² = 65 and "in their interior" highlighted.
- **asked**: [0] name line, no wordmark. [1] corner zoom: the two entered squares flash with ✓, a square touched only at the corner flashes with "only touches" ✗. Label the example "a corner touch"; name no coordinates. [2] full plot: centre dot "(0, 0)", radius "√65", panel "8² = 64, so √65 is a bit more than 8".
- **try1**: pause card, question and figure visible.
- **sol1-quarter**: [0] full plot, axes glow, the four arcs tint in turn. [1] squares on both sides of an axis flash apart; panel "one quarter × 4". [2] switch to the quarter plot, the lines x = 0…8 light one by one with "?" at the arc. [3] panel "x² + y² = 65" → "y² = 65 − x²". [4] table row 0: 65, "8² = 64 → y = 8 + a bit". [5] row 1: "65 − 1 = 64", "y = 8", ring on (1, 8). [6] column 0–1 highlighted, top magnifier opens, square (0,8) shaded, "1" at the foot of the column.
- **sol1-columns** (quarter plot left, table right; each row appears with its line; counts sit under the columns): [0] rows 2 and 3: "65 − 4 = 61", "65 − 9 = 56". [1] "49 < 56 < 61 < 64" with 7² and 8² under the ends; band 7 ≤ y ≤ 8 glows. [2] row 4: "65 − 16 = 49", ring on (4, 7). [3] squares (1,7), (2,7), (3,7) shaded one at a time, 1, 1, 1. [4] row 5: "65 − 25 = 40", "36 < 40 < 49". [5] square (4,6), 1. [6] row 6: "65 − 36 = 29", "25 < 29 < 36". [7] line y = 6 flashes at the crossing, squares (5,6), (5,5), 2. [8] row 7: "65 − 49 = 16", ring on (7, 4). [9] line y = 5 flashes, squares (6,5), (6,4), 2. [10] row 8: "65 − 64 = 1", ring on (8, 1); lines y = 3 and y = 2 flash; squares (7,3), (7,2), (7,1), 3. [11] right magnifier, square (8,0), 1.
- **sol1-answer**: [0] the counts fly into "1 + 1 + 1 + 1 + 1 + 2 + 2 + 3 + 1 = 13". [1] full plot, the shaded quarter mirrors into the other three; "4 × 13 = 52", badge C, chime at the END of the line.
- **sol2-walk** (full plot, no shaded squares at the start): [0] ant dot starts at the middle of the short arc inside square (0,8), between x = 0 and x = 1, and walks clockwise. Its first crossing is the corner (1, 8), its very last is the line x = 0 at the top. [1] freeze at x = 2 and x = 3, one square lit per crossing (not a corner). [2] top-right quarter arrows "right, down" only. [3] the other three arcs mirror it. [4] the ant completes the loop into its first square; panel "crossings = squares" with a small "?" (the corners break it in the next scene). [5] 17 vertical lines light up; panel "8 left + 8 right + the middle one = 17". [6] two dots on each vertical line, "17 × 2 = 34". [7] horizontal lines the same way, "34 + 34 = 68" with the label "crossings", not "answer".
- **sol2-corners**: [0] corner zoom at (4, 7): the ant steps through, both lines flash, "2 lines, 1 new square". [1] "counted 2, should be 1 → take away 1". [2] panel "□ + □ = 65", list 0, 1, 4, 9, 16, 25, 36, 49, 64. [3] 1 and 64 link, then 16 and 49; the partners of 0, 4, 9, 25, 36 (65, 61, 56, 40, 29) appear small and struck as "not a square". [4] quarter plot: rings on (1, 8), (8, 1), then (4, 7), (7, 4) with labels; "4 per quarter". [5] full plot, all rings, "4 × 4 = 16".
- **sol2-answer**: [0] "68 − 16 = 52", badge C, chime at the end. [1] two pills "see every square → columns" / "big circle → crossings".
- **traps** (one card at a time, small full plot left): [0] E: "34 + 34 = 68", corner zoom with "2 crossings, 1 new square". [1] D: only the 8 corners (±1, ±8), (±4, ±7) ringed, the 8 swapped ones with "?"; "68 − 8 = 60". [2] A: "68 − 2 × 16 = 36", corner zoom with the entered square glowing. [3] B: the lines x = 0 and y = 0 in red; "32 lines × 2 = 64", "64 − 16 = 48".
- **variant**: card "The same grid of unit squares, and the circle x² + y² = 50. How many unit squares have points of the circle in their interior?" + variant plot.
- **try2**: pause card, card + plot visible.
- **variant-sol**: [0] "7² = 49 < 50". [1] "7 + 7 + 1 = 15", "15 + 15 = 30 lines", "30 × 2 = 60". [2] "1 + 49 = 50", rings on (±1, ±7), (±7, ±1), "2 per quarter × 4 = 8". [3] "25 + 25 = 50", rings on (±5, ±5), "1 per quarter × 4 = 4". [4] "8 + 4 = 12", "60 − 12 = 48", answer badge, chime at the end.
- **recap**: [0] ant's trip on the full plot, centre dot (0, 0) ringed as a grid corner, crossing dots appear (the rule needs the centre on a grid corner: off-centre circles can re-enter a square). [1] corner zoom, "2 lines at once → take away 1". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "**68** Is a Trap!" (96 px, "68" in red). Figure right, big: the quarter plot (0…9) with a bold green arc and strong grid, four violet rings on its corners. No shaded squares, no counts, no 52, no choices.
