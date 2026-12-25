# Builder brief: 2026-12-25-four-hinged-sticks

Question `amc_practice_amc10_mixed_template:c2-012` (AMC 10, level 4).
Prompt: Quadrilateral \(ABCD\) is inscribed in a circle, with \(AB=25\), \(BC=60\), \(CD=63\), and \(DA=16\). What is the length of diagonal \(BD\)?
Core trick: 25² + 60² = 63² + 16² = 65², so the hidden diagonal AC is a diameter (right angles at B and D, not given); then a box or Ptolemy gives BD.

Choices A 36, B 38, **C 39 (correct)**, D 52, E 65. Variant: AB = 7, BC = 15, CD = 20, DA = 24, find AC → **20** (twist: the diameter is now BD = 25).
57 lines. `verify.py` asserts every number and prints every pixel below. Line refs L0, L1… are 0-based per scene. Captions that need letters or symbols are in narration.json; if a line is reworded, move its caption key too.
App-first (`"mp4": "pending"`): scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Hook pattern: **surprise** (as assigned): four hinged sticks bend freely, but the circle locks them into one shape. Paid off in `key-seesaw`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Near siblings, not duplicates: `right-triangles-share-fifty` and `half-circle-window-bars` GIVE the right angles or the diameter. Here finding them is the point, so give `key-squares` / `key-seesaw` the most care.

Title: "4 Hinged Sticks, 1 Circle: Find BD | AMC 10 Geometry" (52). **Thumb hook: "How far across?"**
Pairs considered (title hook → thumb hook):
1. "4 Hinged Sticks, 1 Circle: Find BD" → "How far across?" (chosen)
2. "Only 4 Sides Given: Find the Diagonal" → "What locks it?"
3. "25, 60, 63, 16 on a Circle: Find BD" → "No angles given?"
4. "39 or 65? Which Diagonal Is It?" → "Pick one!"
5. "The 10-Second Trick for This Diagonal" → "Square them?"
Why 1 beats 2: it names an object you can picture, and the thumb asks the actual question. 3 is a number string, 4 shows the answer, 5 gives away the trick.

## Figure (maths units, y up, to scale; the prompt has no figure, so this is ours)
D (0, 0), A (16, 0), B (36, 15), C (0, 63); box corners F (36, 0), G (36, 63). Circle center O (8, 31.5), radius 32.5. Scale 9.5 px per unit; O is always at screen (476, 470.75), r 308.75.
- *Tilted view* (intro through key-seesaw, traps E, Thumb): the upright view turned 35° counterclockwise about O. A (709.9, 672.3), B (783.8, 446.6), C (242.1, 269.2), D (585.4, 759.5).
- *Upright view* (from sol1-box on) = (400 + 9.5x, 770 − 9.5y): D (400, 770), A (552, 770), F (742, 770), B (742, 627.5), G (742, 171.5), C (400, 171.5).
- *Variant view* (own scale) = (290 + 24x, 758 − 24y) for A (0, 0), B (7, 0), C (16, 12), D (0, 24): A (290, 758), B (458, 758), C (674, 470), D (290, 182); circle center (374, 470), r 300.
Letters ≥ 48 px with white halos, outside the circle in the tilted and variant views. Upright: D left-below, A below, F right-below, B right, G right-above, C left-above. Labels below the base stay above y = 855. Equation panel x ≈ 940–1880.

Colours, same in figure AND equations: AB and BC (triangle ABC) green #0cc281; CD and DA (triangle CDA) purple #7b61ff; BD dark ink, thick; AC amber; circle grey. Box triangles: AFB blue, BGC teal; the letter x amber-dark, the letter y teal-dark. Traps #ef4343, correct #21c45d.

**Hinge motion** (intro, key-seesaw): sticks never change length. Drive it by the length t = AC: put A and C on a fixed line, t apart, centred on O; place B (25 from A, 60 from C) on one side and D (16 from A, 63 from C) on the other. Valid for 47 < t < 79; use 54 to 76 and settle at exactly 65. Never tween corners directly.

## Global rules: never show X before line Y
- No right-angle mark at B or D, and no text saying "right angle" or "diameter", before key-squares L0. Marks at B and D there are dashed with "?"; they turn solid only at key-seesaw L5.
- AC is not drawn before key-squares L3 (the intro hinge uses it only as hidden geometry). 65 (outside the chips) not before key-squares L3; 4225 not before L1.
- Never mark O or a radius.
- F, G and the box: not before sol1-box L1. 36, 15, x = 4, y = 3 only as sol1-solve / sol1-finish say them.
- BD carries "?" until sol1-finish L2; 39 and the lit C chip not before that, and only after the pause in the line. In Solution 2, BD goes back to "?" until sol2-use L2.
- No degree values except 90° and 180°. The seesaw panel shows "< 90°", "> 90°", "< 65", "> 65", never decimals.
- In the variant, no right-angle marks, no drawn BD, no 25 before variant-sol says them. AC = CD = 20 there is a true coincidence; don't point at it.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes
**intro** Frame 0: the four sticks with hinge dots, tilted view, no letters, no numbers, bending. L0: hinge motion, t swings 54 → 76 → 54. L1: t settles at 65; the circle draws through the four hinges as it stops, and the dots pulse on "all four corners". Small note: "same order, sides not crossing".
**question** Full prompt card + five choice chips on the right at once on L0. L0: A, B, C, D letters pop, circle glows. L1: 25, 60, 63, 16 land on their sides as spoken. L2: BD draws, "?". L3: name line, nothing new.
**asked** L0: corner dots pulse; the four side labels glow; empty angle wedges with "?" at the corners flash and go; BD glows.
**try1** `<Countdown seconds={5}>`; figure, prompt and choices visible.

**key-squares** BD fades to a thin ghost for both key scenes. L0: pill "Test for right angles"; dashed square marks with "?" at B and D. L1: AB, BC glow; "25² + 60² = 625 + 3600 = 4225". L2: CD, DA glow; "63² + 16² = 3969 + 256 = 4225"; both 4225 flash together. L3: "4225 = 65²"; AC draws in amber; triangles ABC and CDA tint; card "IF ∠B = 90° and ∠D = 90°: AC = 65 from both sides".
**key-seesaw** The aha; strong motion beat at L5. L0: angle B wedge beams to the arc from A to C that passes D; "angle = ½ × its arc". L1: angle D beams to the other arc from A to C, through B; the two arcs (two colours) join into the full circle; "∠B + ∠D = ½ × 360° = 180°". L2: circle fades; pull the two triangles apart: ABC on the left, CDA on the right. ABC closes up (AB, BC fixed length), "∠B < 90°", its AC bar shrinks below a dashed 65 mark, "AC < 65". Use ∠B = 70° for the picture (AC ≈ 56.6). L3: CDA opens to ∠D = 110° (AC ≈ 70.1), "∠D > 90°", bar passes the 65 mark, "AC > 65". L4: the two AC bars side by side with "≠"; then swap: ∠B > 90° gives "> 65", ∠D < 90° gives "< 65", "≠" again. L5: both return to 90°, bars equal at 65, the triangles snap back together inside the circle, right-angle marks at B and D turn solid, "AC = 65" lands on AC. Small line: "so AC is a diameter".

**sol1-box** L0: AC and circle fade to faint; the whole figure turns 35° clockwise about O into the upright view (letters stay upright). Side D–C stands, D–A lies flat. L1: base line grows from A to F, line grows F through B up to G, then G across to C; right-angle marks at F and G. Labels F and G. L2: triangle DFB outlined, BD thick with "?"; DF and FB pulse with "?".
**sol1-twins** L0: zoom to B: straight line F–B–G, the 90° mark in the middle between BA and BC, small arcs for angle ABF and angle CBG. L1: "∠ABF + ∠CBG = 90°", then AFB: "∠ABF + ∠BAF = 90°". L2: same arc mark on ∠BAF and ∠CBG; "∠BAF = ∠CBG"; lift a copy of AFB, turn it 90° counterclockwise (no flip) and grow it by 60/25 onto BGC: A→B, F→G, B→C. L3: "25 : 60 = 5 : 12", AB as 5 blocks of 5, BC as 12 blocks of 5. L4: labels land as spoken: AF "5x", BG "12x", FB "5y", GC "12y"; pairs glow together.
**sol1-solve** One row per step, earlier rows dim but stay. L0: bottom D–A–F and top C–G glow; "16 + 5x = 12y". L1: right F–B–G and left D–C glow; "5y + 12x = 63". L2: "× 5: 80 + 25x = 60y" and "× 12: 60y + 144x = 756". L3: "80 + 25x" slides into the place of 60y; "80 + 25x + 144x = 756", "80 + 169x = 756". L4: "169x = 756 − 80 = 676", "x = 4". L5: "12y = 16 + 5 · 4 = 16 + 20 = 36", "y = 3".
**sol1-finish** Clear the panel. L0: "DF = 16 + 20 = 36" on the base, "FB = 5 · 3 = 15" on the right side. L1: triangle DFB fills; "BD² = 36² + 15² = 1296 + 225 = 1521". L2: "BD = √1521 = 39" after the pause, 39 lands on BD, chip C lights, chime at the END of the line.

**sol2-rule** Box, F, G, x, y gone; circle back, both diagonals drawn. L0: title pill "Ptolemy's theorem"; corners light A, B, C, D. L1: diagonals glow, "AC · BD"; then the pairs AB & CD and BC & DA in two colours: "AC · BD = AB · CD + BC · DA". L2: a small a-by-b rectangle in its own circle on the panel, both diagonals c: "c · c = a · a + b · b".
**sol2-use** L0: "65 · BD = 25 · 63 + 60 · 16", each factor flies from its side; AC = 65 glows. L1: "= 1575 + 960 = 2535". L2: "BD = 2535 / 65 = 39", check mark, chime at the end. L3: tip card "4 sides + 1 diagonal → Ptolemy".

**traps** Figure left, one card per choice on the right, in spoken order E, A, D, B.
- L0, E: tilted view; AC lit red with 65, BD lit green, "AC, not BD".
- L1, A: upright view with the box; "DF = 16 + 20 = 36" red; BD green.
- L2, D: "36 + 16 = 52", red; DA pulses on the base with "already counted".
- L3, B: "63 − 25 = 38", red, struck out.
- L4: path B–A–D traces, "25 + 16 = 41"; straight BD beside it, "BD < 41"; the 52 and 65 cards get a cross.
**variant** Variant view. Card: "Quadrilateral ABCD is inscribed in a circle, with AB = 7, BC = 15, CD = 20, DA = 24. What is the length of diagonal AC?" L0: 7, 15, 20, 24 land as spoken. L1: AC draws with "?"; all four corners pulse equally.
**try2** `<Countdown seconds={5}>`, figure and card visible.
**variant-sol** L0: AB, DA glow; "7² + 24² = 49 + 576 = 625". L1: BC, CD glow; "15² + 20² = 225 + 400 = 625"; right-angle marks at A and C; BD draws, "BD = √625 = 25". L2: "25 · AC = 7 · 20 + 15 · 24". L3: "= 140 + 360 = 500", "AC = 500 / 25 = 20" after the pause, chime at the end.
**recap** L0: small main figure; "25² + 60² = 63² + 16²", corners B and D pulse. L1: right-angle marks land; box snaps on, then the circle with both diagonals. L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook on two lines "How far / across?" ("across?" in red). Right: the tilted figure big: circle, four thick sticks with hinge dots, labels 25, 60, 63, 16, thick BD with a big "?". No letters, no AC, no right-angle marks, no 65, no 39, no choices.
