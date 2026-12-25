# Builder brief: 2026-12-24-cube-slanted-cut-tip

Question `amc_practice_amc10_mock_test_template:c1-934` (AMC 10, level 4). Cube edge 6, M = midpoint of EF, N = midpoint of EH, flat cut
B-D-N-M; volume of A's piece = **63, choice C** (correct_index 2). Choices A 36, B 54, C 63, D 72, E 81.
Variant: same cube, EM = EN = 2 → **52** (54 − 2; tall height 9, tip height 3).
App-first (`"mp4": "pending"`): build the Composition + Thumb, check stills, do NOT render video.mp4. Replace "CHAPTERS" in meta.json with the tts.py chapter lines.
Line numbers below are 1-based within each scene.
Hook pattern: which is bigger / guess first (assigned): "more than a quarter, or less?"; paid off in `sol1-answer` lines 2–3 (54 < 63).
Related but not duplicate: `2026-12-15-cube-cut-three-points` (another plane; two side corners poke out, no cut-off tip above the cube).

Title: "Slanted Cut in a Cube: What's A's Share? | AMC 10 Geometry" (58 chars). **Thumb hook: "More Than ¼?"**
Pairs considered: (1) chosen; (2) "Cube Cut Through B, D and 2 Midpoints | AMC 10 Geometry" + "Where's the Tip?"; (3) "Think It's 72? One Cut in a Cube | AMC 10 Geometry"
+ "Lose the Tip!"; (4) "The Pyramid Hiding in a Cut Cube | AMC 10 Geometry" + "Look Up!"; (5) "One Flat Cut, Two Pieces of Cube | AMC 10 Geometry" + "Bigger Than ¼?".
(1) beats (3): 72 is a listed trap, but naming it hints at the method; the share question makes a viewer guess at once. No shared words between title and hook.

## Projection (one for the whole video, same view as the bank figure)
Maths coordinates: x right, y back, z up. A(0,0,0) B(6,0,0) C(6,6,0) D(0,6,0) E(0,0,6) F(6,0,6) G(6,6,6) H(0,6,6), M(3,0,6), N(0,3,6), P(0,0,12).
`X = x0 + u·(x + 0.41·y)`, `Y = y0 − u·(z + 0.287·y)`.
- Cube scenes (intro, question, asked, sol2, traps thumbnails scaled): u = 80, x0 = 130, y0 = 800 → cube spans X 130..807, Y 182..800.
  Points: A(130,800) B(610,800) C(807,662) D(327,662) E(130,320) F(610,320) G(807,182) H(327,182) M(370,320) N(228,251).
- Tall scenes (sol1-*, variant-answer): u = 58, x0 = 130, y0 = 810 → P(130,114), A(130,810), B(478,810), D(273,710), E(130,462), M(304,462), N(201,412), F(478,462), H(273,362), G(621,362), C(621,710).
  B, M, P are collinear on screen, and so are D, N, P: check it on a still.
  Tween u/x0/y0 between the two views; don't jump-cut.
- Keep labels off the lines: A lower left, B below right, C right, D just right of its corner (never on DH), E left, F to the right and just above its corner, G up-right, H up-left, M above, N up-left, P right of the point.
- Right panel for equations from X ≥ 940, math ≥ 48 px, rows end before X = 1880; stage above y ≈ 860.

Dashed/solid (we see the front, right and top faces; left, back, bottom and the cut face of A's piece are hidden):
- Whole cube: AD, DC, DH dashed; the rest solid. Cut lines: BM and MN solid (on visible faces), BD and DN dashed.
- A's piece alone: solid AB, BM, MN, NE, EA, EM; dashed AD, BD, DN.
- Tall pyramid P-ABD alone: solid AB, BP, PA; dashed AD, BD, PD. Its outline is triangle A-B-P; D, N lie inside the outline. EMN inside it: EM solid, EN and MN dashed.
- Triangles ABD and EMN are RIGHT triangles at A / E; the slanted projection doesn't show that, so put a small right-angle mark (drawn as a projected parallelogram) at A and at E.
Colours: A's piece green `#0cc281` (translucent, about 0.3 so dashed lines show); other piece light grey; tip purple `#7b61ff`; cut quadrilateral BDNM amber `#f59e0b`; traps red `#ef4343`.

## Global rules
- No 72, 9, 63 or "72 − 9" before the line that says it (outside the choices row). 63 as the answer / C highlighted: only from `sol1-answer` line 1, chime at END of that line.
- No point P, no stretched lines and no tall pyramid before `sol1-stretch` line 3 (none in intro, question, asked, try1, Thumb).
- The hook verdict ("more than ¼", 54 as a quarter) only at `sol1-answer` lines 2–3.
- Variant: 54, 2, 52 and heights 9 / 3 only on their own lines in `variant-answer`; no choices row in the variant.
- Any "tip" picture sits ABOVE the top face, outside the cube. Volume rows use `\dfrac{1}{3}` and `\dfrac{9}{2}`.

## Scenes
- **intro**: from frame 0 the whole cube with labels A (big, green) and the amber cut; line 1: A's piece tints green, the other piece slides right/back about 60 px and returns; right side: two big cards "more than ¼" / "less than ¼" with a "?". Line 2: the cards pulse. No numbers besides ¼.
- **question**: full prompt card (all text) + choices row, up by about 8 s, cube at left with "6" on AB. Line 1: ABCD glow, then EFGH. Line 2: M and N dots pop, equal ticks on EM = MF and EN = NH. Line 3: the cut draws B→M→N→D→B. Line 4: A's piece tints green. Lines 5–6: choices light up neutrally as read.
- **asked**: line 1 name only (piece stays on screen). Line 2: grey piece fades away, triangle ABD highlighted, labels 6, 6 on AB, AD + right-angle mark. Line 3: triangle EMN highlighted, labels 3, 3 on EM, EN + right-angle mark; beside it both triangles drawn flat at the same scale (legs 6,6 and 3,3).
- **try1**: pause card, `<Countdown seconds={5}>`, question card with choices visible, no added labels.
- **sol1-stretch**: 1: A's piece, width arrows shrinking 6 → 3 with a "?" above it. 2–5 use a FLAT front-face panel on the right beside the 3D picture: coordinates u = 50, A(1050,790), B(1350,790), E(1050,490), F(1350,490), M(1200,490), P(1050,190). 2: draw B→M. 3: step triangle: up 6, left 3; then the leftover EM = 3 in amber. 4: dashed continuation from M: left 3, up 6 (same step triangle, copied). 5: point P with label, EP = 6; dashed AE extended. The same lines grow in the 3D picture at the same time. 6: the left face does the same in 3D: D→N→P dashed; optional second flat panel u = 50, A(1550,790), D(1850,790), E(1550,490), N(1700,490), P(1550,190) with 6 / 3 labels (label it "left face, seen flat").
- **sol1-big**: 1: tall pyramid outlined green, tip shaded purple with a scissors-like dashed line at EMN. 2: base ABD, row `\dfrac12·6·6 = 18`. 3: bracket AP, `6 + 6 = 12`. 4: `V = \dfrac13·base·height`. 5: `\dfrac13·18·12 = 72`.
- **sol1-tip**: 1: tip lifts about 30 px above the cube, EMN highlighted. 2: `\dfrac12·3·3 = \dfrac92`, bracket EP = 6. 3: `\dfrac13·\dfrac92·6 = 9`. 4: paired lengths 3↔6 (EM↔AB), 3↔6 (EN↔AD), 6↔12 (EP↔AP), each "½". 5: `\left(\dfrac12\right)^3 = \dfrac18`, `\dfrac18·72 = 9`, small check.
- **sol1-answer**: 1: tip floats off and fades, `72 − 9 = 63`, answer badge "C 63", chime at END. 2: cube view, `6·6·6 = 216`, `216 ÷ 4 = 54`. 3: the intro cards return, `63 > 54`, tick on "more than ¼".
- **sol2-corner**: cube-scene projection, only A's piece. 1: piece alone. 2: slice EBD (draw EB solid on the front face, ED and BD dashed), then the upper part slides by (+90, −50) px. 3: ABD highlighted, bracket AE = 6. 4: `\dfrac13·18·6 = 36` under a green chip "corner".
- **sol2-rest**: 1: the upper part (E, B, D, N, M) with slice EBN, its two parts separate; draw them side by side in different tints (EMN+B purple; END+B blue). Move them only by translation. 2: EMN on top, `\dfrac92`. 3: vertical dashed drop of 6 from the top-face plane to B (use edge FB, label 6), `\dfrac13·\dfrac92·6 = 9`. 4–5: FLAT left-face panel (label "left face, seen flat"), u = 60, A(1050,800), D(1410,800), E(1050,440), H(1410,440), N(1230,440): triangle E-N-D filled; EN = 3; the height is OUTSIDE the triangle: dashed extension of EN to H, then HD = 6 with a right-angle mark at H. Row `\dfrac12·3·6 = 9`. Move this panel or clear rows so nothing overlaps. 6: edge AB = 6 marked square to the left face, `\dfrac13·9·6 = 18`.
- **sol2-sum**: 1: three parts slide back together, `36 + 9 + 18 = 63`, C chip. 2: two method cards "Stretch: sides meet at one point" / "Slice: always inside the solid".
- **traps**: four red cards in narration order: D `72` tall pyramid, the tip outside the cube outlined red; B `72 − 9 − 9 = 54` (two tips, second crossed out); E `72 + 9 = 81` (plus sign crossed); A `6·6 = 36` one face with "area, not volume" + corner pyramid `36` and faded missing parts `9` and `18`. Small green C 63 chip stays.
- **variant**: cube with EM = 2, EN = 2: M(2,0,6), N(0,2,6), labels 2, 2, edge 6. Text: "Edge 6, EM = EN = 2. Cut through B, D, N, M. Volume of A's piece?" No ticks for midpoints.
- **try2**: pause, `<Countdown seconds={5}>`, variant card visible.
- **variant-answer**: tall view; P is now (0,0,9). Flat front face, u = 50, A(1050,790), B(1350,790), E(1050,490), M(1150,490), P(1050,340); clear it before rows 4–7 if tight. 1: up 6, left 4. 2: left 2, up 3 (`4 → 2` and `6 → 3`, each halved). 3: `6 + 3 = 9`. 4: `\dfrac13·18·9 = 54`. 5: `\dfrac12·2·2 = 2`, tip height 3. 6: `\dfrac13·2·3 = 2`. 7: `54 − 2 = 52`, badge, chime at END.
- **recap**: 1: A's piece, sides stretch to P. 2: "tall pyramid − tip" with the two shapes as icons, minus sign shown once. 3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />` (scene = recap; `at` is 0-based).

## Trap sums
D 72 = whole tall pyramid; B 72 − 9 − 9 = 54; E 72 + 9 = 81; A 6 × 6 = 36 (= corner pyramid ⅓ · 18 · 6).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "More Than ¼?" ("¼" in green). Figure, big, right half: the cube with A's piece solid green, the other piece light grey slid back/right a little, amber cut edge, label A only. No P, no volumes, no choices.
