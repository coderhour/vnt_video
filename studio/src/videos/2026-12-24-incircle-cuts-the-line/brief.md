# Brief: 2026-12-24-incircle-cuts-the-line

Question amc_practice_amc10_geometry_template:c1-574. Answer C = 6√10/5. Variant (12-35-37 triangle) = 120/13. Hook pattern: guess first (top or bottom piece?). Sign-off: "Now go try the variant again without me!".
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py.

## Figure (maths plane, y up, to scale, equal axes)
- C (0,0), B (8,0), A (0,6). Circle center O (2,2), radius 2. D (2,0). X (0.8, 3.6). Right-angle mark at C.
- Helpers: P (0,2) = touch point on AC. T (2,4) = top of the circle (inside the triangle, 0.5 below AB). M (1.4, 1.8) = midpoint of XD. Touch point on AB: (3.2, 3.6), used only as an unlabeled dot in setup-radius.
- FULL view: x -0.8..8.6, y -0.8..6.6, about 95 px per unit. ZOOM view: x -0.7..4.4, y -0.5..6.3, about 108 px per unit (sol1-diameter to sol2-use; let AB and BC run off the zoom edge).
- Fixed colors: AX (top piece) secondary purple #7b61ff, XD (bottom piece) primary green #0cc281, circle dark/neutral, tangent AP one other accent (orange). Keep them the same in rows, traps, variant and Thumb. Red only for traps.
- Labels: A above, C lower left, B right, D below BC, X just left of the slanted line (there is about 0.8 unit between X and AC, so check it does not touch AC), O right of the center, T above right, P left of AC, M right of the slanted line but not on OM. The "6" label stays left of AC above P's label; "8" is below BC, right of D's label.
- X and the unlabeled AB touch point happen to be at the same height. Never draw a line between them, and hide that dot after setup-radius.
- OM is short (0.63 units). In sol2 use ZOOM, a thick line, and the right-angle mark at M.

## Never show X before line Y
- r = 2, CD = 2, or any numeric radius: not before setup-radius line 5. Before that, the label is "r".
- AD = 2√10: only as choice E before setup-ad line 2.
- 6√10/5 as the length of XD, or choice C highlighted: not before sol1-similar line 6.
- AX = 4√10/5 as a length: not before sol2-use line 2.
- Which piece is longer: not before sol2-use line 5. In the intro color both pieces with equal weight, no lengths.
- T, P, O, M labels: only from the line that introduces them (T sol1-diameter 1, P sol2-rule 1, O and M sol2-rule 3). In setup-radius the center is an unlabeled dot.
- Variant r, AD, AX, 120/13: not before their own lines in variant-sol.

## Scenes
- intro: frame 0 has the FULL figure: triangle, circle, AD with its two colored pieces. Line 1: a dot at X pulses. Line 2: top piece pulses on "top", bottom piece on "bottom", then a "?" beside each.
- question: the full question text card (left) is complete from the start of the scene, figure right. Line 1 right-angle mark at C; line 2 labels 6 and 8, then the circle and D pulse; line 3 AD, X, then XD glows with "?". Lines 4–5 choices appear as read, with \dfrac: A 4√10/5, B √10, C 6√10/5, D 8√10/5, E 2√10. Line 6 calm.
- asked: line 1 the three touch points pulse; line 2 XD thick green with "XD = ?", AX fades.
- try1: question, choices and figure stay visible, Countdown 5.
- setup-radius: line 1 radius drawn from the center to D, "r"; line 2 radii to AC and BC with right-angle marks, the r-by-r square at C shaded, "CD = r"; line 3 bracket "6 − r" on AC above the square and "8 − r" on BC right of D; line 4 the same two lengths copied (travel) onto AB from A and from B, meeting at the touch dot; line 5 rows "AB = √(6² + 8²) = 10", "(6 − r) + (8 − r) = 10", "14 − 2r = 10", "r = 2".
- setup-ad: line 1 shade triangle ACD, legs 6 and 2; line 2 "6² + 2² = 40", "AD = √40 = √(4 · 10) = 2√10".
- sol1-diameter (ZOOM): line 1 vertical DT grows from D to T, label 4, "T"; line 2 TX drawn, right-angle mark at X, small note "faces the diameter → 90°"; line 3 triangles DXT and ACD shaded in two tints, right-angle marks at X and C both pulse.
- sol1-similar: line 1 parallel arrows on TD and AC, matching angle arcs (18.4° each, so use a large arc radius of about 1 unit) at D (between DT and DA) and at A (between AC and AD), note "alternate angles". Line 2 pull copies of both triangles to the right panel, turned the same way up: right angle bottom-left, long leg vertical; big: legs 6 and 2, hypotenuse 2√10; small: long leg XD, hypotenuse 4. The small one is a mirror image, so flip it during the move. Keep true sizes. Line 3 "AC / AD = 6 / (2√10)"; line 4 "XD / 4 = 6 / (2√10)", then "XD = (4 · 6) / (2√10)"; line 5 "= 12/√10 = 12√10 / 10"; line 6 "= 6√10 / 5", Answer C, chime at line end.
- sol2-rule (ZOOM, clear all of sol1's lines): line 1 P dot, AP thick orange, "AP = 6 − 2 = 4"; line 2 rule card "AX · AD = AP²"; line 3 O, OM with the right-angle mark at M, equal ticks on XM and MD (note: "OX = OD, so M is the middle"); line 4 rows "AX = AM − MD" (MD = XM by the ticks), "AD = AM + MD"; line 5 "AX · AD = AM² − MD²".
- sol2-why: line 1 shade right triangle AMO, "AM² = AO² − OM²"; line 2 shade right triangle DMO with OD labeled "radius", "MD² = OD² − OM²"; line 3 stack and subtract, strike both OM², "AM² − MD² = AO² − OD²"; line 4 shade right triangle APO with the right-angle mark at P, "OD = OP", "AO² − OP² = AP²", then the rule card gets a check.
- sol2-use: line 1 "AX · 2√10 = 4² = 16"; line 2 "AX = 16/(2√10) = 8/√10 = 8√10/10 = 4√10/5" (two rows); line 3 "AD = 2√10 = 10√10/5"; line 4 "XD = 10√10/5 − 4√10/5 = 6√10/5" with a check, chime; line 5 the pieces AX and XD laid side by side as bars in the ratio 4 : 6, the bottom one glows; line 6 pill "tangent + line from the same point".
- traps (red cards, one per line, mini figure beside): A highlights AX, "4√10/5 = AX"; E highlights all of AD, "2√10 = AD"; B puts a midpoint tick at (1, 3) on AD beside the real X (0.8, 3.6), "½ · 2√10 = √10", "X is not the midpoint"; D "16/√10 = 8√10/5" with "should be 16/(2√10)" (the lost 2 in red).
- variant / try2: C (0,0), B (35,0), A (0,12), circle center (5,5), radius 5, D (5,0), X (245/169, 1440/169) = (1.45, 8.52). About 26 px per unit (910 × 312). Labels 12, 35, 37 only. T would be close to AB, so do not draw it. Countdown 5 in try2.
- variant-sol: line 1 "(12 − r) + (35 − r) = 37", "47 − 2r = 37", "r = 5"; line 2 "CD = 5", "5² + 12² = 169", "AD = 13"; line 3 "AP = 12 − 5 = 7", "AX · 13 = 7² = 49"; line 4 "AX = 49/13", "AD = 13 = 169/13"; line 5 "XD = 169/13 − 49/13 = 120/13", chime at line end.
- recap: line 1 general figure (outside point, circle, tangent, line) with "tangent² = near × far"; near = distance to the first crossing, far = distance to the second crossing, both bracketed from the outside point; line 2 the main figure with XD glowing; line 3 `<SignOff text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "Which is longer?". Figure: triangle and circle, big, AD very thick with the purple top piece and the green bottom piece, a "?" beside each, dot at X. No lengths of the pieces and no letters needed except maybe 6 and 8.

Title / thumb pairs considered:
1. "The Incircle Cuts This Line, but Where? | AMC 10 Geometry" / "Which is longer?" (chosen)
2. "Line Through an Incircle: Not Cut in Half! | AMC 10 Geometry" / "Think it's √10?"
3. "6-8-10 Triangle, One Circle, One Cut | AMC 10 Geometry" / "Top or bottom?"
4. "How Much of This Line Is in the Circle? | AMC 10 Geometry" / "Measure the inside"
5. "Tangent Squared Finds This Chord | AMC 10 Geometry" / "One quick rule"
Pair 1 beats pair 2: it asks the same guess as the opening line without ruling out a choice, and it still carries the search word "incircle".
