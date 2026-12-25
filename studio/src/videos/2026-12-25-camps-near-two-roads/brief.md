# 2026-12-25-camps-near-two-roads (amc_practice_amc10_geometry_template:c2-050)
**Answer:** 30, choice C (index 2). **Variant** (y = 3x, y = -3x, distances 3 and 4): 80.

**Prompt (verbatim):** Exactly four points are at distance \(2\) from the line \(y=2x\) and at distance \(3\) from the line \(y=-2x\). What is the area of the quadrilateral with these four points as vertices?
**Choices:** A 20, B 24, C 30, D 36, E 40
**Core trick:** points at a fixed distance from a line = two parallel lines (a "lane"). Two lanes cross in a parallelogram: area = slanted side x width of the lane it runs along.

**Hook pattern:** real-world setup (camps near two roads). No bank figure. Checks: `verify.py` (exact corners, plus an independent cell-by-cell area).
**Words:** "first road" = y = 2x, purple #7b61ff, its lane is 4 wide. "Second road" = y = -2x, blue #2f80ed, its lane is 6 wide. Camps #0cc281,
solution highlights amber #f59e0b, traps #ef4343, correct #21c45d. Keep each road's colour in every scene, lanes tinted in the road's colour (opacity ~0.12).

## Figure (true to scale: the question fixes it, do not redraw by eye)
Plane y up, unit 60 px, origin O (520, 470): (x, y) -> (520 + 60x, 470 - 60y). Right panel for text and rows from x = 960.
| point | exact | about | px |
|---|---|---|---|
| R (right) | (5√5/4, √5/2) | (2.795, 1.118) | (688, 403) |
| T (top) | (√5/4, 5√5/2) | (0.559, 5.590) | (554, 135) |
| L (left) | (-5√5/4, -√5/2) | (-2.795, -1.118) | (352, 537) |
| B (bottom) | (-√5/4, -5√5/2) | (-0.559, -5.590) | (486, 805) |

- Roads: y = 2x and y = -2x, clipped to |y| <= 6.2 (px y 98 to 842). Labels `y = 2x` at the upper right end, `y = -2x` at the upper left end, clear of T.
- First road's lane edges: y = 2x - 2√5 (through R and B; meets the x-axis at √5) and y = 2x + 2√5 (through T and L; at -√5).
- Second road's lane edges: y = -2x + 3√5 (through T and R; at 3√5/2) and y = -2x - 3√5 (through L and B; at -3√5/2).
- Side RT = 5 (runs along the SECOND road, crosses the first lane). Side TL = 7.5 (runs along the FIRST road, crosses the second lane). Corner angles are 53.13 and 126.87 degrees: never draw a right-angle mark at a camp.
- Every "distance" is drawn perpendicular to its road with a right-angle mark at the foot. Feet for camp R:
  (1.006, 2.012) on the first road, px (580, 349); (0.112, -0.224) on the second road, px (527, 483).
- Zoomed walk triangle (sol1-walk): O (0, 0), P (-1, 2), Q (1, 2). Draw as its own inset at 170 px per unit, O at (520, 640): P (350, 300), Q (690, 300). Both roads run through it.
- Zoomed sideways triangle (sol2-width): O, foot F (√5/5, 2√5/5) = (0.447, 0.894), G (√5, 0). OF = 1 on the first road, FG = 2 square to it, OG = √5 on the x-axis. Inset at 220 px per unit.

## Never show before
- Lane edges, lane tint, all four camp dots in place, or the quadrilateral outline: not in intro, question, asked or try1 (they give the method away). First edges at sol1-lanes:1.
- Widths: "4" at sol1-lanes:2, "6" at sol1-lanes:3. The word "parallelogram" and the filled shape: sol1-shape:1.
- `4/5` at sol1-finish:0; side "5" at sol1-finish:2, with `5 × 6 =` and an empty box. 30 and the C tick: sol1-finish:3 (the choices in the question scene are the only earlier 30).
- Variant 80: variant-answer:4 (:3 shows `10 × 8 =` and an empty box). Solution 2 total 30: sol2-pieces:4.

## Scenes (scene:line, lines from 0)
- intro:0 from frame 0 the two roads crossing, drawn as real roads (grey, dashed centre line), no axes; one tent with a dashed "2 miles" to one road and a dashed "3 miles" to the other, "?" beside it. The tent sits at R, feet computed, right-angle marks. :1 three more "?" tents pop in a row in the right panel, NOT at their places.
- question:0 full prompt card and A-E chips up at once, the figure on the left turns into lines on axes; :1 each road pulses as named, with its equation; :2 mark "distance 2" and "distance 3" in the prompt; :3 mark "area of the quadrilateral"; :4 chips pulse in turn.
- asked:0 a point off the first road, one slanted dashed segment (grey, crossed out) and the perpendicular one (solid, right-angle mark); :1 camp R alone with `2` to the first road, `3` to the second, two ticks.
- try1:0 pause card (Countdown 5), the question still visible.
- sol1-lanes:0 only the first road; perpendicular ticks of length 2 step along it on both sides, leaving dots; :1 the dots join into the two edges; :2 a perpendicular across the lane, `2 + 2 = 4`; :3 the first lane dims, the second road does the same, `3 + 3 = 6`.
- sol1-shape:0 both lanes, the four crossings R, T, L, B pop one at a time, `2 × 2 = 4 camps`; :1 opposite sides pulse in pairs, fill the shape, row `\text{area} = \text{side} × \text{height}`; :2 highlight side RT in amber, then the height "6" from R square across to side LB, landing at (-2.571, -1.565), px (366, 564), right-angle marks at both ends; :3 RT keeps "?", the first lane's width 4 drawn at R square to the first road, so RT is seen to be longer than 4.
- sol1-walk:0 zoom to the inset, both roads coloured, O marked; :1 dot walks O to P in one straight move, legs "1" and "2" dashed, `\sqrt{1^2 + 2^2} = \sqrt5`; :2 Q pops on the first road, PQ draws; :3 PQ = "2", height "2", `\dfrac12 × 2 × 2 = 2` ; :4 OQ highlighted, `\sqrt5`; :5 perpendicular from P to OQ, foot (0.6, 1.2), right-angle mark, "h"; :6 rows `\dfrac12 × \sqrt5 × h = 2`, `\sqrt5 × h = 4`, `h = \dfrac{4}{\sqrt5}`.
- sol1-finish:0 `\dfrac{4}{\sqrt5} ÷ \sqrt5 = \dfrac{4}{5}` with the labels "away ÷ walk"; :1 the inset grows into a triangle walk 5, away 4, along the first road 3 (all three sides labelled: the traps use the 3); :2 back to the big figure, RT = 5, height 6, `5 × 6 =` empty box; :3 30 fills, C ticks, chime at line end; :4 side TL highlighted, `6 × \dfrac54 = 7\dfrac12`, `7\dfrac12 × 4 = 30`.
- sol2-width:0 big figure with the x-axis; horizontal cuts through R and L, dashed; :1 inset: O to F "1", right-angle mark, F to G "2"; :2 `\sqrt{1^2 + 2^2} = \sqrt5`; the road's triangle (0,0), (1,0), (1,2) appears and flips over the bisector of the road and the x-axis onto O, F, G; :3 G lands on the x-axis, the edge y = 2x - 2√5 draws through it, label `\sqrt5`; :4 the left edge, `-\sqrt5`, bracket `2\sqrt5` along the x-axis.
- sol2-corner:0 the second lane's right edge crosses at `\dfrac{3\sqrt5}{2}`, with `1\dfrac12 × \sqrt5` beside it; :1 zoom on the little triangle (√5, 0), (3√5/2, 0), R, base `\dfrac{3\sqrt5}{2} - \sqrt5 = \dfrac{\sqrt5}{2}`, slope marks "1 across, 2 up"; :2 dashed height from R to the middle of the base, `\dfrac{\sqrt5}{2}`.
- sol2-pieces:0 the shape turns 180 degrees about O and lands on itself; R goes to L, height `\dfrac{\sqrt5}{2}` below the axis; :1 middle slice tinted amber: corners R (2.795, 1.118), (-1.677, 1.118), L (-2.795, -1.118), (1.677, -1.118); base `2\sqrt5`, height `\dfrac{\sqrt5}{2} + \dfrac{\sqrt5}{2} = \sqrt5`, `2\sqrt5 × \sqrt5 = 10`; :2 top triangle R, T, (-1.677, 1.118), base and height both `2\sqrt5`; :3 `\dfrac12 × 2\sqrt5 × 2\sqrt5 = 10`, the bottom triangle turns in as its copy, "10"; :4 `10 + 10 + 10 = 30`, tick, chime at the end of the first sentence; pill "friendly slopes: slice flat".
- traps: one card per choice, small figure on each. :0 card B `4 × 6 = 24`, a ghost rectangle beside the real leaning shape; :1 card A `5 × 4 = 20`, side 5 slanting across the lane of 4; :2 card D `6 × 6 = 36`, the side labelled 6 struck out; :3 card E, the 3-4-5 triangle with 3 and 4 swapping places; :4 `4 ÷ \dfrac35 = \dfrac{20}{3}`, `\dfrac{20}{3} × 6 = 40`.
- variant:0 the new roads y = 3x, y = -3x on axes with equations, nothing else; :1 prompt card "distance 3 from y = 3x, distance 4 from y = -3x. Area?". try2:0 pause card (Countdown 5), prompt visible.
- variant-answer:0 lanes 6 and 8 with widths, then the inset O, P (-1, 3), Q (1, 3), `\sqrt{1^2 + 3^2} = \sqrt{10}`; :1 `\dfrac12 × 2 × 3 = 3`; :2 rows `\dfrac12 × \sqrt{10} × h = 3`, `h = \dfrac{6}{\sqrt{10}}`, `\dfrac{6}{\sqrt{10}} ÷ \sqrt{10} = \dfrac{6}{10} = \dfrac35`; :3 "walk 5, 3 away", "walk 10, 6 away", side 10, `10 × 8 =` empty box; :4 80 fills, chime.
  Variant corners, unit 30 px, origin (520, 470): (3.689, 1.581), (0.527, 11.068), (-3.689, -1.581), (-0.527, -11.068) -> px (631, 423), (536, 138), (409, 517), (504, 802).
- recap:0 one road, its two parallel lines draw; :1 the second lane crosses, shape fills, side RT and width 6 pulse; :2 SignOff "See you at the next one!".

## Traps
- A 20: the side of 5 times the lane it slants across (4). - B 24: treated as a rectangle. - D 36: the width 6 used as the side too. - E 40: 3/5 used in place of 4/5.

**Title:** "Four Camps, Two Roads: What's the Area? | AMC 10 Geometry" (bare puzzle).
**Thumb:** chip "AMC 10 Practice", hook "Pitch It Where?" (last word red). Figure: the two roads crossing, big, with one tent and its dashed "2" and "3" with right-angle marks. No lanes, no other camps, no outline, no choices.

Title + thumb pairs considered:
1. Four Camps, Two Roads: What's the Area? + "Pitch It Where?" (chosen)
2. 2 From One Line, 3 From the Other: Area? + "Spot All Four"
3. 24 or 30? The Area Between Four Camps + "Boxed In?"
4. It Looks Like 4 × 6: What's the Area? + "Two Roads Cross"
5. Can You Find the Area of 4 Lost Camps? + "2 Miles, 3 Miles"
Pair 1 beats pair 2: it opens with a picture instead of bare distances, and its thumb asks a question the title does not.
