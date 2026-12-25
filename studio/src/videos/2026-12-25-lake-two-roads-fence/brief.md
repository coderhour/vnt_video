# Builder brief: 2026-12-25-lake-two-roads-fence

Question `amc_practice_amc10_geometry_template:c1-286` (AMC 10, level 4).
Prompt: A triangle has side lengths \(17\), \(28\), and \(39\). A circle outside the triangle is tangent to the side of length \(39\) and to the extensions of the other two sides. What is its radius?
Choices: A 5 | B 15 | C 35 | **D 70 (correct)** | E 140. Variant (11, 13, 20; circle across the 20): **33**.
Core trick: excircle radius r: join its center to the corners, area = r(17 + 28 − 39)/2 = 3r, and the area is 210.
Second way: the outside circle is the incircle (radius 5) zoomed ×14 from A (tangent lengths 42 and 3).

`verify.py` asserts every number below. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the line `CHAPTERS` in meta.json with the chapter lines from tts.py.
Hook pattern: real-world setup, as assigned (two roads, a fence, a round lake). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Related but different: `2026-12-15-excircle-centers-triangle` (area of the triangle of three excenters; one exradius is a sub-step), `2026-12-22-four-circles-three-lines` (right triangle, sum of four radii), `2026-12-25-park-between-two-ponds` (radii known, area wanted).

Title: "A Circle Outside the Triangle: How Big? | AMC 10 Geometry". **Thumb hook: "Just Three Sides?"**
Pairs considered: (1) the chosen one; (2) "17, 28, 39 and a Circle Outside | AMC 10 Geometry" + "Where's the Center?" (runner-up); (3) "Two Roads, a Fence and a Round Lake | AMC 10 Geometry" + "Shore to Center?"; (4) "How Wide Is This Lake? No Boat Needed | AMC 10 Geometry" + "Just Three Sides?"; (5) "5 or 70? The Circle Next Door | AMC 10 Geometry" + "Inside or Outside?".
(1) beat (2): it says the picture and the question in words people search, while the thumb adds what makes it look impossible.

Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: side/road A B (17) purple, side/road A C (28) green, fence B C (39) orange, circle/lake light blue with blue outline, radius r blue. Extensions = same colour as their side, dashed. Red only for ✗ and traps.
- **Before `sol1-answer[0]`: never show the TRUE figure with the center or the whole circle (it lets you read off the radius), never write 70, never light choice D.** The plain choice row is fine. The WHOLE view first appears in `sol1-answer[1]`.
- **Never show P or a radius before `sol1-split[0]`; 3r before `sol1-twoways[4]`; x = 8 before `sol1-area[5]`; h = 15 before `[6]`; 210 before `[7]`.**
- **Never show the small inside circle before `sol2-zoom[0]`; 42 before `sol2-big[4]`; t = 3 before `sol2-small[2]`; ×14 before `sol2-small[3]`; small radius 5 (outside the choice row) before `sol2-finish[2]`.**
- **Never show the variant's 5, 12 before `variant-sol[1]`, or 66 / 33 before `variant-sol[2]`.**
- Keep the SKETCH tagged "not to scale". The TRUE views need no tag.
- Maths ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. In JS strings double the KaTeX backslashes.

## Figures (maths plane, y up, equal axes)
**TRUE figure** (fence flat): B (0, 0), C (39, 0), A (13.154, 10.769) = (171/13, 140/13).
Big circle: center P (25, −70), radius 70. Touch points: D (25, 0) on the fence, T (−19.344, −15.837) on ray A→B, U (51.923, −5.385) on ray A→C.
Small circle: center (14, 5), radius 5. Touch points: (14, 0) on the fence, (10.833, 8.869) on A B, (15.923, 9.615) on A C.
A, (14, 5) and P lie on one line.
Three views of it:
- CROP: x −26 to 58, y −26 to 15, about 13 px per unit. Shows the triangle, both extensions, T, U, D and only the top arc of the circle, cut off by the panel edge.
- WHOLE: x −48 to 98, y −142 to 13, about 4.7 px per unit. The triangle is tiny (about 183 × 51 px): thick strokes, no side labels inside.
- CLOSE: x −2 to 41, y −2 to 13, about 22 px per unit. Triangle and small circle only, for `sol2-small` and `sol2-finish`.

**SKETCH** (tag "not to scale"; only for `sol1-split`, `sol1-twoways`): built from a 9, 12, 16 triangle so the tangencies are real and the center fits. LABELS stay 17, 28, 39.
B (0, 0), C (16, 0), A (6.031, 6.680), P (9.5, −21.376), radius 21.376, D (9.5, 0), T (−6.366, −7.051), U (21.400, −3.618).
About 22 px per unit, x −13 to 32, y −25 to 8; the circle's bottom is cut off below P. The angle at A is wide (98°), like the true one (118°).

**FLAT** (`sol1-area`): A (0, 0), C (28, 0), B (−8, 15), foot H (−8, 0). About 24 px per unit. Exact, but do not print −8 or 15 and draw no grid or ticks. Labels "x" on H A, "h" on H B, 28 on A C, 17 on A B, 39 on B C, right-angle mark at H.
Small right triangle H A B, big right triangle H C B.

**VARIANT FLAT** (`variant-sol`): sides 11 (flat), 13, 20: corner (0, 0), other end (11, 0), top (−5, 12), foot (−5, 0). The 20 joins (−5, 12) and (11, 0).
**VARIANT CROP** (`variant`, `try2`): touched side flat, B (0, 0), C (20, 0), A (8.8, 6.6) with A B = 11 and A C = 13, circle center (11, −33), radius 33. View x −14 to 34, y −12 to 9: only the top arc, no center. Touch points (11, 0), (−8.8, −6.6), (27.754, −4.569).

## Scenes
**intro** (≤ 8 s). CROP dressed as a map: cabin at A, two roads, fence, blue lake arc. All visible at frame 0.
- line 0: roads, then fence pulse; T, U, D ping where they touch the shore. line 1: a dashed blue arrow leaves D straight down and runs off the panel, with "?".

**question**: the full question card is up from line 0, CROP on the left, choice row below.
- line 0: 17, 28, 39 light on their sides as read. line 1: circle and D light, small note "tangent = just touches". line 2: dashed extensions draw out to T and U. line 3: each choice lights as read. line 4: nothing new.

**asked**: CROP. line 0: labels A, B, C pop; the fence lights with 39. line 1: chips "17, 28, 39 ✓" and "r = ?".

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-split** (chapter): SKETCH on the left, rows on the right.
- line 0: P appears, then P A, P B, P C draw.
- line 1: P T, P U, P D draw in blue, each labelled r, each with a right-angle mark.
- line 2: triangle P A B fills purple; row: △PAB = 17r/2.
- line 3: the piece B T of the road pulses; the height P T stays lit. Note "base 17, height r".
- line 4: triangle P A C fills green, row 28r/2, height P U lit; at "and P B C" it fills orange, row 39r/2, height P D lit.

**sol1-twoways**: SKETCH, P T / P U / P D faded.
- line 0: outline A→B→P→C→A lights thick.
- line 1: cut A P; purple + green fills; 17r/2 + 28r/2 = 45r/2.
- line 2: cut B C replaces it; △ABC filled yellow + P B C orange; △ABC + 39r/2.
- line 3: 45r/2 = △ABC + 39r/2, then △ABC = (45r − 39r)/2.
- line 4: = 6r/2 = 3r, boxed. Then "area of △ABC = ?".

**sol1-area**: FLAT on the left, rows on the right.
- line 0: the triangle rotates from CROP pose to FLAT (or crossfades); side C A extends past A, height drops from B to H.
- line 1: labels x and h.
- line 2: small triangle fills; x² + h² = 17² = 289.
- line 3: big triangle fills; (28 + x)² + h² = 39² = 1521.
- line 4: 784 + 56x + x² + h² = 1521; minus the row x² + h² = 289; strike BOTH x² and h² in both rows; 784 + 56x = 1232.
- line 5: 56x = 1232 − 784 = 448, x = 8.
- line 6: 8² + 15² = 17² (64 + 225 = 289), h = 15.
- line 7: ½ · 28 · 15 = 210; fill the triangle.

**sol1-answer**
- line 0: 3r = 210 → r = 70. Choice D lights, chime at the END of the line. CROP on the left.
- line 1: the one strong motion beat: camera pulls back from CROP to WHOLE; P and the radius P D labelled 70 appear.

**sol2-zoom** (chapter)
- line 0: CROP; the small circle draws inside the triangle.
- line 1: small circle's two road touch points, T and U ping; the roads stay fixed as faint scaling rays spread from A.
- line 2: a ghost of the small circle grows from A (scale 1 → 14 about A) while CROP pulls back to WHOLE; it stays tangent to both roads all the way and lands on the big circle. No scale number shown.
- line 3: back to CROP: on road A B, bracket A → small touch point and A → T, both "?".

**sol2-big**: CROP, rows on the right.
- line 0: small inset: a point, a circle, two equal tangent segments with tick marks.
- line 1: T, U, D labelled.
- line 2: B T and B D get one tick (purple), C U and C D two ticks (green); BT + CU = BD + DC = 39.
- line 3: AT + AU = 17 + 28 + 39 = 84. line 4: AT = AU = 42.

**sol2-small**: CLOSE, rows on the right.
- line 0: t on both segments from A. line 1: 17 − t from B on A B and on the fence, 28 − t from C on A C and on the fence.
- line 2: (17 − t) + (28 − t) = 39 → 45 − 2t = 39 → t = 3.
- line 3: 42 ÷ 3 = 14; big radius = 14 × small radius.

**sol2-finish**: CLOSE.
- line 0: small center joined to A, B, C; three slices in the side colours; three radii with right-angle marks.
- line 1: 17 + 28 + 39 = 84; area = ½ · 84 · (small radius) = 42 × (small radius). Write "small radius" in words, not r.
- line 2: 210 ÷ 42 = 5, then 5 × 14 = 70. Soft chime at the END.
- line 3: two tip cards: "Area split: fewer steps" and "Zoom: both circles in the picture".

**traps** (chapter): choice row on top, D green. One card per choice.
- line 0, A 5: CLOSE thumbnail, small circle; 210 ÷ 42 = 5 ✗ wrong circle.
- line 1, B 15: (17 + 39 − 28)r/2 = 28r/2 = 14r = 210 → r = 15 ✗ took away 28, not 39. Beside it, the FLAT triangle with the circle under side A C: center (25, −15), radius 15, touching A C at (25, 0) and the extensions of B A and B C.
- line 2, C 35: 6r = 210 → 35 ✗; correct 6r/2 = 210.
- line 3, E 140: WHOLE thumbnail with the full diameter; 2 × 70 = 140 ✗.

**variant** (chapter): VARIANT CROP + card "sides 11, 13, 20". line 0: sides light. line 1: circle and extensions light, "r = ?".
**try2** (pause): `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: VARIANT FLAT + rows.
- line 0: 11 + 13 − 20 = 4, then 4r/2 = 2r = area.
- line 1: figure lies flat, x and h labelled; x² + h² = 13² = 169 and (11 + x)² + h² = 20² = 400.
  Then, before "five" is spoken, subtract: 121 + 22x = 231, x = 5, h = 12 (25 + 144 = 169 ✓).
- line 2: ½ · 11 · 12 = 66; 2r = 66; r = 33. Chime at the END. No choice letter here.

**recap** (chapter): SKETCH again, without the 17, 28, 39 labels: road sides "stretched", fence "touched".
- line 0: P joins A, B, C. line 1: area = r × (stretched + stretched − touched) / 2. line 2: SignOff.

## Thumb
`ThumbFrame` chip "AMC 10 Practice", hook "Just Three" / "**Sides?**" (second line red, 96 px).
Figure, big: CROP with sides labelled 17, 28, 39, solid extensions, the blue arc running off the frame and a "?" inside the circle.
No center, no radius line, no small circle, no answer, no choice row.
