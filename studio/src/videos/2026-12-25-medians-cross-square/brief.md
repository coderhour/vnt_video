# Builder brief: 2026-12-25-medians-cross-square

Question `amc_practice_amc10_geometry_template:c3-011` (AMC 10, level 4)
Prompt: In triangle ABC, AB = 38 and AC = 44. The medians from B and C are perpendicular to each other. What is the length of the median from A to BC?
Choices: **A 39** (correct), B 41, C 52, D 57, E 66.
Core trick: 2:1 centroid split gives two right triangles at G; add their equations, so BC = 26; GD = 13 (diagonal of a rectangle); median = 3 × 13 = 39.
`verify.py` asserts every number below (variant: 51) and prints the coordinates. Line refs = `scene[i]`, 0-based.
Hook pattern: **trap-first**, as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Title + thumb pairs considered:
1. **"Two Medians Cross at 90°: Find the 3rd | AMC 10 Geometry" + "Think It's 41?"** (chosen)
2. "Perpendicular Medians: Find the Third | AMC 10 Geometry" + "Think It's 41?"
3. "Sides 38 and 44: How Long Is the Median? | AMC 10 Geometry" + "Not 41!"
4. "A Median Isn't an Average! | AMC 10 Triangle Problem" + "Think It's 41?"
5. "Don't Solve for x! Add Instead | AMC 10 Geometry" + "Third Median?"
Chosen over #2: a kid can picture "cross at 90°"; the search phrase "perpendicular medians" is in the description instead.

## Global rules
- Never show 39 (or badge A) before `sol1-answer[1]`; never BC = 26 before `sol1-add[4]`; never GD = 13 before `sol1-rectangle[3]`. (Choices row excepted.) Until then BC and AD carry "?".
- Never show numeric values for x, y, p or q. They are not needed, and y and q are not whole numbers. No numbered ticks on the grid.
- Right-angle marks only at G, and at the corners of rectangle BGCP from `sol1-rectangle[1]`. Angle ABC is 84.7° (true to scale): it looks close to square, so never mark it, and never describe it as right.
- 38 and 44 are whole sides, 19 and 22 half sides: put 19 beside BF only and 22 beside CE only, with the equal ticks visible.
- Colours: median from B violet `#7b61ff`, median from C blue `#3c83f6`, median from A amber `#f59f0a`. Outline ink, traps red `#ef4343`, answer green `#21c45d`. x is violet and y is blue in equations too.
- KaTeX ≥ 48 px, point letters ≥ 48 px and clear of the lines. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (true to scale, y up, one unit = one length unit; compute in code as verify.py does)
A (3.538, 37.835), B (0, 0), C (26, 0), D (13, 0) mid BC, E (14.769, 18.917) mid AC, F (1.769, 18.917) mid AB, G (9.846, 12.612), P (16.154, −12.612) = G after a half turn about D.
- **Map A** (all scenes unless stated): screen = (280 + 15x, 770 − 15y). A (333, 202), B (280, 770), C (670, 770), D (475, 770), E (502, 486), F (307, 486), G (428, 581). Right panel x 860–1880.
- **Map Z** (`sol1-rectangle` only, zoom on GBC): screen = (200 + 22x, 480 − 22y). B (200, 480), C (772, 480), G (417, 203), P (555, 757), D (486, 480).
- **Map G** (`sol2-*`, G at the origin): grid points A (16, 20.494), B (−16, 0), C (0, −20.494), E (8, 0), F (0, 10.247), D (−8, −10.247). Screen = (420 + 14x, 480 − 14y): A (644, 193), B (196, 480), C (420, 767), G (420, 480). It is Map A turned 52.0° clockwise, no mirroring.
- **Map T** (`traps[1..3]`, median from A laid flat): A (0, 0), D (39, 0), Q (78, 0), C (42.154, 12.612), B (35.846, −12.612). Screen = (140 + 12x, 460 − 12y): A (140, 460), D (608, 460), Q (1076, 460), C (646, 309), B (570, 611). Right panel x 1180–1880.
- **Variant**: A (−11.059, 42.588), B (0, 0), C (34, 0), G (7.647, 14.196), D (17, 0), E (11.471, 21.294), F (−5.529, 21.294). Screen = (330 + 13x, 770 − 13y). A is left of B: that is correct.

## Scenes
- **intro**: frame 0 has ABC with sides 38 and 44, the two crossing medians with the right-angle mark, and AD dashed amber with "?". No point letters except A, B, C. [0] big "41?" pops, then is struck in red. [1] "(38 + 44) ÷ 2 = 41" on the panel, struck in red, tag "a median isn't an average".
- **question**: full question card and choices A–E on the right from the scene's first frame, figure left. [0] name line, no wordmark. [1] sweep AB = 38, then AC = 44. [2] both medians and the right-angle mark pulse. [3] AD pulses, "?".
- **asked**: [0] only AD lit, equal ticks on BD and DC; then ticks on the other two sides (two and three strokes). [1] right-angle mark pulses, then AD "= ?" and BC "= ?".
- **try1**: pause card, question and figure visible.
- **sol1-center**: [0] letters D, E, F with ticks, then G. [1] draw EF, arrows on EF and BC, "EF = ½ BC". [2] shade GEF and GBC in two tints; pair GE with GB, GF with GC; a ghost of GBC may turn half round G and shrink to half onto GEF. [3] "long = 2 × short" with each median showing its two parts: BG|GE, CG|GF, AG|GD.
- **sol1-label**: AD faded. [0] GE gets "x", BG gets "2x". [1] GF gets "y", CG gets "2y".
- **sol1-equations**: [0] shade triangle BGF, legs 2x and y, right-angle mark in it. [1] BF "½ × 38 = 19". [2] row "(2x)² + y² = 19²", then "4x² + y² = 361". [3] shade CGE instead, legs x and 2y, CE "½ × 44 = 22". [4] row "x² + (2y)² = 22²", then "x² + 4y² = 484".
- **sol1-add** (the aha, one strong motion beat): [0] the two rows line up as a column sum with a "+". [1] "5x² + 5y² = 845". [2] "x² + y² = 169 = 13²". [3] shade GEF, legs x and y, right-angle mark; "EF² = x² + y²", EF gets "13". [4] arrows on EF and BC again, "BC = 2 × 13 = 26"; BC's "?" becomes 26.
- **sol1-rectangle** (Map Z): [0] GBC alone, D ticked; a copy ROTATES 180° about D (a true rotation, not a mirror), so C and B swap and G lands on P. [1] arrows on the opposite sides, four right-angle marks. [2] diagonals BC and GP drawn, equal ticks on the four halves, "GP = BC = 26". [3] GD amber "13".
- **sol1-answer** (Map A): [0] GD "13", AG "2 × 13 = 26". [1] "13 + 26 = 39", badge A, chime at the end of the line.
- **sol2-grid**: [0] figure from Map A with only the two medians strong, extended to full lines. [1] the whole figure turns 52° clockwise into Map G over a light unnumbered grid; dashed run "p" and rise "q" from G to A; "A (p, q)". [2] F on the up axis with ticks AF = FB, B moves out to "B (−p, 0)". [3] E on the across axis with ticks AE = EC, "C (0, −q)". The figure itself never changes shape: only labels and dashed runs appear.
- **sol2-sum**: [0] dashed run/rise from B to A, "2p" and "q", AB "38". [1] "(2p)² + q² = 38²", "4p² + q² = 1444". [2] dashed run/rise from C to A, "p" and "2q", AC "44". [3] "p² + (2q)² = 44²", "p² + 4q² = 1936". [4] "5p² + 5q² = 3380", then "p² + q² = 676".
- **sol2-answer**: [0] run p, rise q from G to A light up, "AG² = p² + q² = 676", "AG = 26". [1] AD drawn on through G to D (308, 623): AG 26, GD "½ × 26 = 13", "26 + 13 = 39 ✓". [2] pill "like coordinates? → grid", BC pulses grey with "not needed".
- **traps**: [0] "(38 + 44) ÷ 2 = 41", red. [1] Map T: ABC laid flat with AB 38, AC 44; its copy ROTATES 180° about D, A lands on Q; tick AD = DQ. [2] path A→C→Q traced, "44 + 38 = 82"; CQ is the turned copy of AB (38). [3] straight A→Q traced, "2 medians < 82", "median < 41". [4] chips 41, 52, 57, 66 struck, "all 41 or more", then a small Map A figure returns. [5] C: "2 × 26 = 52" struck, AG = 26 lit; "26 + 13" beside it. [6] D: "3 × 19 = 57", E: "3 × 22 = 66", both struck, with BF and CE lit; then "3 × GD = 3 × 13 = 39".
- **variant**: card with the question; triangle to scale, sides 44 and 62, right-angle mark at G, AD dashed "?".
- **try2**: pause card, card and figure visible.
- **variant-sol**: [0] "22² + 31² = 484 + 961 = 1445". [1] "1445 ÷ 5 = 289 = 17²", EF "17". [2] "BC = 34", "GD = 17". [3] "3 × 17 = 51", green badge, chime at the end of the line.
- **recap**: Map A figure with the parts x, 2x, y, 2y. [0] "long : short = 2 : 1", right-angle mark pulses. [1] "add → BC", "third median = 3 × ½ BC". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **41**?" (96 px, 41 in red). Right: the Map A triangle, big, thick lines, sides labelled 38 and 44, violet and blue medians with a large right-angle mark at G, and the amber dashed median from A with a big "?". No point letters, no x/y, no 39, no 26, no choices.
