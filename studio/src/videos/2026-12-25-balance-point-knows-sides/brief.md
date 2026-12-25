# Builder brief: 2026-12-25-balance-point-knows-sides

Question id: `amc_practice_amc10_geometry_template:c1-429` (AMC 10, level 4)
Prompt: Point G is the centroid of triangle ABC, with GA=4, GB=5 and GC=6. What is AB^2+BC^2+CA^2?
Choices: A 77, B 154, **C 231** (correct), D 308, E 693.
Core trick: sum of squared sides = 3(GA^2+GB^2+GC^2), because the vertices balance around G.
`verify.py` asserts every number below (variant: 90). Line refs = `scene[i]`, 0-based.
Hook pattern: **surprise**, as assigned (the sides are √46, √106, √79, all irrational, yet the squares total a whole number). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Sibling to stay visually different from: `2026-12-25-seams-across-the-sail` (full medians given, flips a piece). Here: no flipped piece, no parallelogram; the look is a balance point and a grid.

Title + thumb pairs considered:
1. **"Centroid Puzzle: 4, 5, 6 and No Sides! | AMC 10 Geometry" + "Add the Squares!"** (chosen)
2. "GA=4, GB=5, GC=6: Add the Squares | AMC 10 Geometry" + "Zero Sides Given?"
3. "Messy Sides, Whole Total: How? | AMC 10 Geometry" + "Only 4, 5, 6?"
4. "Three Distances, One Total | AMC 10 Centroid Problem" + "Not Pythagoras!"
5. "Why Pythagoras Fails Here | AMC 10 Geometry" + "Not 154!"
Chosen over #2: it has the search word "centroid", reads on its own in 40 characters, and the thumb gives the task without ruling out a choice.

## Global rules
- Never show 231 before `sol1-use[3]`; never 106 / 79 / 46 before their own lines in `sol1-use[0]/[1]/[2]`. (Choices row excepted.) Never √46, √79, √106 at all: the intro shows only "√?" on each side.
- Never show "× 3" or "3 ×" before `sol2-squares[3]`; never 77 before `sol2-finish[2]` (choices row excepted).
- GM = 2 only from `sol1-center[3]`. M and N appear in `sol1-center[0]`, not earlier.
- Angle AGB is 97.2° and looks square: NEVER put a right-angle mark at G on the true figure. In `traps[1]` the marks are red with "?" and struck in `traps[2]`.
- In the true figure the foot of the height from G is only 0.53 from M: do not draw it there. The height argument uses the stretched figure below, tagged "stretched to see the gap".
- Variant: 270 only on `variant-sol[0]`, 90 only on `variant-sol[1]`.
- Colours: GA = 4 amber `#f59f0a`, GB = 5 violet `#7b61ff`, GC = 6 blue `#3c83f6`, their squares in the same colours in every row. Sides ink, goal/answer green `#21c45d`, traps red `#ef4343`.
- KaTeX with `\dfrac`, ≥ 48 px; point letters ≥ 48 px, clear of lines. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## True figure (to scale, y up)
B (0, 0), C (10.296, 0), A (3.545, 5.782), G (4.614, 1.927), M (5.148, 0) mid BC, N (6.920, 2.891) mid CA.
Compute in code: C = (√106, 0), A = (73 / (2√106), √(46 − A.x²)), G = (A+B+C)/3.
Map: screen = (90 + 88x, 720 − 88y): spans x 90–996, y 211–720. Right panel x 1080–1880.
Labels 4, 5, 6 sit on GA, GB, GC, each on the side away from other lines.

## Stretched figure (`sol1-split`, `sol1-rule`; letters only, no numbers)
B (0, 0), C (10, 0), M (5, 0), foot F (3, 0), G (3, 4). Screen = (90 + 85x, 640 − 85y). F is NOT named aloud; no letter, just the right-angle mark.
Half base = m (BM and MC, equal ticks), gap FM = d, height = h. Left piece BF = m − d, right piece FC = m + d.

## Scenes
- **intro**: true figure from frame 0 (triangle, G dot, no lengths yet). [0] each side gets a wobbly "√?" chip in turn. [1] three squares grow outward a little from the sides (translucent, may run off the frame), then collapse into chips "side²" + "side²" + "side²" = "whole number!". No value.
- **question**: full question card and choices A–E on the right from the scene's first frame; chips of the intro gone. [0] G and letters A, B, C pulse, sweep "centroid". [1] GA, GB, GC draw in order with 4, 5, 6 on their words. [2] sides AB, BC, CA glow in that order; sweep the expression.
- **asked**: [0] name line, no wordmark. [1] three faint dashed medians draw through G with equal ticks on each side's halves (each side its own tick style; no M / N letters yet). [2] "AB = ?", "BC = ?", "CA = ?" struck in grey, "AB² + BC² + CA² = ?" in green.
- **try1**: pause card, question and figure visible.
- **sol1-center**: third median fades. [0] AM then BN draw, letters M, N, ticks on BM = MC and CN = NA. [1] MN draws, parallel arrows on MN and AB, "MN = ½ AB". [2] shade GMN and GAB in two tints; matching sides light in pairs GM–GA, GN–GB, tag "half size". [3] "GM = ½ · GA = ½ · 4 = 2", label 2 lands on GM; fade N, MN, tints.
- **sol1-split**: [0] triangle GBC alone stays, ticks on BM and MC. [1] morph it to the stretched figure, tag "stretched to see the gap"; labels 5, 6, 2 fade into names GB, GC, GM; dashed height h with right-angle mark. [2] brace "d" (gap), then "m − d" under BF. [3] "m + d" under FC (own row, below). [4] rows "GB² = (m − d)² + h² = m² − 2md + d² + h²", "GC² = (m + d)² + h² = m² + 2md + d² + h²", each term by term; `\cancel` BOTH 2md terms. The long rows need about 800 px at 48 px: break each onto two lines if needed. [5] "GB² + GC² = 2m² + 2d² + 2h²". [6] thin triangle (F, M, G) lights: "d² + h² = GM²", then "GB² + GC² = 2m² + 2GM²".
- **sol1-rule**: keep the last row on top. [0] "2GB² + 2GC² = 4m² + 4GM²". [1] "BC = 2m, so BC² = 4m²", 4m² turns into BC². [2] "GA = 2GM, so GA² = 4GM²", 4GM² turns into GA² (small true figure with A, G, M beside it: A is not in the stretched one). [3] rule card "BC² = 2GB² + 2GC² − GA²"; tag "near corners ×2, far corner −1".
- **sol1-use**: true figure back. One row per line, coloured by corner. [0] "BC² = 2·25 + 2·36 − 16 = 50 + 72 − 16 = 106", side BC glows. [1] "CA² = 2·16 + 2·36 − 25 = 32 + 72 − 25 = 79", CA glows. [2] "AB² = 2·16 + 2·25 − 36 = 32 + 50 − 36 = 46", AB glows. [3] "106 + 79 + 46 = 231", badge C, chime at the end of the line.
- **sol2-zero**: [0] grid fades in behind the true figure, axes through G (BC stays horizontal), G = "(0, 0)". [1] drop dotted guides to the x-axis: across numbers r (A), s (B), t (C); r and s are left of G ("negative"), t is right. Real values r = −1.069, s = −4.614, t = 5.682: do NOT print them. [2] M on the figure, "M: (s + t)/2" with `\dfrac`. [3] line A–G–M lights, GA "4" and GM "2", second row "M: −r/2". [4] "s + t = −r", then "r + s + t = 0" in a box; a small see-saw beam under the axis with pivot at G settles level.
  "the far side of G from A" = along the line A–G–M: animate a dot from A through G to M.
- **sol2-squares**: [0] "(r − s)² + (s − t)² + (t − r)²", each over its side's horizontal shadow. [1] "= 2r² + 2s² + 2t² − (2rs + 2st + 2tr)", bracket tagged "mixed terms". [2] "0 = (r + s + t)² = r² + s² + t² + (2rs + 2st + 2tr)", the same bracket in the same colour. [3] "−(2rs + 2st + 2tr) = r² + s² + t²", it replaces the bracket, "total = 3r² + 3s² + 3t²", the 2s flip to 3s (the aha: the one strong motion beat).
- **sol2-finish**: [0] guides to the y-axis: u (A), v (B), w (C), "u + v + w = 0", "3u² + 3v² + 3w²". [1] right triangle for A: legs r and u, slanted side GA: "r² + u² = GA²"; same for B and C quickly. [2] "16 + 25 + 36 = 77", then "3 · 77 = 231 ✓", chime at the end of the line. [3] two pills: "each side? → solution 1" / "only the total? → solution 2".
- **traps** (one card at a time on the right, true figure left): [0] A: "4² + 5² + 6² = 77", tag "distances to G"; GA, GB, GC lit, sides grey. [1] B: "(16 + 25) + (25 + 36) + (36 + 16) = 154"; red "90°?" at the three angles at G. [2] "3 × 90° = 270°" vs "full turn = 360°"; the marks struck. [3] D: "2·41 + 2·61 + 2·52 = 308", greyed "− 36", "− 16", "− 25" marked "forgotten". [4] E: "3 · 3 · 77 = 693", second 3 red. [5] "AB < 4 + 5 = 9", "BC < 5 + 6 = 11", "CA < 6 + 4 = 10". [6] "total < 81 + 121 + 100 = 302", D and E struck.
- **variant**: card "AB = 7, BC = 11, CA = 10. GA² + GB² + GC² = ?". Figure: B (0, 0), C (11, 0), A (3.182, 6.235), G (4.727, 2.078); screen = (90 + 82x, 720 − 82y). Side labels on their words; no lengths on GA, GB, GC.
- **try2**: pause card, card and figure visible.
- **variant-sol**: [0] "7² + 11² + 10² = 49 + 121 + 100 = 270". [1] "270 = 3 × (GA² + GB² + GC²)", "270 ÷ 3 = 90", green badge, chime at the end of the line.
- **recap**: true figure with the see-saw. [0] the pivot at G, corners settle. [1] rule card "AB² + BC² + CA² = 3(GA² + GB² + GC²)". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Add the **Squares!**" (96 px, "Squares!" in red). True figure big on the right: thick sides each with a green "?", G dot, coloured segments labelled 4, 5, 6. No M / N, no choices, no 231.
