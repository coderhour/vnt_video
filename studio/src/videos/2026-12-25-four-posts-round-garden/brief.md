# Builder brief: 2026-12-25-four-posts-round-garden

Question id: `amc_practice_amc10_geometry_template:c1-613` (AMC 10, level 4)
Prompt: In the figure, quadrilateral ABCD is inscribed in a circle and its diagonals are perpendicular. AB = 2, BC = 6 and CD = 9. What is the area of ABCD?
Choices: A 15, B 24, **C 30 (correct)**, D 36, E 60. Variant (AB 7, BC 3, CD 9; fourth side 11): **48**.
Core trick: cyclic + perpendicular diagonals: flip the piece above AC and two right triangles appear (legs 2, 9 and 6, 7); or half of Ptolemy's 2·9 + 6·7.

`verify.py` asserts every number and prints every coordinate below. Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup**, as assigned.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
App-first (`"mp4": "pending"`): do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the lines tts.py prints.
Captions (digits, AB, 2² …) are already in narration.json.
Related, not a duplicate: `2026-12-24-perpendicular-diagonals-slide-arc` (radius + one side given, find the opposite side; slides an arc).

## Title + thumb pairs considered
1. **"Sides 2, 6, 9 and a Mystery Side | AMC 10 Geometry Area" + "Is It 60?"** (chosen)
2. "One Side Is Missing. Find the Area! | AMC 10 Geometry" + "Not 60!"
3. "A Garden, a Fence, Two Paths | AMC 10 Geometry Area" + "How Big?"
4. "Perpendicular Diagonals in a Circle | AMC 10 Geometry" + "Is It 60?"
5. "Three Sides Are Enough! | AMC 10 Cyclic Quadrilateral" + "Area = ?"
Chosen over #2 because it carries the problem's own numbers; the thumb names the tempting wrong answer, and shares no word with the title.

## Global rules
- DA is "?" (never 7 or 49) before `sol1-area[4]`. Never show 30 as the area, or highlight choice C, before `sol1-area[5]`. (30 in the neutral choice row is fine.)
- No Ptolemy, no "2·9 + 6·7" and no 60 as a product before `sol2-ptolemy`. No letter E and no line EB before `sol1-area[0]`.
- x, y, z, w not before the `sol1-angles` line that says them. No degree values for them anywhere (only "x + y = 90°").
- Variant: fourth side "?" until `variant-sol[2]`; 96 not before `[3]`, 48 not before `[4]`.
- EB passes through the circle's center. The script never says so: don't draw the center, don't write "diameter".
- The figure is to scale. No lengths on the diagonals or on the four short legs (they aren't whole numbers).
- Colours: sides AB and CD (and triangle ABE) primary `#0cc281`; BC and DA (and triangle CBE) secondary `#7b61ff`; diagonals grey; ink `#333`; traps `#ef4343`; correct `#21c45d`.
- KaTeX with `\dfrac`, all maths ≥ 48 px, stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Main figure (maths plane, y up, crossing point P0 at the origin; AC flat, BD upright)
This is the bank's figure turned so that AC is level. Compute from the formulas, h = √85, m = 7/h, n = 6/h:
A (−2m, 0), B (0, −2n), C (9n, 0), D (0, 9m); circle center (2.169, 2.766), radius h/2 = 4.610.
Screen: X = 470 + 72(x − 2.169), Y = 450 − 72(y − 2.766), circle radius 332:
A (204.5, 649.1), B (313.8, 742.9), C (735.5, 649.1), D (313.8, 157.1), P0 (313.8, 649.1), later E (626.2, 157.1).
- Going round: A left, B bottom, C right, D top. Right-angle mark at P0 in the upper-right quadrant from frame 0 (given).
- Vertex letters outside the circle. "2" goes OUTSIDE the circle by AB (that arc hugs its chord); "6", "9", "?" sit just outside their side, inside the circle.
- D is not above the middle of AC, and BD does not halve AC. Never add equal-length ticks there.
- Right panel x 960–1880 for equations and cards.

## The flip (`sol1-flip`, the main motion beat)
- Top piece = triangle ACD. It mirrors across the vertical line X = 470 (the perpendicular bisector of AC): scaleX 1 → −1 about X = 470, eased, about 1.2 s, ending exactly on the new spot. D lands on E, on the circle; the A end lands on C and the C end lands on A.
- The upper half of path BD belongs to the top piece: it travels with it (faint), then fades before `sol1-angles[0]`. The lower half and the lower right-angle mark stay; draw that mark BELOW AC from the cut onward.
- Labels "9" and "?" travel with their sides but never show mirrored text. The letters A, B, C stay put; the letter D fades at the start of the flip, and the new top corner has no letter until `sol1-area[0]`.
- Leave a faint dashed ghost of the old top piece until `sol1-flip[3]`.

## Scenes
- **intro** (≤ 8 s): frame 0 = complete figure as a garden: soft green disc, ABCD's sides as a thick fence, dots as posts, the two diagonals as sandy paths, labels 2, 6, 9, "?". [0] posts pop, fence glows round. [1] the inside of ABCD fills. No decoration that hides the figure.
- **question**: garden look fades into the clean diagram; full question card (KaTeX) on the right from the scene's first frame, with the choice row. [0] circle pulses, four corner dots pop. [1] AC, then BD, then the mark at P0. [2] "2", "6", "9" glow as spoken. [3] ABCD shades; choices pulse in order.
- **asked**: [0] name line, no wordmark. [1] chips "AB = 2", "BC = 6", "CD = 9", "DA = ?", "AC ⟂ BD". [2] ABCD shades, "area = ?".
- **try1**: pause card; question, figure and choices visible.
- **sol1-flip**: [0] scissors line along AC, the pieces part by about 16 px (top tinted, bottom tinted), tags "top piece", "bottom piece". [1] the flip. [2] the pieces close up; AC flashes in both; tag "same area". [3] the 9 side (from A up to the new top corner) and the 2 side glow green together at A. [4] the "?" side and the 6 side glow purple at C.
- **sol1-angles**: the flipped shape stays in the main spot. Right panel = the ORIGINAL figure, small (scale 0.8 of the main one, same orientation, center about (1420, 400)), with the letters A, B, C, D: this is where the arcs are shown. Its angles need room: x = 40.6° and y = 49.4° in the small triangle A–B–P0, whose legs are only 109 and 94 px in the main figure, so put the letters OUTSIDE with short leaders, same colour as their wedge (x amber, y blue, z orange, w teal).
  [0] triangle A–B–P0 shades in both figures, its mark at P0 pulses. [1] x at A, y at B, row "x + y = 90°" under the small figure. [2] small figure: wedge at B (rays BA, BD) opens onto arc AD, then wedge at C (rays CA, CD) onto the same arc; the arc is thick blue. [3] y label at C too; chip "same arc → same angle". [4] main figure: y wedge appears above AC at A (replay a quick arrow from C to A), next to x below AC; both merge into a square right-angle mark at A. [5] triangle B–C–P0 shades; z at C (only 12.5°, letter outside to the right with a leader), w at B (77.5°, between BP0 and BC), row "z + w = 90°". [6] small figure: wedges at B (rays BD, BC) and at A (rays AC, AD) onto arc CD, teal. [7] w wedge lands at C above AC next to z, merging into a right-angle mark at C.
- **sol1-area**: small figure gone. AC and the lower path half fade to 20%. [0] letter E, then line EB draws from E to B: two right triangles, green ABE and purple CBE, marks at A and C. [1] green: "½ · 2 · 9 = 9". [2] purple: legs 6 and "?", EB glows with a thick stroke, "same long side". [3] "EB² = 2² + 9² = 4 + 81 = 85". [4] "?² = 85 − 6² = 85 − 36 = 49", then "? = 7", the label becomes 7. [5] "½ · 6 · 7 = 21", "9 + 21 = 30", choice C green; chime at the END of the line.
- **sol2-box**: reset to the original figure (7 back to "?"). [0] dashed box with corners (204.5, 157.1), (735.5, 157.1), (735.5, 742.9), (204.5, 742.9): it touches A, B, C, D and pokes out of the circle at the corners; dim the circle. [1] four rectangles tint in turn; in each, the half inside ABCD is solid and the outer half hatched, "½" tag beside the two big ones. [2] "area = ½ · AC · BD", with AC and BD highlighted as they are spoken.
- **sol2-side**: box gone. [0] four small right triangles pulse; the four short legs at P0 are named a (P0A), b (P0B), c (P0C), d (P0D) in small coloured letters. [1] Pythagoras tag "AB² = a² + b²" beside its triangle, then two rows: "AB² + CD² = a² + b² + c² + d²", "BC² + DA² = b² + c² + d² + a²". [2] "2² + 9² = 6² + DA²", "85 = 36 + DA²", "DA = 7" (already found).
- **sol2-ptolemy**: [0] title chip "Ptolemy's theorem", note "any four-sided shape inscribed in a circle". [1] AB and CD glow green, then BC and DA purple, then the diagonals: "AB · CD + BC · DA = AC · BD". [2] "2 · 9 + 6 · 7 = 18 + 42 = 60". [3] "½ · 60 = 30", chime. [4] two small icons: flipped shape "see why", formula "speed".
- **traps**: figure left with DA = 7; one card at a time on the right, choice in red with ✗.
  [0] E: "2 · 9 + 6 · 7 = 60" with a missing "½ ×" flashing in front. [1] A: "½ · ½ · 60 = 15". [2] D: "DA = 9?" → "½(2 · 9 + 6 · 9) = ½ · 72 = 36". [3] B: "DA = 5?" → "½(2 · 9 + 6 · 5) = ½ · 48 = 24" and "2 + 9 = 6 + 5". [4] "2² + 9² = 85"; "6² + 9² = 117 ✗", "6² + 5² = 61 ✗", "6² + 7² = 85 ✓".
- **variant**: new figure, h = √130, m = 11/h, n = 3/h: A (−7m, 0), B (0, −7n), C (9n, 0), D (0, 9m); circle center (−2.193, 3.421), radius 5.701. Screen: X = 470 + 58(x + 2.193), Y = 450 − 58(y − 3.421), circle radius 331: A (205.5, 648.4), B (597.2, 755.2), C (734.5, 648.4), D (597.2, 144.8), crossing (597.2, 648.4). [0] figure + right-angle mark, card "ABCD is inscribed in a circle, AC ⟂ BD". [1] 7, 3, 9 as spoken, "DA = ?", "area = ?".
- **try2**: pause card, variant card + figure visible.
- **variant-sol**: [0] same flip about X = 470; D lands on E (342.8, 144.8); marks at A (7 meets 9) and C (3 meets "?"), line EB. [1] "7² + 9² = 49 + 81 = 130", "130 − 3² = 121". [2] "11 · 11 = 121", "? = 11". [3] "7 · 9 + 3 · 11 = 63 + 33 = 96". [4] "½ · 96 = 48", badge, chime at the END of the line.
- **recap**: main figure with 2, 6, 9, 7. [0] quick replay of the flip, ending with right-angle marks at A and C. [1] "area = ½ (2 · 9 + 6 · 7)". [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Is It" / "**60?**" ("60?" in red, 96 px or bigger). Right: the main figure, big: circle, ABCD filled light green, both diagonals, right-angle mark, large "2" (outside the circle), "6", "9", and a red "?" on DA. No 7, no 30, no vertex letters, no choices. Check at 0.25 scale.
