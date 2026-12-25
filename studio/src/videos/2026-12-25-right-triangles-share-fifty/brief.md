# Builder brief: 2026-12-25-right-triangles-share-fifty

Question `amc_practice_amc10_mock_test_template:c3-011` (AMC 10, level 4).
Prompt: Right triangles \(ABC\) and \(ADC\), with right angles at \(B\) and \(D\), share hypotenuse \(\overline{AC}\) of length \(50\) and lie on opposite sides of line \(AC\). Given that \(AB = 30\) and \(AD = 14\), what is the area of triangle \(ABD\)?
Core trick: two right triangles on one hypotenuse. Box around them + similar triangles gives B's height 24 over AD; or cyclic quadrilateral, Ptolemy (BD = 40), Heron.

Choices A 126, **B 168 (correct)**, C 210, D 264, E 336. Variant: AC = 65, AB = 39, AD = 33 → **594** (BC 52, CD 56, height 36).
58 lines. `verify.py` asserts every number and prints every pixel below. Line refs L0, L1… are 0-based per scene. Captions are already in narration.json; if a line is reworded, move its caption key too.
App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Hook pattern: **guess first** (as assigned): which is bigger, triangle ABD or ADC? Paid off in `traps` L1–L2 (ADC is exactly twice as big).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

Title: "Two Right Triangles, One Hypotenuse | AMC 10 Geometry" (53). **Thumb hook: "Which is bigger?"**
Pairs considered (title hook → thumb hook):
1. "Two Right Triangles, One Hypotenuse" → "Which is bigger?" (chosen)
2. "Think This Area Is 210? Nope!" → "No square corner!"
3. "30, 14 and 50: Find the Middle Area" → "Not 210!"
4. "Two Triangles Back to Back: Find the Third" → "Box it?"
5. "One Box Unlocks This Triangle" → "How tall?"
Why 1 beats 2: it carries the words people search ("right triangles", "hypotenuse"), and the thumb asks the video's own opening question.

## Figure (maths units, y up, to scale; the prompt has no figure, so this is ours)
D (0, 0), A (14, 0), C (0, 48), B (32, 24), box corners F (32, 0) and G (32, 48).
Screen = (300 + 12x, 770 − 12y): D (300, 770), A (468, 770), F (684, 770), B (684, 482), G (684, 194), C (300, 194).
Circle (Solution 2): center (7, 24) → (384, 482), r 25 → 300 px. Its box: x 84–684, y 182–782.
Variant: D (0, 0), A (33, 0), C (0, 56), F (48, 0), B (48, 36), G (48, 56); screen = (250 + 10x, 770 − 10y): D (250, 770), A (580, 770), F (730, 770), B (730, 410), G (730, 210), C (250, 210).
Letters ≥ 48 px with white halos: D left-below, A below, F right-below, B right, G right-above, C left-above. All below-base labels stay above y = 855. Equation panel x ≈ 960–1880.

Colours, same everywhere (figure AND equations): triangle ABD green #0cc281 (light fill); triangle ADC purple #7b61ff (light fill); AC dark ink, thicker. Solution 1 twin triangles: AFB amber, BGC blue; the letter x amber, the letter y teal. Traps #ef4343, correct #21c45d.
ABD and ADC overlap (both contain the part next to AD). Use low-opacity fills plus strong outlines, so both stay readable.

## Global rules: never show X before line Y
- BC, CD lengths: "?" or nothing until sol1-legs. BC = 40 at L1, CD = 48 at L2.
- F, the dashed line A–F and the height FB: not before sol1-height L1. G and the box: not before sol1-box. 
- 24 (as a height), 18 and x, y values: only when sol1-solve / sol1-area say them. 168 outside the choice chips, and the lit B chip: not before sol1-area L1.
- BD = 40 not before sol2-bd L1. In Solution 1 BD is only the unlabelled side of the green triangle.
- "ADC is twice as big" and 336: not before traps L1. The intro shows no numbers and no equals sign.
- Coincidences of this figure, never point at them: B is level with the middle of DC, BD = BC, FB = BG, and the circle just touches line FG at B. Remove F, G and the box before the circle appears.
- Never put a right-angle mark at A: angle BAD is wide (about 127°). Don't print that number.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes
**intro** From frame 0: the figure (C, D, A, B) with both triangles filled, ADC purple and ABD green, no lengths. L0: side AD glows; then the two outlines pulse in turn, once each, equally strong; a "?" between two colour chips "ABD" and "ADC".
**question** Full prompt card + five choice chips on the right at once on L0. L0: outline ABC, then ADC; right-angle marks at B and D. L1: AC glows, "50"; the two triangles tint on either side of it. L2: "30" on AB, "14" on AD, then triangle ABD fills green with "area = ?". L3: name line, nothing new.
**asked** L0: ABC lights (50, 30), then ADC (50, 14). L1: line AC cuts the green triangle: tint its part inside ABC and its part inside ADC differently; "BD = ?" on BD.
**try1** `<Countdown seconds={5}>`; figure, prompt and choices visible.

**sol1-legs** L0: pill "Pythagorean theorem"; "?" on BC and CD. L1: triangle ABC lit; "50² − 30² = 2500 − 900 = 1600", "BC = 40", 40 lands on BC. L2: triangle ADC lit; "50² − 14² = 2500 − 196 = 2304", "CD = 48", 48 lands on CD.
**sol1-height** L0: green triangle only, AD thick with "base 14". Panel "area = ½ · 14 · height". L1: base line extends dashed from A to the right; a drop line falls from B to it, right-angle mark at F, label F; note "outside is fine".
**sol1-box** L0: FB pulses "?"; right-angle mark at D pulses. L1: line grows from F up through B to G; line grows from C across to G; right-angle mark at G. The box D-F-G-C is complete: the video's strong motion beat. L2: AFB fills amber, BGC blue.
**sol1-twins** L0: zoom to B: straight line F–B–G, the 90° mark in the middle between BA and BC, two small arcs (angle ABF, angle CBG). L1: "∠ABF + ∠CBG = 90°"; then triangle AFB: "∠ABF + ∠BAF = 90°". L2: same arc mark on ∠BAF and ∠CBG; "∠BAF = ∠CBG"; lift a copy of AFB out, turn it 90° counterclockwise (as seen on screen, no flip) and grow it by 4/3 until it lies on BGC: A→B, F→G, B→C. L3: "30 : 40 = 3 : 4", AB as 3 equal blocks, BC as 4. L4: labels land one at a time: AF "3x", BG "4x", FB "3y", GC "4y", each pair glowing together.
**sol1-solve** One row per step, earlier rows dim but stay. L0: bottom D–A–F and top C–G glow; "14 + 3x = 4y". L1: right F–B–G and left D–C glow; "3y + 4x = 48". L2: "× 3: 42 + 9x = 12y" and "× 4: 12y + 16x = 192". L3: "42 + 9x" slides into the place of 12y; "42 + 9x + 16x = 192", "42 + 25x = 192". L4: "25x = 192 − 42 = 150", "x = 6". L5: "4y = 14 + 3 · 6 = 14 + 18 = 32", "y = 8".
**sol1-area** Clear the panel. L0: "FB = 3 · 8 = 24" on the drop line. L1: green triangle fills, "½ · 14 · 24 = 168", chip B lights, chime at the END of the line.

**sol2-circle** Box, F, G, x, y all gone; four sides and AC with 30, 40, 48, 14, 50. L0: circle draws with AC as diameter (dot at the center, both halves of AC marked 25). L1: right-angle marks at B and D; each opens onto AC; a faint extra corner slides along the arc and always keeps its right angle, then fades (not along B's or D's label). Pops at B and D. L2: title pill "Ptolemy's theorem"; corners light in order A, B, C, D. L3: diagonals AC and BD glow, "AC · BD"; then pairs AB & CD, BC & AD in two colours: "AC · BD = AB · CD + BC · AD".
**sol2-bd** L0: "50 · BD = 30 · 48 + 40 · 14", each factor flies from its side. L1: "= 1440 + 560 = 2000", "BD = 2000 / 50 = 40", 40 lands on BD.
**sol2-heron** Circle fades, green triangle with 14, 30, 40. L0: pill "Heron's formula"; "area = √( s(s − a)(s − b)(s − c) )", small "s = half the perimeter". L1: "s = (14 + 30 + 40)/2 = 42"; "42 − 14 = 28", "42 − 30 = 12", "42 − 40 = 2". L2: "42 · 28 · 12 · 2 = (6·7)(4·7)(6·4) = 6² · 7² · 4²" (show 12 · 2 = 24 = 6 · 4). L3: "√ = 6 · 7 · 4 = 168", check mark, chime at the end. L4: tip card: two right angles facing one long side → circle.

**traps** Figure left, one card per choice on the right, in spoken order C, E, D, A.
- L0, C: "½ · 14 · 30 = 210", red; a red dashed right-angle mark tried at A and struck out; side check "14² + 30² = 1096, but BD² = 1600".
- L1, E: triangle ADC purple, "½ · 14 · 48 = 336"; the two heights 24 and 48 stand side by side over the same base 14.
- L2: "336 = 2 · 168"; the intro's two chips return: "ADC" lights as bigger, "2×".
- L3, D: "½ · 30 · 40 = 600", "½ · 14 · 48 = 336", "600 − 336 = 264". L4: ABC and ADC tint on the two sides of AC, "side by side, not one inside the other".
- L5, A: "AF = 3 · 6 = 18" along the base line, "½ · 14 · 18 = 126", red; the real height FB = 24 glows green.
**variant** Variant figure (own scale). Card: "Right triangles ABC and ADC, with right angles at B and D, share hypotenuse AC = 65 and lie on opposite sides of line AC. AB = 39, AD = 33. Area of triangle ABD = ?" L0: 65, 39, 33 land as spoken. L1: ABD fills green with "?".
**try2** countdown, figure and card visible.
**variant-sol** L0: "65² − 39² = 2704 = 52²", "65² − 33² = 3136 = 56²"; 52 and 56 land. L1: box draws, "39 : 52 = 3 : 4" (3 · 13 and 4 · 13), labels 3x, 4x, 3y, 4y. L2: "33 + 3x = 4y", "3y + 4x = 56". L3: "99 + 9x + 16x = 224", "25x = 125", "x = 5"; "4y = 33 + 15 = 48", "y = 12". L4: "FB = 3 · 12 = 36". L5: "½ · 33 · 36 = 594", pill, chime at the end.
**recap** L0: small main figure, box snaps on, twin triangles glow. L1: box off, circle on. L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook on two lines "Which is / bigger?" ("bigger?" in red). Right: the main figure big, ADC purple and ABD green with thick outlines, right-angle marks at B and D, side AD thick, a big "?" on the green triangle and one on the purple triangle. No letters, no lengths, no box, no circle, no choices.
