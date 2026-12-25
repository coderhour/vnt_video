# Builder brief: 2026-12-25-tipped-tank-depth

Question `amc_practice_amc10_mock_test_template:c1-937` (AMC 10, level 4).
Prompt: A closed cube-shaped tank with edge \(12\) rests on a face and holds water \(3\) deep. It is tipped over to rest on one edge, with two of its faces making \(45^\circ\) angles with the floor. How deep is the water now?
Choices: A 3, B 3√2, **C 6 (correct, index 2)**, D 6√2, E 9.
Core trick: the area of the water's end stays 12·3 = 36; tipped, that end is a triangle of area h·h, so h = 6.
Variant: edge 25, water 4 deep → **10** (25·4 = 100).
App-first (`"mp4": "pending"`): build the Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
Line numbers below are 1-based within each scene.
Hook pattern: surprise (assigned): deeper, with no water added; paid off in `sol1-answer` line 2.

Title: "Tip the Tank: How Deep Is the Water? | AMC 10 Geometry" (54 chars). **Thumb hook: "Still 3? Nope!"**
Pairs considered: (1) chosen; (2) "Same Water, Deeper Tank: How? | AMC 10 Geometry" + "Nobody Added Any!"; (3) "Water 3 Deep, Then You Tip It | AMC 10 Geometry" + "Now How Much?";
(4) "A Cube of Water on Its Edge | AMC 10 Geometry" + "Deeper? Why?"; (5) "Think It's Still 3 Deep? | AMC 10 Geometry" + "Tip It Over!".
(1) beats (5): it states the whole puzzle and holds the search words "tank / water / deep", while the trap moves to the thumb. No shared words between title and hook.
Query test: "cube tank water tipped depth", "AMC 10 volume tilted tank": covered by the title and description lines 1 and 4.

## Figures
Maths units, y up, floor at y = 0; `X = x0 + u·x`, `Y = y0 − u·y`. All to scale.

**End view, upright** (square seen flat): corners (−6,0) (6,0) (6,12) (−6,12); water = rectangle up to y = 3.
**End view, tipped**: K(0,0) lowest edge, side corners R(8.485,8.485) and L(−8.485,8.485), top T(0,16.971). Water = triangle K(0,0), P(−6,6), Q(6,6); surface PQ is level, 12 wide; foot of the depth line M(0,6).
- Large single view: u = 38, x0 = 430, y0 = 800 → upright X 202..658, Y 344..800, water top Y 686; tipped K(430,800) R(752,478) L(108,478) T(430,155) P(202,572) Q(658,572) M(430,572).
- Two views side by side (sol2): u = 26, y0 = 800; upright x0 = 276 → X 120..432, Y 488..800, center (276,644); tipped x0 = 700 → K(700,800) R(921,579) L(479,579) T(700,359) P(544,644) Q(856,644).
**3D view** (intro, question, asked, try1): point (x, y) of the end face at depth z (0 front, 12 back) is drawn at (x + 0.45z, y + 0.2z), then u = 32, x0 = 400, y0 = 800. The back face is the front face shifted by (5.4, 2.4) units.
- Upright: front, right and top faces visible. Tipped: front, right-lower and right-upper faces visible; the left faces and the hidden back corner L' are dashed or omitted.
- Tipped water: front triangle KPQ, right-lower wall parallelogram K, Q, Q'(11.4,8.4), K'(5.4,2.4), surface P, Q, Q', P'(−0.6,8.4). All edges of the surface that run front to back are parallel to KK'.
- This is an oblique drawing: only the front face shows true angles, so put the 45° marks on the FRONT face only. Draw the floor as a flat strip that runs back in the same (5.4, 2.4) direction, so that KK' lies ON the floor.
**Tipping animation** (never a wrong amount of water): the square turns by angle t from 0° to 45° about one bottom corner (slide it so that corner ends at x = 0). End area is 36 all the way. Depth of the level surface above that corner:
`depth(t) = (3 + 6·tan t)·cos t` while tan t ≤ 1/2, then `6·sqrt(sin 2t)` (checked in verify.py). Clip the turned square at that level to draw the water. Never tween water corners directly and never let the surface tilt. No number readout while it moves.
Right panel for equations from X ≥ 960; math ≥ 48 px; rows end before X = 1880; stage above y ≈ 860.
Colours: water blue `#38a3e8` at about 0.45 opacity, tank outline ink, depth line purple `#7b61ff`, matched parts green `#0cc281`, traps red `#ef4343`.

## Global rules
- 6 as a depth, 2× or C highlighted: only from `sol1-answer` line 1 (chime at END of that line). Before that the depth line carries "?" or "h". No tick marks, ruler or background grid beside the tipped tank.
- The old depth label "3" stays on the upright tank; don't put it beside the tipped one.
- 36 only from `sol1-before` line 3. The word "quarter" and the diagonals only from sol2.
- Surface width 12 (PQ) is never labelled before `sol2-match` line 3.
- Variant: 100, h² and 10 only on their own lines in `variant-answer`; no choices row in the variant.
- "End" always means the flat square end of the tank: show a chip "end view" whenever the figure is flat.

## Scenes
- **intro**: 3D upright tank with water from frame 0; it tips during the line (animation above) and stops at 45° by "deeper". A small "same water" chip on "nobody added a drop". No numbers.
- **question**: full prompt card (all text) + choices row up by about 8 s, 3D tank at left. Line 1: back to upright, edge label 12. Line 2: bracket 3 at the water. Line 3: it tips; the edge on the floor (KK') glows; two 45° arcs at K between the floor and each wall. Line 4: purple dashed depth line K to M with "?". Lines 5–6: choices light up neutrally as read.
- **asked**: 1: name only, the picture stays. 2: depth line draws from M straight down to K, surface and lowest edge glow. 3: small "closed: same water" chip.
- **try1**: pause card, `<Countdown seconds={5}>`, question card and choices visible.
- **sol1-before**: 1: the 3D upright tank turns into the flat end view (cross-fade the depth away; an eye icon looks along the edge). 2: water rectangle glows, labels 12 and 3. 3: row `12 \times 3 = 36`. 4: small 3D upright and tipped tanks at right, the front-to-back length 12 marked on both. 5: row `\text{volume} = \text{end area} \times 12` with "end area" pulsing, then chip `end area = 36`.
- **sol1-shape**: large end view. 1: tipping animation, a spirit-level line on the surface. 2: a faint dashed level line L to R with "half full" (label outside the tank). 3: row `\dfrac{3}{12} < \dfrac12`; our surface sits below L-R; triangle KPQ outlined. 4: depth line K-M labelled h.
- **sol1-square**: 1: K-M splits it, left half KMP green, right half KMQ blue, right-angle marks at M. 2: angle between floor and wall 45°, then between wall and depth line 45° (`90° − 45° = 45°`), on both sides. 3: last angles at P and Q 45°; labels h on MP, MQ and KM. 4: copy the two halves to a clean panel at right (u = 38, K at (1200,700), M at (1200,472), Q at (1428,472)); the left half (outer corner starts at (972,472)) turns 90° CLOCKWISE on screen about K: its outer corner lands on Q (1428,472) and its right-angle corner on (1428,700). Result: square (1200..1428, 472..700). During the turn it passes over the right half; keep both translucent. 5: sides labelled h, row `h \times h = 36` below it at Y ≈ 790 or right of the square from X ≥ 1480.
- **sol1-answer**: 1: `6 \times 6 = 36`, `h = 6`, badge "C 6", chime at END. 2: small upright (3) and tipped (6) end views side by side with brackets, "same water".
- **sol2-quarter**: two views side by side. 1: upright, brackets 3 and 12. 2: `\dfrac{3}{12} = \dfrac14`; three more dashed strips show four equal layers. 3: tipped square beside it, both water areas tagged ¼. 4: clear water and strips in the upright square, draw both diagonals; four triangles tinted. 5: ¼ in each one; right-angle mark at the center, equal ticks on the half-diagonals.
- **sol2-match**: 1: tipped water triangle with its right-angle mark at K (the tank's own corner) and equal ticks on KP, KQ. 2: the upright square's bottom triangle and the water triangle both turn green, "same shape + same area". 3: on the bottom triangle (120,800) (432,800) (276,644): label 12 on its base, 6 as the height from the center down. 4: a copy turns 180° (in empty space, not over the figure), slides onto KPQ and fits exactly; depth line labelled 6. Small C 6 chip. 5: chip "exactly ¼ full".
- **traps**: four red cards in narration order, each with a small tipped end view drawn to scale with the surface at the WRONG depth. A: depth 3, end area `3 × 3 = 9`, "¼ of 36". B (lines 2–3): depth 3√2, `(3\sqrt2)^2 = 18`, "½ of 36". D (line 4): the RIGHT water triangle, wall length KQ marked `6\sqrt2` in red, depth 6 in green; side note `\dfrac{h^2}{2} = 36` = "only one of the two halves" (on screen only, optional). E (lines 5–6): `12 − 3 = 9` as the empty part of the upright tank, then the surface at 9 just above the dashed half-full line L-R; note `6\sqrt2 \approx 8.49 < 9`. Small green C 6 chip stays.
- **variant**: upright end view of a cube, edge 25, water 4 deep, then tipped 45° (same formulas with 25 and 4: `depth(t) = (4 + 12.5·tan t)·cos t` while tan t ≤ 8/25, then `10·sqrt(sin 2t)`), depth "?". u = 18: upright 450 px wide, tipped 636 px high. Text card: "Closed cube, edge 25, water 4 deep. Tipped onto one edge, faces at 45°. New depth?"
- **try2**: pause, `<Countdown seconds={5}>`, variant card visible.
- **variant-answer**: 1: `25 \times 4 = 100` on the upright end. 2: `\dfrac{4}{25} < \dfrac12`, dashed half-full line, triangle outlined. 3: quarter turn again into the h-by-h square, `h \times h = 100`. 4: `10 \times 10 = 100`, `h = 10`, badge "10", chime at END.
- **recap**: 1: the tank tips once more, "same amount". 2: rectangle 36 = triangle 36, note "same length: 12". 3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />` (scene = recap; `at` is 0-based).

## Trap sums
A 3: 3² = 9, a quarter of 36. B 3√2: squared is 18, half of 36. D 6√2: wet wall length, since ½·s² = 36 gives s² = 72 (also ½h² = 36). E 9 = 12 − 3; deeper than 6√2 ≈ 8.49, the half-full depth.
The bank explains only A and D; B and E are worded "you'd get that…".

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px, two lines: "Still 3?" (red) / "Nope!". Figure, big, right half: the 3D tipped tank with blue water on a floor line, purple depth line with a large "?". No 6, no 12, no choices.
