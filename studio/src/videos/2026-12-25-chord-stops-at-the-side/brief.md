# Builder brief: 2026-12-25-chord-stops-at-the-side

Question `amc_practice_amc10_geometry_template:c1-674` (AMC 10, level 4).
Prompt: Equilateral triangle \(ABC\) is inscribed in a circle. Point \(D\) is on the arc \(BC\) that does not contain \(A\), with \(BD = 3\) and \(CD = 6\). Segment \(\overline{AD}\) meets \(\overline{BC}\) at \(E\), as shown. What is \(AE\)?
Choices A 4, B 5, C 6, **D 7** (correct), E 9.
Core trick: AF = 6 and FD = 3 (small equilateral triangle BDF, spin of 60° about B), then BF ∥ CD gives FE : ED = 1 : 2, so AE = 6 + 1 = 7. Second way: Ptolemy AD = 9, areas DE = 2.
Variant: BD = 4, AD = 16 → CD = AF = 12, FE = 1, ED = 3, **AE = 13**. `verify.py` asserts every number and coordinate below.
58 lines. Hook pattern: **trap-first** (as assigned; 9 = the whole chord AD, resolved in traps L0). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

Title: "3 and 6 in a Circle: Can You Find AE? | AMC 10 Geometry". **Thumb hook: "Cut It Short?"**
Pairs considered: (1) the chosen one; (2) "This Line Stops Early: Find AE | AMC 10 Geometry" + "Not 9!"; (3) "Equilateral Triangle in a Circle: Find AE | AMC 10" + "Too far!"; (4) "One Spin Finds This Length | AMC 10 Geometry" + "Only 3 and 6?"; (5) "Where Does the Line Cross? | AMC 10 Circle Problem" + "One piece too long". (1) beats (2): it carries the problem's two numbers, and the thumb hints that AE is only part of the line; neither rules out the trap.

**Related, don't copy its scenes:** `2026-12-24-spin-three-meets-five` (same kind of figure, but it asks for an area and spins the big triangle about A). Here the spin is about B, and the new part is the pair of triangles at E.

## Figure (maths coords, y up, circle center (0,0), to scale; compute from the formulas in verify.py, don't type rounded values)
**Main**, R = √21 ≈ 4.5826: A (0, 4.5826), B (−3.9686, −2.2913), C (3.9686, −2.2913), D (−1.7008, −4.2552), E (−1.3229, −2.2913), F (−1.1339, −1.3093).
- F = the point on DA with DF = 3. Order along the line: A, F, E, D (AF 6, FE 1, ED 2). F is above BC, E is on BC.
- G1 (−2.4568, −3.6006) = foot from E on DB; G2 (−0.7559, −3.9279) = foot from E on DC; H (0.5669, −6.2192) = foot from C on line BD extended past D. H is outside the circle.
**Variant**, R ≈ 8.3267: A (0, 8.3267), B (−7.2111, −4.1633), C (7.2111, −4.1633), D (−4.4376, −7.0456), E (−3.6056, −4.1633), F (−3.3282, −3.2026).

Views (screen = center + scale·(x, −y)), zoom smoothly between them:
- *Base* (intro, question, asked, try1, sol1-angles, sol1-small, sol1-spin, sol2-ptolemy, traps): 74 px/unit, center (440, 470). Circle y 131–809.
- *Low* (sol1-ratio, sol2-area, sol2-solve): 100 px/unit, center (460, 80). BC at y 309, D (290, 506), F (347, 211), C (857, 309), H (517, 702). A is off the top: clip the figure at y ≈ 110, below the chapter pill. Zoom back to Base for sol1-ratio L6 and the "same answer" half of sol2-solve L2.
- *Variant* (variant, try2, variant-sol): 41 px/unit, center (440, 470), plus from variant-sol L0 an inset at 100 px/unit of the part around B, D, E, F (about 400 × 400, bottom of the panel, x ≈ 1050–1450, y ≈ 440–840), because FE is only 41 px on the main figure.
Equation panel x ≈ 970–1880.
Labels ≥ 48 px with white halos. A above the circle (move it right if it hits the chapter pill). B left, C right, D below left. E: lower right of the point (between ED and EC). F: right of the point. 3 below BD on the outside, 6 below CD on the outside. The pieces "1" (right of FE) and "2" (left of ED) only fit in the Low view; in Base, write them with short leader lines.

Colours: circle grey, big triangle outline ink with a light green fill, the line AD ink. BDF amber, triangle BDC purple #7b61ff (and its spun copy BFA the same purple), triangle BFE teal and triangle CDE blue in sol1-ratio. Sol 2: triangle BDE orange, CDE blue. Traps #ef4343, correct #21c45d.

## Global rules: never show X before line Y
- "9" appears in the intro (crossed out), in the choices, then not as a length before sol2-ptolemy L4.
- 7 outside the choice chips, and the lit chip D: not before sol1-ratio L6.
- F, BF and the length DF = 3: not before sol1-small L0/L1/L2. F isn't in the prompt.
- AF = 6: not before sol1-spin L3. FE = 1 and ED = 2: not before sol1-ratio L5. In sol2 don't show F at all, and no "2" before sol2-solve L2.
- 60° marks at D: not before sol1-angles L1 (ADB), L2 (ADC). The 60° at A, B, C of the big triangle may appear with their own lines only.
- Don't mark a right angle at E (it is about 79°) and don't call AE a height.
- Don't print the side of the big triangle (3√7) anywhere: it is never needed. No decimals.
- Variant: no F, 12, 1, 3 or 13 before variant-sol says them. Never print CD = 12 on the question card.
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes (lines from 0)
**intro** Base view from frame 0, whole figure with labels A–E, 3, 6. L0: panel "3 + 6 = 9?". L1: a red cross strikes the 9; on the figure the piece from E to D flashes red ("too far").
**question** Full prompt card + five choice chips on L0. L0: big triangle traces. L1: arc BC below glows, D pops. L2: 3, then 6. L3: AD draws, E pops, AE turns bold with "?". L4: name line, nothing new.
**asked** L0: AE bold, ED dims, goal chip "AE = ?". L1: "?" on a side of the big triangle, 3 and 6 pulse.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-angles** L0: 60° at C, its two arms and arc AB glow. L1: angle ADB opens to the same glowing arc, 60° appears at D (left of AD); panel "∠ADB = ∠ACB = 60°". L2: 60° at B, arc AC glows in a second colour, 60° appears at D (right of AD); panel "∠ADC = ∠ABC = 60°". L3: both 60° at D pulse.
**sol1-small** L0: a dot walks from D up the line in 3 equal steps with ticks and stops at F (it passes E after 2 ticks: do NOT number the ticks or highlight E there). L1: DF and DB get "3" and equal ticks, 60° between them. L2: BF draws, "3" on it, triangle BDF fills amber.
**sol1-spin** THE motion beat. L0: triangle BDC fills purple, then starts a rigid counterclockwise rotation about B, one shared angle 0→60° (never tween corners in straight lines), leaving a faint ghost; small arc "60°" at B. Let it end inside L1. L1: BD on BF flash. L2: BC on BA flash. L3: DC (ghost) and FA flash together, "6" appears on AF; panel "AF = CD = 6".
**sol1-ratio** Low view, clean: remove the purple. L0: triangle BFE teal, triangle CDE blue, FE gets "?". L1: the two angles at E get equal arcs (BEF and CED). L2: 60° at F (angle BFE) and 60° at D (angle EDC); panel "same shape". L3: BF = 3, CD = 6 bold; panel "3 : 6 = 1 : 2, every side × 2". L4: panel "FE : ED = 1 : 2" then "FE + ED = 3" with a bracket F→D. L5: the bracket splits into 3 equal parts, one for FE and two for ED; 1 and 2 land. L6: Base view, AE bold, "AE = AF + FE = 6 + 1 = 7", chip D lights, chime at the END of the line.

**sol2-ptolemy** Clean Base view without F. L0: the four corners A, B, D, C pulse, outline A→B→D→C→A. L1: panel, generic, colour-coded: "diagonal · diagonal = side · opposite side + side · opposite side"; diagonals AD and BC bold, then the pair AB/CD, then the pair BD/CA. L2: "y" on AB, BC and CA. L3: "AD · y = 6 · y + 3 · y" (6y from AB · CD, 3y from CA · BD). L4: y struck in all three terms, "AD = 6 + 3 = 9", whole AD bold.
**sol2-area** Low view. L0: "AE = 9 − DE", x on DE. L1: BDE orange, CDE blue; panel "△BDE + △CDE = △BDC". L2: heights E→G1 on DB and E→G2 on DC with right-angle marks, 60° on both sides of DE; ghost the mirror half to show the equilateral triangle of side x for one of them (mirror of D across the height). L3: both heights get "x · √3/2". L4: BD bold, dashed extension from D to H, height C→H with a right-angle mark. L5: 60° in angle CDH, "180° − 120° = 60°" in the panel, height label "6 · √3/2".
**sol2-solve** L0: panel row "½ · 3 · (x·√3/2) + ½ · 6 · (x·√3/2) = ½ · 3 · (6·√3/2)", each term in its triangle's colour; then ½ and √3/2 are struck in EVERY term. L1: "3x + 6x = 3 · 6". L2: "9x = 18", "x = 2", then Base view, "AE = 9 − 2 = 7", chip D lights, chime at the end. L3: tip card "Know the theorem → skip the spin".

**traps** Base view left with F, 6, 1, 2 shown on the line; one card per choice on the right, in spoken order:
- E: 9 = AD = 6 + 1 + 2 (ED flashes red as the extra piece).
- C: 9 − 3 = 6 ("DE is 2, not 3").
- B: 6 − 1 = 5 (minus sign red, "should be +").
- A: 6 − 2 = 4 ("9 − 2, not 6 − 2").
**variant** Card: "ABC equilateral, corners on a circle. BD = 4, AD = 16. AE = ?" L0: figure, 4 on BD. L1: long bracket beside AD "16", AE bold with "?". Add "comment your answer" text only if space allows.
**try2** countdown, figure and card visible.
**variant-sol** L0: F lands, triangle BDF amber, sides 4 (figure and inset). L1: "AF = 16 − 4 = 12", quick ghost of the spin about B, "CD = 12". L2: triangles BFE / CDE, "4 : 12 = 1 : 3", "FE : ED = 1 : 3". L3: bracket FD = 4 into 4 equal parts: 1 and 3 (inset). L4: "AE = 12 + 1 = 13", pill "13", chime at the end.
**recap** L0: small replay of BDF building and the 60° spin. L1: the line AD with E marked, AE bold, "stop at E". L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Cut It Short?" ("Short?" red). Figure big on the right: circle, green-filled ABC, BD and CD with large "3" and "6", AD with AE bold purple and a big "?" beside AE, dot at E. No F, no 7, no choices.
