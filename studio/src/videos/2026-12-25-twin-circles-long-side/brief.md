# Builder brief: 2026-12-25-twin-circles-long-side

question_id: `amc_practice_amc10_geometry_template:c5-065` (AMC 10, level 4)
Prompt: Right triangle ABC has legs AC=8 and BC=6 and hypotenuse AB=10. Two circles with the same radius lie inside the triangle and touch each other. Both touch AB; one also touches AC, and the other also touches BC. What is their radius?
Choices: A 1, B 10/9, **C 10/7 (correct)**, D 5/3, E 2. Variant: 27-36-45 triangle, three equal circles in a row on the hypotenuse → **5**.
Core trick: a circle tucked in a corner is a shrunken copy of the inscribed circle, so its touch distance keeps the same ratio to its radius: 3r + 2r + 2r = 10.

58 lines. `verify.py` asserts every number below. Hook pattern: **surprise** (two twins cover more area than the biggest single circle: 200/49 > 196/49, π left out; paid off in scene `payoff`).
Sign-off: `<SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />` in recap.
Not in the script: an area solution (4r + 3r + trapezoid (10+2r)r/2 + r(24/5 − r) = 24; the r² terms cancel). It is correct but needs the altitude and heavier algebra; two solutions fit the 7 minutes.

## Title and thumb
Title: "Squeeze 2 Circles in a 6-8-10 Triangle | AMC 10 Geometry". Thumb hook: **"Radius 1? Nope!"**
Pairs considered:
1. The chosen pair.
2. "Two Twin Circles, One Triangle: How Big? | AMC 10 Geometry" + "Not half!"
3. "Biggest Circle or Two Twins? | AMC 10 Geometry Problem" + "Which covers more?"
4. "Can You Shrink a Circle Into a Corner? | AMC 10 Geometry" + "3r + 2r + ?"
5. "Slide Two Circles Into One | AMC 10 Geometry Problem" + "What's r?"

(1) beats (2) because the problem's own numbers, 6-8-10, are concrete and searchable, and the thumb adds the trap instead of repeating the title.

**Thumb**: chip "AMC 10 Practice"; lines "Radius 1?" / "Nope!" ("1?" and "Nope!" in red). Right: the main figure, big, both twins filled (green and purple), legs labelled 8 and 6, hypotenuse 10, one dashed radius labelled "?". No letters, no touch points, no 10/7.

## Figure (maths coords, y up, to scale; compute from formulas, don't type rounded values)
C (0, 0) right angle, A (8, 0), B (0, 6). Labels 8 below AC, 6 left of BC, 10 outside AB. Same orientation as the bank figure.
With r = 10/7:
- twin near A ("twin A"): center P (8 − 3r, r) = (26/7, 10/7); touches AB at T1 (32/7, 18/7) and AC at (26/7, 0).
- twin near B ("twin B"): center Q (r, 6 − 2r) = (10/7, 22/7); touches AB at T2 (16/7, 30/7) and BC at (0, 22/7).
- the twins touch at M (18/7, 16/7), the midpoint of PQ.
- distances along AB: A–T1 = 3r, T1–T2 = 2r, T2–B = 2r.
- big circle: center O (2, 2), radius 2; touches AC at (2, 0), BC at (0, 2), AB at (16/5, 18/5), which is 6 from A and 4 from B.

Suggested screen map: 90 px/unit, C at (150, 800), so A (870, 800), B (150, 260). If the "8" label then falls below y 860, use 84 px/unit with C at (150, 760). Equation panel x ≈ 960–1880.
Colours: twin A and its 3r piece green #0cc281; twin B and its 2r piece purple #7b61ff; gap piece amber; big circle grey-blue outline with a pale fill. Traps #ef4343, correct #21c45d. Labels ≥ 48 px with white halos; `\dfrac` for all fractions.
Misleading spots: O is not on line PQ or on M, and T2 is not the big circle's touch point (3.2, 3.6), so never draw the big circle and both twins with all touch points together. Don't draw segment CM or the altitude from C: neither is used.

## Global rules: never show X before line Y
- No number for the twins' radius (and no 200/49) before sol1-add L2. In intro, question, asked and try1 the radius label is blank, "?" or "r" (r from asked L1).
- "Radius 2" for the big circle: not before sol1-big L5. In the intro show the big circle with no number.
- 6 / 4 touch distances: not before sol1-big L6. 3r: not before sol1-shrink L3. 2r at B: not before sol1-shrink L4. Gap 2r: not before sol1-gap L1.
- Choice C not lit before sol1-add L2. The choice row (A 1, B 10/9, C 10/7, D 5/3, E 2) appears neutral on question L4 and stays through try1.
- Variant: no x = 9, no 27 / 18 touch marks, no 3r / 2r pieces before variant-sol says them; no 5 before variant-sol L3. The variant figure is to scale, so add no ruler, grid or readout.
- No decimals on screen. Captions own y > 860. Every spoken expression is on screen as KaTeX at that moment.

## Scenes (line numbers from 0)
**intro** (≤ 8 s): L0 triangle and big circle from frame 0, big circle filled. L1 it fades to a dashed ghost while both twins pop in filled; card "2 twins: more area!" with no numbers.
**question**: L0 figure keeps the twins, ghost gone; the full prompt card appears on the right at the START of this scene. L1 labels A, B, C, 8, 6, 10 pulse as spoken; right-angle mark at C. L2 both circles pulse, then M flashes. L3 AB glows with T1 and T2 dots, then AC with twin A's touch dot, then BC with twin B's. L4 "?" radius on one twin; choice row in.
**asked**: L0 the angles at A (green) and B (purple) shade, with their twins. L1 a radius in each twin, both labelled r; goal pill "r = ?".
**try1**: pause card, `<Countdown seconds={5}>`, figure, question and choices visible.
**sol1-big**: L0 twins fade out, big circle grows in; pill "Solve a simpler problem first". L1 radii O–(2,0) and O–(0,2) drawn; the square with side x shades. L2 leftover pieces labelled 8 − x on AC and 6 − x on BC. L3 line from corner A to O as a mirror, with the two equal pieces from A ticked; then the same from B with double ticks. L4 both pieces swing about A and B onto AB (8 − x green, 6 − x purple), meeting at the touch point; panel (8 − x) + (6 − x) = 10. L5 rows 14 − 2x = 10, then 2x = 4, then x = 2. L6 labels 6 and 4 on AB; keep them for the next scene.
**sol1-shrink**: L0 the big circle scales about A by k from 1 down to r/2 = 5/7; center A + k(O − A), radius 2k, so it stays tangent to AB and AC in every frame. Its touch point slides toward A with it; no running number. L1 it settles as twin A (green). L2 faint big circle again; panel "big circle: 6 = 3 × 2". L3 panel "twin: 3 × r = 3r"; label 3r on A–T1. L4 the same shrink about B, giving twin B (purple); panel "4 = 2 × 2", then "2r"; label 2r on T2–B.
**sol1-gap**: L0 radii P–T1 and Q–T2 with right-angle marks and equal ticks, then rectangle P T1 T2 Q shaded amber. L1 side PQ splits at M into r and r, then copies across to T1–T2, labelled 2r.
**sol1-add**: L0 the three pieces of AB light in turn; panel 3r + 2r + 2r. L1 rows 3r + 2r + 2r = 10, then 7r = 10. L2 r = 10/7 with the chime at the line's END, choice C lights. Strong motion beat here.
**sol2-slide**: L0 full figure with twins, no touch pieces. L1–L2 twin B and side BC move along AB by a total of 2r. For progress s from 0 to 1 use shift (8/5, −6/5)·r·s: center Q + shift, and side BC drawn as the vertical line x = (8/5)rs, CLIPPED between AC and AB (never let it hang below AC). Leave a dashed ghost of the original side and twin. L2 arrow labelled 2r along AB. L3 twin B lands exactly on twin A: one circle; the small triangle (8, 0), (16/7, 30/7), (16/7, 0) gets a bold outline and all three touch points pulse. (Its top corner happens to land on the old T2; don't mark that.)
**sol2-solve**: L0 matching angle marks at A and at the two moved corners against the ghost triangle. L1 panel "big: 10 = 5 × 2", with the big triangle and big circle as a small inset. L2 label 10 − 2r on the small hypotenuse; panel 5r = 10 − 2r. L3 rows 5r + 2r = 10 − 2r + 2r, then 7r = 10, then r = 10/7; chime at the end. L4 pill "Equal circles in a row? Slide!".
**payoff**: L0 twins on the left, big circle on the right (same scale); "area = π × radius²" with π dimmed. L1 2 × (10/7)² = 2 × 100/49 = 200/49. L2 2² = 4 = 196/49, then 200/49 > 196/49 with the twins ticked.
**traps**: one card per choice, red, with its sum, on a straight bar of length 10 (AB laid flat; pieces to scale):
- L0 A: 1 = 2 ÷ 2. L1 bar 3 + 2 + 2 = 7, with an empty stretch of 3 marked "7 ≠ 10".
- L2 B: 3r + 2r + 4r = 9r = 10 → 10/9. L3 the gap shown correctly as r + r, the two diameters crossed out.
- L4 D: 3r + 2r + r = 6r = 10 → 10/6 = 5/3.
- L5 E: 3r + 2r = 5r = 10 → 2. L6 mini figure: both "twins" at radius 2 land on the big circle, overlapping completely (say it with one outline and a "×2").
**variant**: figure C (0, 0), A (36, 0), B (0, 27), 20 px/unit; circles of radius 5 centered (21, 5), (13, 11), (5, 17). L0 triangle with 36, 27, 45. L1 the three circles pop in along AB. L2 the touching leg of each end circle glows; "radius = ?".
**try2**: pause card, `<Countdown seconds={5}>`, variant figure and question visible.
**variant-sol**: L0 the row of circles fades, big circle center (9, 9) radius 9; rows (36 − x) + (27 − x) = 45, 63 − 2x = 45, 2x = 18, x = 9. L1 labels 27 and 18 on AB; 27 = 3 × 9, 18 = 2 × 9. L2 three circles back; pieces 3r, 2r, 2r, 2r along AB from A to B (ends green and purple, gaps amber). L3 rows 3r + 2r + 2r + 2r = 45, 9r = 45, r = 5; chime at the end.
**recap**: L0 main figure, big circle ghost shrinking into corner A. L1 "6 : 2 = 3r : r". L2 AB with 3r + 2r + 2r = 10. L3 SignOff card.
