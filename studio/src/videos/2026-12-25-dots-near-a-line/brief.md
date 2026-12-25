# Builder brief: 2026-12-25-dots-near-a-line

Question `amc_practice_amc10_mock_test_template:c1-322` (AMC 10, level 4): How many points (x, y) with integer coordinates and −10 ≤ x ≤ 10 are at distance at most 1 from the line 3x + 4y = 0?
Core trick: lattice points in a strip around a line, counted column by column (counts repeat every 4 columns: 3, 3, 2, 3).
Choices: A 42, B 55, **C 57** (correct), D 60, E 63. Variant: 58. `verify.py` asserts every number below.
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first** (same number of dots in every column?), paid off at `sol1-count[7]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

Title + thumb pairs considered:
1. **"Dots Within 1 of a Line: How Many? | AMC 10 Geometry" + "Think It's 63?"** (chosen)
2. "Same Height, Same Dots? | AMC 10 Coordinate Geometry" + "3 Every Time?"
3. "Count the Dots Near a Slanted Line | AMC 10 Geometry" + "Not 63!"
4. "21 Columns, One Slanted Strip | AMC 10 Geometry" + "3 Each?"
5. "Which Column Loses a Dot? | AMC 10 Geometry" + "Think It's 63?"
Chosen over #2 because the title alone states the puzzle, and 63 is the real trap (choice E).

## Global rules
- Before `sol1-count[1]`: no dot counts and no highlighted (caught) dots. All dots are the same grey until then; intro / question / try1 show the strip over plain grey dots.
- Before `sol1-count[5]`: never mark column 2 as special. Before `sol1-count[7]`: never answer the intro's guess.
- Before `sol1-answer[1]`: never show 57. No choice highlighted before then. 63 appears first in `sol1-answer[0]` (apart from the choices row).
- Before `sol1-reach[5]`: never show 5/4 (use "?"). Before `variant-sol[4]`: never show 58.
- Never use the formula |3x + 4y|/√(3² + 4²): the script does not need it.
- Edge dots (exactly distance 1) count: draw the edges SOLID, and an edge dot as a full dot with a green ring.
- Every plot uses equal x and y scales (right angles and distances must look right). y goes up in maths, down on screen.
- Colours: line primary `#0cc281`; strip light green fill; reach / columns secondary `#7b61ff`; caught dots `#21c45d`; missed dots grey; traps `#ef4343`.
- KaTeX with `\dfrac`, ≥ 48 px. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
- **Full plot** P(x, y) = (480 + 40x, 470 − 40y). Dots at integer x −10…10, y −9…9, r ≈ 5. Line 3x + 4y = 0 through (−10, 7.5), (0, 0), (10, −7.5); strip edges = the line shifted UP and DOWN by 1.25 (y = −3x/4 ± 5/4). Draw them from x = −10.4 to 10.4. Screen box x 64–896, y 100–840. Tick labels −10, 0, 10 outside the strip. Right panel x 930–1880.
- **Zoom plot** Q(x, y) = (200 + 120x, 280 − 120y), columns x = 0…4, x −0.5…4.5, y 1.5…−4.4. Label the column (x = 0, …) above the plot and dot heights beside the dots.
- **Reach triangle** R(x, y) = (760 + 150x, 690 − 150y): V = (0, 0) on the line, top corner A = (0, 3), B = (−4, 3) on the line; big triangle V-A-B, right angle at A, VA = 3, AB = 4, VB = 5. Small triangle: P = (0, 5/4) on the strip's top edge, foot F = (−3/5, 9/20) on the line, right angle at F, PF = 1, VP = 5/4. Both share the angle at V. On screen V (760, 690), A (760, 240), B (160, 240), P (760, 502), F (670, 622). Matching sides: AB (4) ↔ PF (1), VB (5) ↔ VP (5/4).
- **Variant zoom** T(x, y) = (200 + 95x, 360 − 95y), columns 0…3, x −0.3…3.3; edges y = −3x/4 ± 5/2.
- **Variant full plot** W(x, y) = (150 + 56x, 260 − 56y), x 0…10, y 2…−10, same edges.

Caught dots per column: x=0: −1, 0, 1. x=1: −2 (edge), −1, 0. x=2: −2, −1. x=3: −3, −2, −1 (edge). x=4: −4, −3, −2.
Reach per column (bottom to top): x=0: −5/4…5/4. x=1: −2…1/2. x=2: −11/4…−1/4. x=3: −7/2…−1.

## Scenes
- **intro** (full plot from frame 0): [0] purple vertical bar (length 2.5 units) slides through the strip, stopping at x = −6, 0, 5, always the same length, "same height". [1] the bar stops, two chips "same number?" / "not the same?".
- **question**: figure left, full question card + choices row right from the first frame. [0] name line, no wordmark. [1] sweep "integer coordinates" and "−10 ≤ x ≤ 10", dots pulse once. [2] sweep "distance at most 1" and "3x + 4y = 0", line and strip pulse.
- **asked**: [0] strip fills in, both edges glow, label 1 on a perpendicular tick from the line to the edge. [1] vertical guides over the 21 columns; panel "10 + 1 + 10 = 21 columns".
- **try1**: pause card, question and figure visible.
- **sol1-reach**: [0] full plot, one column lit with "? up" and "? down"; then switch to the reach triangle, with line, top edge and strip. [1] FP drawn with right-angle mark, "1". [2] VP drawn, "?". [3] big triangle drawn: "3" on VA, "4" on AB, "5" on VB, right-angle mark at A. Since VP lies on VA, put "3" to the right of VA at the upper part and "?" right of VP. [4] same angle arc at V for both, right-angle marks at A and F pulse; panel "same shape". [5] AB and PF flash together (4 ↔ 1), VB and VP together (5 ↔ 5/4); panel "4 → 1 (÷ 4)", "5 → 5/4 (÷ 4)"; "?" becomes 5/4. [6] full plot: column bar with "5/4 up", "5/4 down".
- **sol1-count** (zoom plot left; panel table "x / dots" right, filled only as spoken): [0] column 0, line height 0. [1] bar −5/4…5/4, dots −1, 0, 1 turn green, table 3. [2] column 1, line height −3/4; panel "−3/4 − 5/4 = −2" and "−3/4 + 5/4 = 1/2"; bar. [3] green ring on (1, −2), dots −2, −1, 0 green, table 3, note "at most 1: the edge counts". [4] column 2, line height −3/2, two "1/2" ticks to −1 and −2. [5] those two green; ticks "3/2" to 0 and −3 in grey; panel "3/2 > 5/4"; table 2. [6] column 3: "−9/4 + 5/4 = −1", ring on (3, −1), dots −3, −2, −1 green, table 3. [7] four bars side by side, same height, counts 3, 3, 2, 3 under them; chip "not the same!".
- **sol1-pattern**: [0] zoom plot, column 4, line height −3. [1] column 0's bar + dots glide 4 right, 3 down onto column 4 (move the ghost in steps, not through half positions with dots lit). [2] full plot: row of counts under the columns, grouped in fours: 3 3 2 3. [3] light columns 2, 6, 10, then −2, −6, −10; panel "2, 6, 10" and "−2, −6, −10", "6 columns".
- **sol1-answer**: [0] "21 × 3 = 63" (label it "if every column had 3", not as an answer). [1] "63 − 6 = 57", badge C, chime at the END of the line.
- **sol2-totals**: [0] panel "total = 3x + 4y"; example dot (1, 0) → 3 + 0 = 3. [1] line labelled "total 0"; arrow up 5/4, "4 × 5/4 = 5". [2] top edge "total 5", bottom edge "total −5". [3] row of eleven chips −5 … 5.
- **sol2-lines**: [0] full plot: eleven thin parallel lines 3x + 4y = k (k = −5…5), lines k = ±5 are the edges; adjacent lines are 1/4 unit apart vertically, so use thin strokes and light ONE at a time. [1] line total 0 lit: (0, 0) → (4, −3), step arrows "4 right", "3 down"; panel "3 × 4 = 12, 4 × (−3) = −12". [2] strip of 21 cells labelled −10…10, dots at −10, −6, −2, 2, 6, 10: "6 dots". [3] three more strips starting at −9, −8, −7: "5 dots" each. [4] column −10 with dots at y = 7, 8; panel "3(−10) + 4·7 = −2", "3(−10) + 4·8 = 2"; chips −2 and 2 tagged 6, the other nine tagged 5.
- **sol2-answer**: [0] "9 × 5 = 45", "2 × 6 = 12", "45 + 12 = 57", badge C, chime at the end. [1] two pills "good picture → columns" / "skip the drawing → totals".
- **traps** (one card at a time, small full plot left): [0] E: "21 × 3 = 63", red ✗ on the six two-dot columns. [1] A: "21 × 2 = 42", three-dot columns lit. [2] B: "5 × 11 = 55", five brackets over x = −10…9, "20 columns". [3] column 10 lit, dots (10, −7) and (10, −8), "55 + 2 = 57". [4] D: "63 − 3 = 60", columns 2, 6, 10 marked, columns −2, −6, −10 with "?".
- **variant**: card "How many points (x, y) with integer coordinates and 0 ≤ x ≤ 10 are at distance at most 2 from the line 3x + 4y = 0?" + variant full plot, dots grey, no counts.
- **try2**: pause card, card + plot visible.
- **variant-sol**: [0] variant zoom, "2 × 5/4 = 5/2", arrows up and down. [1] column 0 bar −5/2…5/2, dots −2…2, "5"; then column 1 dots −3…1 "5" and column 3 dots −4…0 "5". [2] column 2: "−3/2 − 5/2 = −4", "−3/2 + 5/2 = 1", rings on (2, −4) and (2, 1), dots −4…1, "6". [3] variant full plot, columns 2, 6, 10 lit, "+1" each. [4] "11 × 5 = 55", "55 + 3 = 58", answer badge, chime at the end.
- **recap**: [0] zoom plot, column 0 → column 4 copy, "4 right, 3 down". [1] rings on (1, −2) and (3, −1), "at most → the edge counts". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Think It's **63**?" (96 px, "63" in red). Figure right, big: a crop of the plot (x −3…3) with bold green line, light strip and large dots, all one colour, one purple column bar at x = 0. No counts, no 57, no choices.
