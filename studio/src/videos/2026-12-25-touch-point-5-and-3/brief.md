# Builder brief: 2026-12-25-touch-point-5-and-3

Question id: `amc_practice_amc10_geometry_template:c5-091` (AMC 10, level 4)
Prompt: The circle inscribed in triangle \(ABC\) touches \(\overline{AB}\) at \(D\), with \(AD=5\) and \(DB=3\). If \(\angle ACB=60^\circ\), what is the area of triangle \(ABC\)?
Choices: A 15√3/2, B 15, **C 15√3 (correct)**, D 16√3, E 30.
Core trick: equal tangents make the sides 5+x and 3+x; the side equation and the area both use x² + 8x, so x is never solved for.
Second way: six copies make a ring, so area = (equilateral, side 8) − (equilateral, side 2) = 16√3 − √3.
Variant: AD = 6, DB = 4, angle C = 60° → **24√3** (25√3 − √3).

Hook pattern: **surprise** (as assigned): a true fact, paid off in `sol2-ring`. Sign-off: `<SignOff text="Keep that pencil moving!" />`.
App-first: no mp4 render, keep `"mp4": "pending"`. Replace the CHAPTERS line in meta.json with the chapter list from tts.py. `verify.py` proves every number here.
Duplicate check: nearest is `2026-12-15-incircle-excircle-gap` (level 5, BC = 10, angle A = 60°, DE = 4). It also ends with a side gap and 60°, but starts from an incircle + excircle and uses other solutions. Not the same problem.

## Figures (maths plane, y up, equal axes, to scale)
MAIN (AB flat): A (0,0), B (8,0), D (5,0), C (5.953, 6.495). Circle center I (5, 2.2), radius 2.2. Touch points: D, F on CA (3.378, 3.686), G on CB (7.098, 2.861). Angles A 47.5°, B 72.5°, C 60°. x ≈ 3.81, but never show that value.
- C is NOT above D, and the triangle is not isosceles or right-angled. Don't round these coordinates to whole numbers.

FLAT (CB flat, sol1-height to sol1-area): C (0,0), B (6.810, 0), A (4.405, 7.630), H (4.405, 0). It is MAIN rotated and mirrored; animate as one flip + turn, or cross-fade.
- No circle in FLAT: the touch point on CB would sit 0.6 from H and look like the same point.

RING: the bottom copy is MAIN unchanged. Ring center O (4, 6.928). Copy k = MAIN rotated about O by 60°·k counterclockwise, k = 0…5.
- Outer corners: (0,0), (8,0), (12, 6.928), (8, 13.856), (0, 13.856), (−4, 6.928). Bounds x −4…12, y 0…13.86; about 46 px per unit fits.
- Hole corners = the six images of C: (5.953, 6.495), (5.351, 8.403), (3.399, 8.836), (2.047, 7.361), (2.649, 5.454), (4.601, 5.021). Regular hexagon, side 2, slightly turned compared with the outer one. Draw it that way.
- Seam between copy 0 and copy 1: from (8,0) through C (5.953, 6.495), length 3+x, on to (5.351, 8.403), length 5+x. All one straight line; the last 2 units border the hole.
- Copies in two alternating light tints with clear outlines. No circles inside the copies.

VARIANT: A (0,0), B (10,0), D (6,0), C (6.970, 8.314), circle center (6, 2.799), radius 2.799. Never show x here.

Fixed colors: lengths from A (5) purple #7b61ff, from B (3) green #0cc281, from C (x) orange. Red only for traps. Labels ≥ 48 px, side labels outside the triangle.

## Never show X before line Y
- AB = 8: not before `asked` line 1. The letter x: not before `sol1-sides` line 4.
- No value of x, CA, CB or the height, at any time. Label CA and CB "?" until `sol1-sides` line 4.
- 45 not before `sol1-equation` line 4. 60 as a product not before `sol1-area` line 3.
- 15√3 as the answer / choice C highlighted: not before `sol1-area` line 4.
- Intro ring: no numbers, no letters, no circle. "2" on the ring not before `sol2-ring` line 4 (the gap 2 as algebra from `sol2-gap` line 1).
- Variant: 10, gap 2, 25√3, √3 and 24√3 only on their own lines in `variant-sol`.

## Scenes
- intro: frame 0 shows the MAIN triangle as the bottom copy with the other five as faint outlines. Line 1: copies turn into place one after another, each a jump of 60° about O (fade in at the final spot after a short turn; the ring is complete on "hexagon", the hole glows on "hexagon hole"). Line 2: five copies fade, one triangle stays with "Area = ?".
- question: the full question text card (left) is complete from the start of the scene, MAIN right. Line 1 the circle and its three touch dots; line 2 D, then 5 and 3; line 3 the 60° arc at C, then the inside pulses with "?". Lines 4–5 the choices as read, \dfrac for A: 15√3/2, 15, 15√3, 16√3, 30. Line 6 calm.
- asked: line 1 AB glows, "AB = 5 + 3 = 8"; line 2 the 60° arc pulses, CA and CB get "?".
- try1: question, choices and MAIN stay, `<Countdown seconds={5}>`.
- sol1-sides (MAIN): line 1 at each corner in turn the two equal pieces glow (corner → its two touch points); line 2 fold demo at A: line AI as the mirror, triangle A-D-I folds onto A-F-I once; line 3 "5" on AD and AF, "3" on BD and BG; line 4 "x" on CF and CG, then "CA = 5 + x", "CB = 3 + x".
- sol1-height: line 1 the circle fades, move to FLAT, dashed height AH with a right-angle mark at H; line 2 triangle AHC shaded with 30° at A, 60° at C, 90° at H, plus its faint mirror image across AH (mirror C at (8.81, 0)): the equilateral triangle. Show the mirror only on this line and dashed, it covers B; line 3 "CH = (5+x)/2", "AH = (√3/2)(5+x)"; line 4 HB glows, "HB = (3+x) − (5+x)/2"; line 5 "= (6+2x)/2 − (5+x)/2 = (1+x)/2".
- sol1-equation (FLAT small left, rows right): line 1 triangle AHB shaded, "AH² + HB² = 8²", then "¾(5+x)² + ¼(1+x)² = 64"; line 2 "3(5+x)² + (1+x)² = 256"; line 3 "3x² + 30x + 75 + x² + 2x + 1 = 256", then "4x² + 32x + 76 = 256"; line 4 "x² + 8x + 19 = 64", then "x² + 8x = 45" boxed; line 5 a small "x = ?" pill gets a pause sign, the box stays.
- sol1-area: keep the boxed row. Line 1 "Area = ½ · CB · AH = ½(3+x) · (√3/2)(5+x) = (√3/4)(3+x)(5+x)" on two rows; line 2 "(3+x)(5+x) = x² + 8x + 15"; line 3 "x² + 8x" lights up in both places, the box flies in, "45 + 15 = 60"; line 4 "Area = (√3/4) · 60 = 15√3", Answer C, chime at line end.
- sol2-gap (MAIN without circle, clear sol1): line 1 "(5 + x) − (3 + x) = 2", the x terms cancel; line 2 "A + B + C = 180°", then "A + B = 180° − 60° = 120°", arcs at A (purple) and B (green).
- sol2-ring: line 1 copy 1 turns into place at the right, corner A on our B; line 2 both arcs side by side at (8,0), "120°"; line 3 copies 2–5 one by one, then the outer hexagon thick with "8" on every side; line 4 zoom to the seam at (8,0): "3 + x" along one side of the line, "5 + x" along the other, the extra piece in orange "2"; line 5 all six extra pieces light up, "2" each; line 6 at the hole corner C: 60° inside the copy, 120° in the hole on the straight seam line, "180° − 60° = 120°".
- sol2-area: line 1 spokes cut a separate plain hexagon into 6 equilateral triangles; line 2 big hexagon = 6 × (triangle, side 8), hole = 6 × (triangle, side 2); line 3 "6 copies = 6 △₈ − 6 △₂", all divided by 6, "1 copy = △₈ − △₂" (drawn triangles with side labels, no subscripts needed); line 4 "Area = (√3/4) · side²"; line 5 "(√3/4)·64 − (√3/4)·4 = 16√3 − √3 = 15√3", chime at line end; line 6 two pills: "Solution 1: algebra, steady" and "Solution 2: 60° + side gap → ring".
- traps (red cards, one per line, small figure beside): D "(√3/4) · 8² = 16√3", an equilateral triangle, side 8, its circle touching at the middle, "4 and 4" in red against "5 and 3"; B "5 · 3 = 15", a right triangle 8-hypotenuse with its circle and a right-angle mark, "90°? No, 60°"; E "5 · 3 · 2 = 30" with "right angle at C: legs multiply to 30, area = ½ · 30"; A "½ · 15√3 = 15√3/2", the second ½ in red.
  - Right-angle figure (to scale): A (0,0), B (8,0), C (5.392, 3.750), circle center (5, 1.568), radius 1.568.
- variant / try2: the VARIANT figure with 6, 4 and 60°, the question text beside it. Countdown 5 in try2.
- variant-sol: line 1 "AB = 6 + 4 = 10", "(6+x) − (4+x) = 2"; line 2 "(√3/4)·100 = 25√3", "(√3/4)·4 = √3"; line 3 "25√3 − √3 = 24√3", chime; line 4 two pairs, "6 · 4 = 24 → 24√3" and "5 · 3 = 15 → 15√3"; line 5 "(m + n)² − (m − n)² = 4mn" with "10² − 2² = 96 = 4 · 6 · 4" under it; line 6 "Area = (√3/4) · 4mn = √3 · mn", then "= √3 · AD · DB (only when C = 60°)".
- recap: line 1 MAIN with the equal pieces in their three colors; line 2 "x² + 8x" lit in both rows, side equation and area; line 3 SignOff.

## Thumb
Chip "AMC 10 Practice". Hook "Two sides missing!" ("missing!" in red). Figure: MAIN, big, circle filled lightly, bold 5 and 3 on AB, 60° arc at C, "?" on CA and CB. No area, no ring, no choices.

Title / thumb pairs considered:
1. "Inscribed Circle, 5 and 3: Find the Area | AMC 10 Geometry" / "Two sides missing!" (chosen)
2. "Six Triangles Make a Hexagon Ring | AMC 10 Geometry" / "Just 5 and 3?"
3. "Circle in a Triangle, Cut 5 and 3: Area? | AMC 10 Geometry" / "Is it enough?"
4. "5, 3 and 60°: Find the Whole Area | AMC 10 Geometry" / "Think it's 15?"
5. "Not Equilateral! Find the Area | AMC 10 Geometry" / "16√3? Nope"
Pair 1 beats pair 2: it carries the words people search ("inscribed circle", "area") and doesn't give the ring method away.
