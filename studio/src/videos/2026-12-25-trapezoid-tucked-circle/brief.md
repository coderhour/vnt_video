# Builder brief: 2026-12-25-trapezoid-tucked-circle

Question: `amc_practice_amc10_geometry_template:c3-009` (AMC 10, level 4)

Prompt: In trapezoid \(ABCD\) with \(\overline{AB} \parallel \overline{CD}\), \(AB = 12\) and \(CD = 18\). The diagonals \(\overline{AC}\) and \(\overline{BD}\) are perpendicular and intersect at \(E\). The circle inscribed in triangle \(CDE\) has radius \(3\). What is the area of trapezoid \(ABCD\)?

Choices: A 91, B 105, C 133, D 150, **E 175 (correct)**. Variant: bases 5 and 15, radius 3 → **96**.
Core trick: right triangle CDE's area from its hypotenuse and inradius (legs add to 18 + 2·3 = 24), then the 12:18 base ratio scales it to the other three diagonal triangles.
Duplicate check: `trapezoid-diagonals` (2026-10-30, 2026-11-18) are given one triangle's area; none starts from perpendicular diagonals and an incircle.

59 lines. `verify.py` asserts every number and prints the coordinates. Hook pattern: **trap-first** (as assigned).
Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />` in recap.
"The answer is E" is never said: E is also a point in the figure. Light choice E on screen instead.

## Title and thumb
Title: "Trapezoid Area From a Radius-3 Circle | AMC 10 Geometry" (55). Thumb hook: **"Think it's 91?"**
Pairs considered:
1. The chosen pair.
2. "Perpendicular Diagonals, One Tiny Circle | AMC 10 Geometry" + "Is radius 3 enough?"
3. "One Circle Unlocks This Trapezoid | AMC 10 Geometry" + "Not 133!"
4. "Four Pieces, One Circle: What's the Area? | AMC 10 Geometry" + "Only r = 3?"
5. "This Trapezoid Hides 4 Triangles | AMC 10 Geometry" + "Two are missing!"

(1) beats (2) because "trapezoid area" is what people search for, and the thumb adds the trap instead of repeating the clue.

**Thumb**: chip "AMC 10 Practice"; hook on two lines, "Think it's" / "91?" with "91?" in red. Right: the main figure, big: bottom and top triangles filled, the two side triangles white, circle in amber, labels 12 and 18, right-angle mark at E. No letters, no 175, no 63/42/28.

## Figure (maths coords, y up, TO SCALE; compute from formulas, don't type rounded values)
D (0, 0), C (18, 0). DE = 12 − 3√2 ≈ 7.757, CE = 12 + 3√2 ≈ 16.243. E = (DE²/18, 7) ≈ (3.343, 7).
B = (5/3)·E ≈ (5.572, 11.667). A = C + (5/3)(E − C) ≈ (−6.428, 11.667). So AB = 12, on top, and the trapezoid leans left.
Circle: center I = (DE − 3, 3) ≈ (4.757, 3), radius 3. Touch points: on CD (4.757, 0); on DE ≈ (2.050, 4.293); on CE ≈ (6.050, 5.707).
Tangent lengths: from D ≈ 4.757 (blue), from C ≈ 13.243 (orange), from E exactly 3.
Screen map: 38 px/unit, D at (300, 740): A (56, 297), B (512, 297), C (984, 740). Panel x 1070–1880. Put 12 above AB, 18 below CD.
Slide scene: F = (30, 0); 28 px/unit, D at (240, 740), so F x = 1080; panel x 1150–1880.
Do NOT swap in a symmetric trapezoid: with perpendicular diagonals and equal legs the radius would be about 3.7, not 3. The outer sides AD and BC are not equal and not perpendicular to anything; add no marks there.
Colours: bottom triangle green #0cc281, sides purple #7b61ff (light fill), top amber; circle outline dark with a pale fill. Tangent pieces blue and orange. Traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos; `\dfrac` for fractions.
Triangle nicknames: "bottom" = CDE, "top" = ABE, "left" = ADE, "right" = BCE.

## Global rules: never show X before line Y (lines numbered from 0)
- No area number on any piece before it is spoken: 63 at sol1-area L3; left 42 at sol1-pieces L2; right 42 at L3; 28 at L5; 175 at L6. The red 91 of the intro is the only exception, and it carries no sum there.
- Choice E is not lit before sol1-pieces L6. The neutral choice row appears with question L4 and stays through try1.
- Right-angle mark at E: from question L2. Blue/orange tangent pieces and the 3×3 square: only from sol1-tangents.
- Never show the lengths of DE and CE (7.757, 16.243), blue/orange lengths, or the height 7: no decimals or roots anywhere.
- Ratio marks 2 and 3 on the diagonals: not before sol1-ratio L2. They are ratio parts, not lengths: write "2 parts" / "3 parts" or put them in circles.
- Point F and the 30 base: only in sol2-slide.
- Variant: no side lengths 9 and 12, no 21, 36, 54, 18-area, 6 or 96 before variant-sol says them. Label areas "area 18".
- Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes
**intro** (≤ 8 s): L0 figure from frame 0 with 12, 18, circle and its radius 3; big red "91?" is struck out on "wrong". L1 the left and right triangles pulse (outline only), no numbers.
**question**: full prompt card on the right from the START of the scene. L0 AB and CD glow with parallel arrows. L1 12 and 18 pulse. L2 diagonals redraw, right-angle mark at E, dot E. L3 triangle CDE outlines, circle pulses, "3" on a radius. L4 the whole trapezoid shades; neutral choice row in. L5 nothing new.
**asked**: L0 mark at E pulses, CDE fills pale green. L1 the three touch points flash. L2 four pieces tint in turn; goal pill "area = ?".
**try1**: pause card, `<Countdown seconds={5}>`, figure, question and choices visible.
**sol1-tangents**: L0 the other three triangles fade; CDE zooms to about 50 px/unit, D at (100, 720). L1 dashed line D–I as a mirror, then the two blue pieces from D (on DE and CD) with equal ticks. L2 dashed line C–I, two orange pieces with double ticks. L3 radii from I to the touch points on DE and CE with right-angle marks; the square E–T–I–T shades, all four sides labelled 3. L4 panel: blue bar + orange bar = 18 on CD. L5 panel: DE = blue + 3, CE = orange + 3; bars rearrange into 18 | 3 | 3; rows 18 + 6 = 24; pill "short sides: 24 together". Bars to scale.
**sol1-area**: L0 the two short sides stay unlabelled; segments I–C, I–D, I–E draw. L1 three thin triangles tint in three shades, the three radii drawn as heights with right-angle marks, each "3". L2 the three bases unroll onto one line; 18 + 24 = 42. L3 rows ½ × 42 × 3, then = 63; 63 lands in CDE. Soft chime at the line's END.
**sol1-ratio**: back to the whole trapezoid with 63 in the bottom. L0 matching angles: A with C (along AC), B with D (along BD); Z-shapes glow in turn. L1 12 : 18 = 2 : 3. L2 on AC, AE "2 parts", EC "3 parts"; on BD, BE "2 parts", ED "3 parts".
**sol1-pieces**: L0 left (ADE) and bottom (CDE) lit; line AC bold with its bases AE and EC. L1 tip D pulses; the shared height is segment DE itself (perpendicular to AC): highlight it. L2 2/3 × 63 = 42, 42 in the left triangle. L3 bases BE and ED on BD bold, shared tip C, shared height CE; 42 in the right one. L4 top (ABE) and left (ADE) lit, tip A, bases BE and ED on BD, shared height AE. L5 2/3 × 42 = 28, 28 in the top. L6 sum row 63 + 42 + 42 + 28 = 175; strong motion beat; choice E lights; chime at the line's END.
**sol2-square**: big square side 24 at 22 px/unit (528 px), four copies of CDE with legs DE and CE (to scale, same turning direction), one in each corner with its right angle on the square's corner. L0 one copy travels in from the trapezoid, then three turned copies follow one by one. L1 one side splits into short side + long leg; label 24 with the reminder "from the circle: 18 + 6". L2 the inner tilted square shades, side 18; mark one of its corners as a right angle (at that spot the two sharp angles of the triangle take 90° of the straight 180°). L3 24² = 576, then 18² = 324. L4 576 − 324 = 252, then 252 ÷ 4 = 63.
**sol2-slide**: whole trapezoid at the slide scale. L0 a copy of AC slides right by 12, staying parallel, leaving a dashed ghost; A lands on B, C lands on F; arrow "12" at the top and C–F labelled 12. L1 triangle D–B–F outlines bold; 18 + 12 = 30 under DF. L2 trapezoid ½ × (12 + 18) × height; triangle ½ × 30 × height; the same dashed vertical height from B on both (label it "height", no number). L3 CDE lit inside DBF: shared angle at D, matching angles at C and F, right angles at E and B; 18 → 30: × 5/3. L4 5/3 × 5/3 = 25/9. L5 63 ÷ 9 = 7, then 25 × 7 = 175; chime at the END. L6 pill "Whole trapezoid in one step".
**traps**: one red card per choice with a mini figure; the counted pieces filled, the missed ones hatched red.
- L0 A: 63 + 28 = 91; both sides hatched.
- L1 C: 63 + 28 + 42 = 133; one side hatched.
- L2 B: 63 + 42 = 105; only triangle BCD filled, diagonal BD bold, the part past it hatched.
- L3 D: 150, the 3×3 corner square with its two 3s crossed out; short sides "18, not 24".
- L4 D goes on: 18 + 18 = 36; ½ × 36 × 3 = 54; 54 + 36 + 36 + 24 = 150. Word it "what you'd get if…".
**variant** (to scale; D (0,0), C (15,0), E (5.4, 7.2), A (2.2, 9.6), B (7.2, 9.6); circle center (6, 3) radius 3; 48 px/unit, D at (150, 740)): L0 bases 5 and 15, right-angle mark at E. L1 circle with radius 3; "area = ?".
**try2**: pause card, `<Countdown seconds={5}>`, variant figure and question visible.
**variant-sol**: L0 15 + 3 + 3 = 21, then 15 + 21 = 36. L1 ½ × 36 × 3 = 54 in the bottom triangle. L2 5 : 15 = 1 : 3; "area 18" in both sides. L3 "area 6" on top; 54 + 18 + 18 + 6 = 96; chime at the END.
**recap**: L0 main figure, CDE and circle lit, 18 and 3 pulse, 63 in it. L1 12 : 18 = 2 : 3, then 42, 42, 28 fill in. L2 SignOff card.
