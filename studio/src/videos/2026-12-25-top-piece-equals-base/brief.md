# Brief: 2026-12-25-top-piece-equals-base

Question `amc_practice_amc10_geometry_template:c1-424` (AMC 10, level 4)
Prompt: In acute triangle \(ABC\), the altitudes meet at \(H\), and \(AH=BC\). What is \(\angle BAC\)?
Core trick: with E the foot of the altitude from B, right triangles AEH and BEC are congruent, so AE = BE and angle A = 45 degrees.
Answer: D = 45°. Variant (angle A = 60°, AH = 6, find BC) = 6√3. Hook pattern: "which is bigger / guess first" (as assigned). Sign-off: "You have got this!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here (all acute whole-degree triangles: AH = BC only at 45°).

## Figure (maths plane, y up, to scale, equal axes)
- A (3,15), B (0,0), C (13,0), H (3,2). Feet: D (3,0) on BC, E (9,6) on AC, F (0.5, 2.5) on AB. AH = BC = 13 exactly.
- MAIN view: x -1.5..14.5, y -1.2..16.2, about 46 px per unit. The stage must end above y = 860 px.
- Solution 2: center O (6.5, 6.5), radius 6.5√2 ≈ 9.19, K (13, 13). CIRCLE view: x -3.2..16.2, y -3.2..16.2, about 41 px per unit.
- Angles: B 78.7°, C 56.3°, A 45°. Orange angles HAE = CBE = 33.7°. Never print these measures, only the ones the voice says.
- H is low (2 above BC) and HD is short: put label H to the left of the point, D below the line, F left of AB, E right of AC.
- Coincidences to keep quiet: HE = EC is true (twins), but HE = 2·BH is only this figure's; never mark it. K straight above C is not a coincidence (angle BCK = 90°).
- Fixed colors: AH thick green #0cc281, BC thick purple #7b61ff, orange angle arcs, triangle AEH light green fill, triangle BEC light purple fill. They lie on opposite sides of BE and only touch along HE. Red only for traps.
- AH is part of altitude AD: draw HD thin and grey, so the green piece visibly stops at H.

## Never show X before line Y
- 45° or choice D highlighted: not before sol1-twins line 5 (45°) and line 6 (choice D). No angle readout of any kind at A before that; "?" only.
- Letters: H in the question scene, not in the intro. E and F: E from sol1-pair line 2 (the intro/question/asked figure has unlabelled feet with right-angle marks); D from sol1-angles line 1; F never labelled. K from sol2-circle line 2.
- Orange arcs: arc at A from sol1-angles line 2, arc at B from line 4. "AE = BE" ticks: not before sol1-twins line 3.
- "Congruent": not before sol1-twins line 1. KC = AH: not before sol2-box line 3.
- Variant: √3 not before variant-sol line 2, 6√3 not before line 4.

## Scenes
- intro: frame 0 = triangle with AH green and BC purple, the three altitudes thin grey, no letters, no "=". Line 1: AH pulses on "green piece", BC on "purple base". Line 2: a copy of the green segment turns a quarter turn and lands just under BC, same length; "=" appears; then "?" at the top corner. Keep the copy the same length at every frame.
- question: full question text card (left) complete from the start, MAIN figure right with A, B, C, H. Line 1: the three altitudes draw, H pulses. Line 2: "AH = BC", both glow, then "?" arc at A. Lines 3–4: choices A 30°, B 36°, C 40°, D 45°, E 60° appear as read. Line 5 calm.
- asked: line 1 one altitude drops from A with its right-angle mark; line 2 "acute: every angle < 90°", H glows inside; line 3 note card "AH = BC" and "∠BAC = ?".
- try1: question, choices and figure stay visible, `<Countdown seconds={5}>`.
- sol1-pair (MAIN): line 1 AH and BC glow in turn; line 2 altitude BE draws, label E, right-angle marks at E on both sides of BE; line 3 fill triangle AEH green, "AH = longest side"; line 4 fill triangle BEC purple, "BC = longest side"; line 5 link the two sides with "AH = BC ✓", then "angles?".
- sol1-angles: line 1 label D, right-angle mark at D, outline triangle ADC; line 2 orange arc at A (angle DAC), grey arc at C, row "∠A(orange) = 90° − ∠C"; line 3 outline triangle BEC, the same grey arc at C pulses; line 4 orange arc at B (angle EBC), row "∠B(orange) = 90° − ∠C", then "equal". In the rows use an orange dot, never "∠A", because ∠A means the whole angle BAC.
- sol1-twins: line 1 the aha: a copy of AEH turns 90° counterclockwise about E and lands exactly on BEC (A → B, H → C; for angle t, turn vectors from E (9,6)). It is a true rotation, so every frame is valid; "AEH ≅ BEC". Line 2 pull both twins to the right panel in the same pose (right angle bottom-left), orange dot on each, the leg from orange dot to right angle glows; line 3 "AE = BE", one tick on each in the figure; line 4 fades the twins, shade triangle ABE, right-angle mark at E; line 5 ghost the full square with sides EA and EB: its corners are E (9,6), A (3,15), the fourth corner (-6, 9), B (0,0); shift or shrink the view so it fits; then "∠BAE = 45°"; line 6 "∠BAC = 45°", Answer D, chime at line end.
- sol2-circle (CIRCLE view, clear sol1's marks, keep AH green and BC purple): line 1 circle; line 2 diameter from B through O to K, drawn in that order; line 3 KC and KA draw; line 4 right-angle marks at C (angle BCK) and at A (angle BAK).
- sol2-box: line 1 parallel arrows on KC and AH, right-angle mark at D; line 2 the altitude from C draws through H to AB with its right-angle mark, parallel arrows on KA and CH; line 3 fill parallelogram A-H-C-K, "KC = AH"; line 4 chain "KC = AH = BC".
- sol2-angle: line 1 fade the parallelogram, fill triangle BCK, one tick on BC and KC, "45°" at K; line 2 sight lines from K and from A to B and C, matching arcs at K and A, note "same side of BC, same arc BC"; line 3 "∠BAC = 45°" with a check, chime; line 4 two pills "Solution 1: twin triangles", "Solution 2: circle and diameter".
- traps: a live figure: BC fixed (length 1), angle B fixed at 75°, only the angle at A changes (30° to 60°, always acute). With c = sin(A + 75°)/sin A: A = (c·cos 75°, c·sin 75°), H = (x_A, x_A(1 − x_A)/y_A), E = foot from B on AC. Fit A = 30° (height about 1.87 of BC). Beside it two bars, AH green against BC purple. Line 1: the angle at A slides gently, both orange arcs stay equal. Line 2: "AH / BC = AE / BE". Line 3: stop at 36°, triangle ABE shaded, angle at B 54° marked "bigger", AE glows. Line 4: AE longer than BE, green bar longer than purple. Line 5: red cards one by one: A 30° "AH ≈ 1.73 · BC", B 36° "AH ≈ 1.38 · BC", C 40° "AH ≈ 1.19 · BC". Line 6: red card E 60° beside an equilateral triangle with its altitudes. Line 7: "60°: AH ≈ 0.58 · BC", green bar shorter.
- variant / try2: B (0,0), C (10.392, 0), A (3.144, 8.638), H (3.144, 2.638), E (6.098, 5.117); angles 60°, 70°, 50°. About 70 px per unit. Label A, B, C, H, "60°" at A, "6" on AH, "?" on BC. Do not show the 70° and 50°, and do not label E before variant-sol line 1. Countdown 5 in try2.
- variant-sol: line 1 BE draws, E, right-angle mark, triangle ABE shaded; line 2 ghost the mirror image of ABE across BE to make an equilateral triangle, side labels 1 (AE), √3 (BE), 2 (AB), "BE = √3 · AE"; line 3 fill AEH and BEC, orange arcs, "BC / AH = BE / AE = √3"; line 4 "BC = 6√3", chime at line end.
- recap: line 1 MAIN figure, twins filled, the shared angle at C pulses; line 2 one twin turns onto the other again, "same shape + same longest side = twins"; line 3 `<SignOff text="You have got this!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Green = purple?" ("Green" in green, "purple" in purple). Figure: the MAIN triangle, big, AH thick green and BC thick purple, altitudes thin grey, a bold "?" arc at A. No 45°, no choices.

Title / thumb pairs considered:
1. "3 Altitudes, 0 Lengths: Find the Angle | AMC 10 Geometry" / "Green = purple?" (chosen)
2. "No Lengths Given: Find Angle A | AMC 10 Geometry" / "One tie. Enough?"
3. "AH = BC. What Is Angle A? | AMC 10 Geometry" / "Not 60°!"
4. "Two Hidden Twin Triangles | AMC 10 Geometry" / "Spot them?"
5. "One Tie Locks the Angle | AMC 10 Geometry" / "Which is longer?"
Pair 1 beats pair 2: it carries the search word "altitudes", and its thumb asks the same guess the video opens with.
