# Brief: 2026-12-25-altitudes-cross-radius-13

Question `amc_practice_amc10_geometry_template:c1-418` (AMC 10, level 4)
Prompt: In acute triangle \(ABC\), \(BC=24\) and the circle through \(A\), \(B\) and \(C\) has radius \(13\). The altitudes meet at \(H\). What is \(AH\)?
Core trick: diameter BK makes AHCK a parallelogram, so AH = KC = √(26² − 24²) = 10 (twice the circumcenter's distance to BC).
Answer: B = 10. Variant (radius 10, AH = 12, find BC) = 16. Hook pattern: "real-world setup" (as assigned). Sign-off: "See you at the next one!".
Related, not duplicates: `2026-12-15-orthocenter-aoh-area` (radius 26, BC 48, height given, asks an AREA; AH is a middle step, by slopes) and
`2026-11-30-orthocenter-corner-sum` (three sides given, asks a sum). New here: A is never pinned down, the one-diameter parallelogram, A gliding, the handy-spot shortcut.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.

## Figure (maths plane, y up, equal axes, to scale)
- B (-12, 0), C (12, 0), O (0, 5), radius 13, K (12, 10), M (0, 0).
- MAIN A = (-6.6, 16.2), H = (-6.6, 6.2). Feet: D (-6.6, 0) on BC, E (-1.65, 11.89) on AC, F (-9.6, 7.2) on AB.
- HANDY (solution 2) A = (0, 18), H = (0, 8), foot of the altitude from B on AC = (4.62, 11.08).
- View x -14..14, y -9..19, about 28 px per unit, stage above y = 860 px. Figure left, text / equation rows right.
- Colours: AH thick green, BC purple, diameter BK orange, KC green dashed until "equals", altitudes thin grey.
- Labels: K to the right, C below right, H to the left of its point, O to the lower right of its point.
- Glide: A = (x, 5 + √(169 − x²)), H = A − (0, 10), x only from -9 to 6 (always acute; further right A runs into K and the angle at C reaches 90°).
- D, E, F stay unlabelled; right-angle marks are enough.

## Never show X before line Y
- 10 as the length of AH or KC, and choice B highlighted: not before sol1-calc line 3. 5 as OM: not before sol2-pick line 4. (Both stand in the choice row from the question scene on; that is fine.)
- O: from sol1-diameter line 1. K: from sol1-diameter line 2. M: from sol2-pick line 3. None of them in intro / question / asked / try1. The radius 13 is a pill beside the circle until then, not a segment from a drawn center.
- "AH = KC": not before sol1-box line 5. AH staying constant while A moves: not before sol1-slide. In intro and asked A may glide, but with NO H and no altitudes drawn.
- HM = 8: not before sol2-shape line 5.
- Variant: BC = 16 not before variant-answer line 4; O and K of the variant not before variant-answer line 1.

## Scenes
- intro: frame 0 = top view of a round ice rink (the circle, pale blue) with three skater dots; no letters. Line 1: dots pulse. Line 2: the bottom two joined by a purple segment "24 m"; the third dot glides along the top arc (x -9 to 6) with "?" above it. No 13 or 26 on screen.
- question: rink fades to the MAIN figure; full question card complete from the start. Line 1: letters A, B, C, triangle, "BC = 24". Line 2: pill "radius 13", three altitudes draw, H, then "AH = ?". Lines 3-4: choices A 5, B 10, C 12, D 13, E 26 appear as read. Line 5 calm.
- asked: line 1 the altitude from A drops, right-angle mark; line 2 all three, H pulses, AH glows; line 3 note "acute: every angle < 90°"; altitudes and H fade, then A glides with "?".
- try1: question, choices and MAIN figure visible, `<Countdown seconds={5}>`.
- sol1-diameter: line 1 O appears with one radius OB "13"; line 2 the line grows B → O → K in that order, label K; line 3 "BK = 2 × 13 = 26"; line 4 the two half-circle arcs glow, a small ghost point on the lower arc shows a right angle to B and K; line 5 sides KC and KA draw, right-angle marks at C (BCK) and A (BAK).
- sol1-box: line 1 AH and KC glow, right-angle marks on BC at D and C, parallel arrows; line 2 the altitude from C draws through H to AB with its right-angle mark; line 3 the right-angle mark at A (KA and AB) pulses, double parallel arrows on CH and KA; line 4 fill parallelogram A-H-C-K; line 5 "AH = KC", one tick on each. This is the aha: a copy of KC slides along CH onto AH (shift (-18.6, 6.2), true translation).
- sol1-calc: line 1 fade the parallelogram, fill triangle BCK, "26" on BK, "24" on BC, "?" on KC; line 2 rows "KC² = 26² − 24²", "676 − 576 = 100"; line 3 "KC = √100 = 10", "AH = 10", choice B, chime at line end.
- sol1-slide: line 1 A glides (formula above), H, altitudes and parallelogram follow live, tag "10" rides on AH; line 2 B, C, K get pin icons, KC pulses.
- sol2-pick: line 1 clear solution 1; circle, B, C stay, "A = ?"; line 2 ghost dots along the top arc from x -9 to 9; line 3 A lands at (0, 18), M, vertical line through O; line 4 triangle OMB, "12", "13", then "OM = 5"; line 5 "13" on OA, then "AM = 5 + 13 = 18"; line 6 "18 > 12" with the half-angle at A marked "< 45°" twice, a check.
- sol2-shape: line 1 fill BMH orange and AMC blue (they overlap: use outlines plus pulled-out copies in the right panel, same orientation of matching legs); line 2 altitude from B with right-angle mark on AC, arc at B, "∠HBM = 90° − ∠C"; line 3 same arc at A, "∠CAM = 90° − ∠C", "same shape"; line 4 "12 / 18 = 2/3"; line 5 "HM = 2/3 × 12 = 8", "AH = 18 − 8 = 10", check, chime; line 6 two pills "handy spot: fast", "diameter: shows why".
- traps (MAIN figure with O, K, M): line 1 red card A 5, OM glows; line 2 triangle BCK with ticks BO = OK and BM = MC, "KC = 2 × OM = 2 × 5"; line 3 red card C 12 "24 ÷ 2", MC glows; line 4 red card D 13, AO glows next to AH; line 5 red card E 26, BK glows, "longest side", KC marked shorter.
- variant / try2: B (-8, 0), C (8, 0), circle center (0, 6), radius 10, A (-4, 15.165), H (-4, 3.165). Pill "radius 10", "12" on AH, "?" on BC. Center not drawn. About 36 px per unit. Countdown 5 in try2.
- variant-answer: line 1 center, diameter to K (8, 12), "BK = 2 × 10 = 20"; line 2 parallelogram fill, "KC = AH = 12"; line 3 right-angle mark at C, rows "BC² = 20² − 12²", "400 − 144"; line 4 "= 256", "BC = √256 = 16", chime at line end.
- recap: line 1 MAIN figure, diameter then parallelogram; line 2 O to M drops, card "AH = 2 × OM"; line 3 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice". Hook "One corner unknown?" ("unknown?" in red). Figure: the circle big, BC thick purple with "24", the MAIN triangle with AH thick green and a "?" on it, two faint ghost A dots on the top arc at x = -9 and x = 6. No O, no K, no 10, no choices.

Title / thumb pairs considered:
1. "3 Altitudes Meet at H: How Long Is AH? | AMC 10 Geometry" / "One corner unknown?" (chosen)
2. "Radius 13, Side 24: Find AH | AMC 10 Geometry" / "Where do they cross?"
3. "Can You Find AH Without Knowing A? | AMC 10 Geometry" / "Three heights, one point"
4. "The Orthocenter Shortcut | AMC 10 Geometry" / "Draw one line"
5. "5 or 10? How Long Is AH? | AMC 10 Geometry" / "Stop too soon?"
Pair 1 beats pair 2: it names the altitudes a searcher types, and its thumb adds the odd part (a missing corner) instead of more numbers.
