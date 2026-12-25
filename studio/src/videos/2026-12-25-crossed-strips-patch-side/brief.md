# Builder brief: 2026-12-25-crossed-strips-patch-side

Question `amc_practice_amc10_geometry_template:c1-869` (AMC 10, level 4): Two \(2\) by \(12\) rectangles have the same center, and their long sides make a \(60^\circ\) angle, as shown. What is the perimeter of the shape they cover together?
Choices: A 56 − 32√3/3, B 56 − 8√3, **C 56 − 16√3/3** (correct, ≈ 46.76), D 56 − 4√3, E 56 − 8√3/3. Variant (3 by 14, 45°): **68 − 12√2** (≈ 51.03). `verify.py` asserts every number and coordinate below.
Core trick: union perimeter = both perimeters minus the four sides of the crossing rhombus (side from a 30-60-90 triangle).
Nearest video (not a duplicate): `2026-12-24-two-turned-squares` (squares, octagon AREA given).
App-first: build scenes + Thumb, do NOT render video.mp4. Line refs = `scene[i]`, 0-based.
Hook pattern: **surprise** (strips two wide, patch sides not two), paid off at `sol1-triangle[1]` and `sol1-solve[4]`.
Sign-off: `<SignOff start={at('recap', 2, 0.5)} text="See you at the next one!" />` (0.5: the line starts with "Now go cross some paper strips").

Title + thumb pairs considered:
1. **"Crossed Rectangles: Perimeter Isn't 56! | AMC 10 Geometry" + "Is this 2?"** (chosen)
2. "Two Crossed Rectangles: It's Not 56! | AMC 10 Geometry" + "Is this 2?"
3. "Cross Two Rectangles: Lose How Much Edge? | AMC 10 Geometry" + "Not 56!"
4. "Both Strips Are 2 Wide. The Patch Isn't! | AMC 10 Geometry" + "How far around?"
5. "Walk Around Two Crossed Strips | AMC 10 Geometry" + "Where's the edge?"
#1 beats #2 because it has the search word "perimeter"; the thumb asks about a different trap from the title.

## Global rules
- Intro to try1: patch sides get no length, x or decimal. The intro may tint the patch and show "2?" crossed out, nothing more.
- x appears first at `sol1-triangle[2]`; its value first at `sol1-solve[3]`. Never show 56 − 16√3/3 as the answer or highlight C before `sol1-answer[2]`. The choices row in question/try1 is neutral.
- 56 first appears at `sol1-total[2]` (it is visible inside the neutral choices before that, fine).
- The four short ends (length 2) are always fully on the outline: the patch is far from them.
- The full outline is a 12-corner shape: 4 short ends + 8 long pieces. Draw it as ONE union path; never leave patch sides in it.
- Colours: flat rectangle ink/blue-grey outline; tilted rectangle secondary `#7b61ff`; patch tint amber; outline primary `#0cc281` (thick); hidden sides `#ef4343` dashed; right triangle `#7b61ff` tint.
- Maths in KaTeX with `\\dfrac`, ≥ 48 px, one idea per row. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pauses.
- Answer chimes at the END of `sol1-answer[2]`, `sol2-patch[4]`, `variant-sol[3]`.

## Figure (maths coordinates, y up, centre (0, 0))
Main view M(x, y) = (460 + 66x, 450 − 66y); figure spans x 64–856, y 74–826. Right panel x 940–1880.
- Flat rectangle: corners (±6, ±1). Tilted rectangle: direction u = (1/2, √3/2), corners ±6u ± (−√3/2, 1/2), i.e. (2.134, 5.696), (3.866, 4.696), (−2.134, −5.696), (−3.866, −4.696).
- Labels on the flat one: "12" under the bottom edge near x = −4, "2" right of the right end. "60°" outside the patch at corner B, between the top edge going right and the tilted right edge going up.
- Patch (rhombus, side 4/√3 ≈ 2.309): A (−√3/3, 1), B (√3, 1), C (√3/3, −1), D (−√3, −1). Angles 60° at B and D, 120° at A and C. AB, CD lie on the FLAT rectangle; BC, DA lie on the TILTED one. Don't print the letters A–D (they clash with the choices); use dots.
- F (√3/3, 1): foot of the vertical from C. Right triangle C-F-B: CF = 2, FB = x/2, BC = x (hypotenuse), right angle at F, 60° at B, 30° at C.
- G (2√3/3, 0) = midpoint of BC, foot of the perpendicular from A: triangle A-G-B is the same triangle for side AB (AG = 2 across the tilted strip).
- AC is the SHORT diagonal, also ≈ 2.309. Mirroring C-F-B across CF lands B on A, so C-B-A is the whole equilateral triangle.
Zoom view Z(x, y) = (480 + 190x, 450 − 190y): A (370, 260), B (809, 260), C (590, 640), D (151, 640), F (590, 260), G (699, 450). Both strips run off as faint bands, clipped to x 40–900 and y 80–830.

## Scenes
- **intro**: from frame 0 the full crossed figure (M). [0] a "2" width arrow straight across each strip. [1] patch tinted, its four sides pulse one by one with "2" struck out in red.
- **question**: full card + choices A–E right from the first frame, figure left with labels 12, 2, 60°. [0] name line, no wordmark. [1] sweep "2 by 12" and "same center" (dot at centre). [2] sweep the 60° mark. [3] sweep "perimeter", union tinted lightly.
- **asked**: [0] a green line traces the 12-corner outline once. [1] the four patch sides turn dashed grey; chip "inside = not on the outline". Don't count or measure them.
- **try1**: pause card with question, choices, plain labelled figure.
- **sol1-total** (M left, rows right): [0] both full rectangle outlines glow. [1] flat one: "2(12 + 2) = 28". [2] tilted one "28", then "28 + 28 = 56". [3] patch sides still plain, "?" over the middle. [4] patch sides red, one by one, patch tinted. [5] AB, CD flash with the flat rectangle, then BC, DA with the tilted one. [6] row "outline = 56 − (4 patch sides)"; the outline goes green.
- **sol1-triangle** (zoom to Z): [0] side BC highlighted, "2?" beside it. [1] vertical double arrow "2" across the flat strip (place it left at x ≈ −2.6 maths, away from the patch) next to slanted BC; "2?" struck out. [2] label BC "x"; draw CF dashed from C. [3] fill triangle CFB, right-angle mark at F, "2" on CF. [4] "60°" outside at B, copy it through B to the inside angle (vertical angles). [5] "30°" at C; ghost mirror triangle CFA appears, all three corners 60°; label "equilateral, cut in half". [6] FB "x/2" (put it above the top edge); ghost fades.
- **sol1-solve** (small triangle with 2, x/2, x kept left; rows right): [0] "x² = 2² + (x/2)²" then "x² = 4 + x²/4". [1] "x² − x²/4 = 4", then "3x²/4 = 4". [2] "x² = 16/3" (small note: × 4, ÷ 3). [3] "x = 4/√3 = (4·√3)/(√3·√3) = 4√3/3". [4] "≈ 2.31 > 2" with a check.
- **sol1-answer** (Z, then M): [0] triangle CFB, then AGB (perpendicular from A across the TILTED strip, "2" on AG), then their half-turn copies about the centre for DA and CD; each side gets label x. [1] "4x = 4 · 4√3/3 = 16√3/3". [2] outline glows; "56 − 16√3/3", choice C badge.
- **sol2-walk** (M): [0] a dot (or tiny ant) starts at a short end and walks the outline; it keeps looping through [3], always on the outline, never through the patch. [1] four short ends light up, "4 · 2 = 8". [2] top edge of the flat rectangle: 12 bracket, patch part AB dashed "x", the two remaining pieces green, "12 − x". [3] all 8 long pieces green, "4(12 − x) = 48 − 4x".
- **sol2-patch** (Z): [0] equal ticks on the four sides; note "area of patch = side × 2, whichever strip you use, so the sides match". [1] diagonal AC drawn, 60° at B, ticks on BA and BC. [2] triangles ABC and ACD in two tints, all angles 60°; height "2" from C up to F. [3] "(√3/2)·x = 2", then "x = 4/√3 = 4√3/3". [4] "8 + 48 − 4x = 56 − 16√3/3 ✓ C". [5] pills "know the patch → take away" / "check → walk the outline".
- **traps** (figure left, one card at a time right):
  [0] "x = 2: 56 − 4·2 = 48" struck out, "not a choice". [1] A: "56 − 8 · 4√3/3 = 56 − 32√3/3"; one patch side flashes with its own rectangle only. [2] B: "56 − 4 · 2√3 = 56 − 8√3"; triangle with sides 2, 2√3, 4 (2 shortest), red cross. [3] D: "56 − 4 · √3 = 56 − 4√3"; triangle with sides 1, √3, 2 (2 longest), red cross. [4] the real triangle: x/2 < 2 < x, the 2 opposite the 60° angle highlighted. [5] E: "x/2 = 2√3/3", "56 − 4 · 2√3/3 = 56 − 8√3/3"; FB flashes, not BC.
- **variant**: card right; figure V(x, y) = (460 + 60x, 450 − 60y): flat corners (±7, ±1.5), tilted one turned 45° (corners (3.889, 6.010), (6.010, 3.889) and their opposites). Labels "14", "3", "45°" (outside corner (3.621, 1.5), upper right). No patch tint, no triangle.
- **try2**: pause card with the variant card and plain figure.
- **variant-sol**: [0] "2(14 + 3) = 34", "34 + 34 = 68". [1] patch corners (−0.621, 1.5), (3.621, 1.5), (0.621, −1.5), (−3.621, −1.5); vertical from (0.621, −1.5) to (0.621, 1.5): right triangle, legs 3 and 3, 45° at (3.621, 1.5). Zoom to about 110 px per unit. [2] hypotenuse "√(3² + 3²) = 3√2", then "4 · 3√2 = 12√2". [3] "68 − 12√2", badge, outline glows.
- **recap** (M): [0] "perimeter + perimeter − sides of the overlap", patch sides red, outline green. [1] straight "2" next to slanted "x > 2". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Is this **2**?" (96 px, "2" in red). Figure: the crossed rectangles, big (crop the strip ends if needed), patch tinted, side BC thick red with an arrow from the hook; a "2" width arrow across one strip. No 60° row, no x, no answer or choices.
