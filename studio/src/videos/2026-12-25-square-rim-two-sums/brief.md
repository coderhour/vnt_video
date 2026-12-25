# Builder brief: 2026-12-25-square-rim-two-sums

Question `amc_practice_amc10_geometry_template:c1-621` (AMC 10, level 4).
Prompt: In the figure, square \(ABCD\) is inscribed in a circle. Point \(P\) is on the arc \(CD\) that does not contain \(A\) or \(B\), and \(PA + PB = 12\). What is \(PC + PD\)?
Core trick: PA = PC + √2·PD and PB = PD + √2·PC (quarter turn, or Ptolemy); add them.

Choices A 6√2 − 6, B 12 − 6√2, **C 12√2 − 12** (correct), D 6, E 6√2. Variant: PC = 3, PD = 4√2 → **PA = 11** (PB = 7√2). `verify.py` asserts all of this and the coordinates.
58 lines. Hook pattern: **real-world setup** (as assigned): four lamps on the edge of a round pond. Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />` in recap.

Title: "Square in a Circle: Don't Halve the 12! | AMC 10 Geometry" (57). Thumb hook: **"Think it's 6?"**
Pairs considered: (1) the chosen one; (2) "Four Corners, One Point, Total 12 | AMC 10 Geometry" + "Near two = ?"; (3) "A Quarter Turn Solves This Square | AMC 10 Geometry" + "Spin it?"; (4) "Long Pair Is 12. The Short Pair? | AMC 10 Geometry" + "Not half!"; (5) "Square Meets Ptolemy's Theorem | AMC 10 Geometry" + "PA + PB = 12". (1) beats (4) because it also carries the search words "square in a circle", and names the trap.

## Figure (unit circle, center (0,0), y up; to scale, same shape as the bank figure)
A (−0.7071, 0.7071), B (0.7071, 0.7071), C (0.7071, −0.7071), D (−0.7071, −0.7071): A top left, B top right, C bottom right, D bottom left.
P = (cos 255°, sin 255°) = (−0.2588, −0.9659): on the bottom arc, nearer D. Compute points from formulas, don't type rounded values.
Q = P turned 90° counterclockwise (as seen on screen) around C = (0.9659, −1.6730). B lands on D. D, P, Q are collinear in that order.
Q2 = P turned 90° clockwise around D = (−0.9659, −1.1554). A lands on C. C, P, Q2 are collinear in that order. Q2 is never named by the voice: draw a dot, no label.
Variant figure: same square, P at 284.490° = (0.2502, −0.9682), so it is nearer C, and PC : PD = 3 : 4√2 is to scale.

Views (screen = center + R·(x, −y)):
- *Base* (intro, question, asked, try1, sol2-*, traps, variant*): R = 290, center (450, 450). Circle x 160–740, y 160–740.
- *Turn* (sol1-*): R = 240, center (430, 360). Then A (260,190), B (600,190), C (600,530), D (260,530), P (368,592), Q (662,762), Q2 (198,637). While turning, no point goes below y ≈ 770.
Equation panel x ≈ 970–1880. Zoom smoothly between views.

Colours, used for lengths everywhere (figure AND equations): PC purple #7b61ff, PD amber, PA green #0cc281, PB teal/blue; square dark ink; circle grey. Traps #ef4343, correct #21c45d.
Labels ≥ 48 px with white halos; `\dfrac` in KaTeX. P's label goes below P outside the circle (move it up-left in sol1-straight/length if it hits line DQ). Q's label right of Q.

## Global rules: never show X before line Y
- In this figure PC happens to equal the circle's radius, and angle PBC = 30°. That is a coincidence: never draw the center or a radius, never print an angle in degrees except the 90° turns / right-angle marks.
- No decimals and no numeric values of PC, PD, PA, PB or the side in the main problem.
- No √2 rule before sol1-length L1. "PB = PD + √2·PC" not before sol1-length L2; "PA = PC + √2·PD" not before L4.
- 12√2 − 12 outside the choice chips, and the lit C chip, not before sol1-add L5.
- The square's diagonals are not in the prompt: don't draw them before sol2-rule L3. The side letter t not before sol2-rule L3.
- Turns are rigid rotations by one shared angle, never straight-line tweens of the corners.
- Variant: no √2·4√2, 8, 11 or 7√2 before variant-sol says them. P must be nearer C there.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes (lines from 0)
**intro** Base view from frame 0: circle filled pale blue as a pond, a small lamp at each corner A, B, C, D, the light square, "you" dot at P. L0: lamps switch on one by one, square edges trace. L1: PA and PB draw with "far two: 12"; then PC and PD draw with "near two: ?".
**question** The pond fill and lamps fade to the plain figure. Full prompt card + five choice chips at once on L0. L0: square traces. L1: the bottom arc C→D glows, P pops. L2: PA and PB glow with "PA + PB = 12", then PC and PD with "PC + PD = ?". L3: name line, nothing new.
**asked** L0: long pair glows with 12, then short pair with "?". L1: "?" on a side of the square; P wiggles a little along the arc (all four segments follow) and returns to its place.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-plan** Zoom to Turn. L0: P slides along the arc (segments follow) and returns; panel goal "PC + PD = ?" stays. L1: panel "PA = ? · PC + ? · PD", "PB = ? · PC + ? · PD".
**sol1-turn** Only the square, circle and P's segments; fade PA. L0: triangle PBC fills light; it turns 0→90° counterclockwise around C, leaving a ghost outline. THE motion beat of the video; let it run through L0's second half and into L1. L1: equal ticks on CB and CD, right-angle mark at C between them, B's copy lands on D. L2: Q labelled; DQ in PB's colour, matching ticks on DQ and the ghost BP.
**sol1-straight** L0: question mark at P on the path D–P–Q. L1: arc C→P glows; angle CBP marked at B, angle CDP marked at D, both with the same arc mark. L2: panel "angle = ½ of its arc", "∠CBP = ∠CDP". L3: replay a small turn of only the angle mark from B to D; it lies exactly on ∠CDP; a ruler line sweeps D→P→Q; "no bend" check.
**sol1-length** L0: CP and CQ equal ticks, right-angle mark at C between them. L1: small inset in the panel: a square of side PC cut by its diagonal; "PQ = √2 · PC". L2: line DQ splits into DP (amber) + PQ (purple, "√2·PC"); panel "PB = PD + √2·PC". L3: clear the first copy (keep the panel rule). Triangle PAD turns 90° clockwise around D, ghost left behind, right-angle mark at D, A lands on C; line C–P–Q2 sweeps. L4: "PA = PC + √2·PD", with CP purple and PQ2 amber "√2·PD".
**sol1-add** Figure dims, both rules stacked. L0: add line; left "PA + PB = 12". L1: right side: "PC + PD" (plain copies glow), then "+ √2·PC + √2·PD". L2: "12 = (1 + √2)(PC + PD)". L3: "PC + PD = 12/(1 + √2)", then "· (√2 − 1)/(√2 − 1)". L4: bottom worked: "(√2 + 1)(√2 − 1) = 2 − 1 = 1". L5: "= 12(√2 − 1) = 12√2 − 12", chip C lights, chime at the END of the line. Strong beat.

**sol2-rule** L0: title card "Ptolemy's theorem". L1–L2: use a small GENERIC four-sided shape on a circle in the panel (corners at 100°, 205°, 290°, 20°: no equal sides, diagonals not perpendicular), sides p, q, r, w, diagonals d₁, d₂. L1: diagonals glow, "d₁·d₂". L2: opposite pairs glow in two colours, "d₁·d₂ = p·r + q·w". L3: back to the main figure: "t" on the square's sides, diagonal AC draws, "AC = √2·t".
**sol2-apply** L0: outline A→D→P→C→A bold; its diagonals PA and DC thick (DC is a side of the square but a diagonal here). L1: term by term "PA·t = PC·t + PD·√2t"; light each opposite pair: AD & PC, then DP & CA. L2: the three t's struck with `\cancel`; "PA = PC + √2·PD". L3: outline B→C→P→D→B, diagonals PB and CD, with diagonal BD drawn; "PB·t = PD·t + PC·√2t", then "PB = PD + √2·PC". L4: "12 = (1 + √2)(PC + PD)", "PC + PD = 12√2 − 12", chime.
**sol2-check** L0: P slides along the arc to C, segments follow; "PC = 0", "PD = side". L1: "PB = side", "PA = √2 · side" on the diagonal. L2: "12 = (1 + √2) · side", "PC + PD = 0 + side = 12/(1 + √2)", check mark. Small note: "a check, not a proof: it is only one position". L3: P slides back; tip card: "point on the circle + corners with known sides → Ptolemy".

**traps** Figure on the left, one card per choice on the right, in the spoken order D, E, A, B:
- D: 12/(1 + 1) = 6 (red strike on the second 1: "√2 ≠ 1").
- E: 12/√2 = 6√2 ("forgot the 1 +").
- A (L2–L3): (12√2 − 12)/2 = 6√2 − 6. On L3 P slides to the lowest point of the circle, "PC = PD = 6√2 − 6", and only PC stays lit; then P slides back.
- B: "PA + PB + PC + PD = 12" with red "all four?"; "(2 + √2)(PC + PD) = 12", "12/(2 + √2) = 12 − 6√2".
**variant** Variant figure. Card: "Square ABCD is inscribed in a circle. P is on the arc CD that does not contain A or B. PC = 3, PD = 4√2. PA = ?" L0: square + P. L1: 3, 4√2, then "?" on PA. PB is NOT drawn yet.
**try2** countdown, figure and card visible.
**variant-sol** Use R = 230, center (430, 360). L0: triangle PAD turns 90° clockwise around D, A lands on C (P's copy lands at unit (−0.9682, −1.6646), screen (207, 743)). L1: the half square at D glows (two equal short sides PD, right-angle mark); "√2 · PD". L2: "PA = 3 + √2 · 4√2". L3: "√2 · √2 = 2", "= 3 + 4 · 2 = 3 + 8 = 11", pill "11", chime at the end. L4: PB draws thin; "PB = 4√2 + √2 · 3 = 7√2" in red as "that's PB, not PA".
**recap** L0: small replay of the quarter turn, D–P–Q lines up. L1: the two rules slide together into "PA + PB = (1 + √2)(PC + PD)". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think it's 6?" ("6?" in red). Figure big on the right: circle, square, P, green PA and PB thick, purple PC and PD thick. A bold "12" beside the long pair (inside the square, between PA and PB) and a big "?" under the short pair. No corner letters except P, no choices, no √2, no answer.
