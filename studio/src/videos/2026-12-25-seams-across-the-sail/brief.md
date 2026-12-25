# Builder brief: 2026-12-25-seams-across-the-sail

Question `amc_practice_amc10_geometry_template:c1-337` (AMC 10, level 4)
Prompt: The medians of triangle ABC from A, B, and C have lengths 9, 12, and 15. What is BC?
Choices: A 4√13, B √219, C 2√57, **D 2√73** (correct), E 3√73.
Core trick: a half turn of triangle GDC about D makes a 6-8-10 right triangle GBP; legs 8 and 3 give BD = √73, half of BC.
`verify.py` asserts every number below (variant: 16). Line refs = `scene[i]`, 0-based.
Hook pattern: **real-world setup** (a sail), as assigned. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Sibling to stay visually different from: `2026-12-25-triangle-from-three-medians` (asks the AREA from medians 10, 17, 21; also flips a piece).

Title + thumb pairs considered:
1. **"Medians 9, 12, 15: How Long Is BC? | AMC 10 Geometry" + "No Sides Given!"** (chosen)
2. "Three Medians, Zero Sides: Find BC | AMC 10 Geometry" + "Flip One Piece"
3. "Three Seams Across a Sail | AMC 10 Triangle Medians" + "9, 12, 15... ?"
4. "Find a Side From 3 Medians | AMC 10 Geometry" + "Spin It!"
5. "9, 12, 15 Are Not the Sides! | AMC 10 Geometry" + "Think It's 3√73?"
Chosen over #2: it has the problem's own numbers and does not give the method away in the thumb.

## Global rules
- Never show 73, √73 or 2√73 before `sol1-right`: 73 on [3], √73 on [4], 2√73 and badge D on [5]. (Choices row excepted.)
- Never show G's 2/3 and 1/3 before `sol1-center[3]`, the numbers 6, 3, 8, 10 before their lines in `sol1-lengths`, nor P before `sol1-flip[1]`.
- No right-angle mark at G before `sol1-right[1]` (AD and BE really are perpendicular in the true figure; it must be proved, not assumed).
- NEVER put a right-angle mark at A. Angle BAC is 86.8°, almost square to the eye; on `asked[1]` add a small grey note "angle A is NOT 90°".
- Variant answer 16 (and 8, and 256) only on `variant-sol[4]`.
- Median colours everywhere, moved copies included: 9 (from A) = amber `#f59f0a`, 12 (from B) = violet `#7b61ff`, 15 (from C) = blue `#3c83f6`. Triangle outline ink, BC green-primary `#0cc281` when it is the goal, traps red `#ef4343`, answer green `#21c45d`.
- A full median's length sits in a chip beside it ("AD = 9"), so it is not read as the length of one part.
- KaTeX with `\dfrac`, ≥ 48 px; point letters ≥ 48 px, clear of lines. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure (true to scale, y up, one unit = one length unit)
A (5.384, 8.427), B (0, 0), C (17.088, 0). Midpoints D (8.544, 0) of BC, E (11.236, 4.213) of CA, F (2.692, 4.213) of AB.
G (7.491, 2.809). P (9.597, −2.809) = G turned a half turn about D.
AD = 9, BE = 12, CF = 15; GA = 6, GD = 3, GB = 8, GE = 4, GC = 10, BP = 10, PC = 8, GP = 6. AB = 10, AC = 4√13 ≈ 14.42, BC = 2√73 ≈ 17.09.
- Better computed in code from exact values: with G at the origin A (0, 6), B (−8, 0), C (8, −6), then shift B to 0 and rotate by atan(3/8).
- Map: screen = (80 + 56x, 620 − 56y). ABC spans x 80–1037, y 148–620; P is at (617, 777). Right panel x 1130–1880.
- AB = 10 has the same length as GC and BP: never label AB (it was not given), so nobody links them.

## Scenes
- **intro**: frame 0 is a sail: triangle ABC (light fill) with a mast hint at the left, on a small boat hull below BC, a calm sea line. Seams are the three coloured medians, ending at tick-marked edge midpoints. [0] chips "9 ft", "12 ft", "15 ft" pop on their words. [1] bottom edge glows, "?".
- **question**: full question card and choices A–E on the right from the scene's first frame; boat fades, the same triangle stays at the same place, letters A, B, C appear. [0] name line, no wordmark. [1] sweep the card's lengths; medians flash in the order A = 9, B = 12, C = 15. [2] BC glows, sweep "BC".
- **asked**: [0] median AD alone lit, equal ticks on BD and DC, then the other two with their own tick styles. [1] chips pulse, the three sides each get "?"; then BC's "?" grows. Small note "angle A is NOT 90°".
- **try1**: pause card, question and figure visible.
- **sol1-center**: [0] G pops, letters D, E, F. [1] draw DE, arrows on DE and AB, "DE = ½ AB". [2] shade GDE and GAB in two tints; matching sides light in pairs GD–GA, GE–GB, "× 2". [3] AD as a bar of three equal parts: long "2/3", short "1/3"; fade DE and the tints.
- **sol1-lengths**: [0] row "GA = 2/3 · 9 = 6", then "GD = 9 − 6 = 3"; labels 6 and 3 land on the figure. [1] "GB = 2/3 · 12 = 8". [2] "GC = 2/3 · 15 = 10". [3] outline GBC, sides 8 and 10, BC "?"; the angle at G gets "?".
- **sol1-flip** (the aha, the one strong motion beat): [0] shade GDC, cut it, ROTATE it 180° about D (a true rotation, not a mirror flip; a faint ghost stays), D pinned with a dot. [1] C lands on B, G lands on P; label P. [2] ghost GC and BP both blue, "10". [3] GD and DP both amber "3" and "3", bracket "GP = 6". [4] outline G-B-P bold, labels 6, 8, 10 pulse.
- **sol1-right**: [0] "6² + 8² = 36 + 64 = 100 = 10²". [1] right-angle mark at G. [2] outline GBD inside GBP, the mark stays. [3] "BD² = 8² + 3² = 64 + 9 = 73". [4] "BD = √73", ticks on BD and DC. [5] "BC = 2 · √73 = 2√73", badge D, chime at the end of the line.
- **sol2-shape**: remove the right-angle mark. [0] ghost and moved piece both solid. [1] outline G-B-P-C; GB and PC "8", BP and GC "10" (PC = 8 because the matching half turn sends GB to PC: draw a small half-turn arrow about D). [2] diagonals GP "6" amber and BC green "?". [3] rule card: "d₁² + d₂² = sum of the squares of all 4 sides".
- **sol2-why** (new clean figure, triangle gone): parallelogram with base u = 10, slide x = 6.4, height h = 4.8, slanted side v = 8 (letters only, no numbers). Corners (0, 0), (10, 0), (16.4, 4.8), (6.4, 4.8); screen = (100 + 55x, 560 − 55y). [0] show the bottom side travelling up h and over x; dashed h drops from (6.4, 4.8) to (6.4, 0), x marked from (0, 0) to (6.4, 0); a second dashed h from (16.4, 4.8) to (16.4, 0). [1] long diagonal (0, 0)–(16.4, 4.8), "across u + x"; short diagonal (10, 0)–(6.4, 4.8), "across u − x". [2] rows "(u + x)² + h² = u² + 2ux + x² + h²" and "(u − x)² + h² = u² − 2ux + x² + h²"; `\cancel` BOTH 2ux terms. [3] "sum = 2u² + 2x² + 2h²". [4] left right triangle lights, "x² + h² = v²", so "sum = 2u² + 2v²".
  Panel for the rows: x 1050–1880, or put them under the figure at y 620–840; the long rows need about 800 px at 48 px.
- **sol2-use**: figure of sol2-shape back. [0] "6² + BC² = 2·8² + 2·10²", "= 128 + 200 = 328". [1] "BC² = 328 − 36 = 292". [2] "292 = 4 · 73", "BC = 2√73 ✓", chime. [3] two pills: "right angle? → flip + Pythagoras" / "no right angle? → parallelogram rule".
- **traps** (one card at a time on the right, small figure left): [0] E: "2·12² + 2·15² − 9² = 657", "√657 = 3√73", tag "full medians". [1] triangle GBC with 8 and 10: "BC < 8 + 10 = 18", "3√73 ≈ 25.6" struck. [2] A: light triangle GAE, legs GA = 6, GE = 4, right-angle mark at G; "AE = √(36 + 16) = √52 = 2√13", "AC = 4√13, not BC". [3] C: "328 − 10² = 228", "√228 = 2√57", the 10² in red, "should be 6²". [4] B: "657 ÷ 3 = 219", "√219". [5] "(2/3)² = 4/9", "4/9 · 657 = 292 ✓", "1/3" struck.
- **variant**: question card "Medians from A, B, C: 18, 15, 15. BC = ?", a neutral triangle with three coloured medians and chips. Its true shape is isosceles: B (0, 0), C (16, 0), A (8, 18), G (8, 6), D (8, 0), P (8, −6). Screen = (300 + 28x, 640 − 28y). No side lengths, no right-angle mark at D yet.
- **try2**: pause card, card and figure visible.
- **variant-sol**: [0] "GA = 12", "GD = 6". [1] "GB = GC = 10". [2] half turn about D again, P appears, "GP = 6 + 6 = 12", outline GBP with 10, 10, 12. [3] equal ticks on GB and BP, right-angle mark at D. [4] "BD² = 10² − 6² = 64", "BD = 8", "BC = 16", green badge, chime at the end of the line.
- **recap**: the first figure with the flipped piece. [0] "2 : 1" on a median, then outline GBP. [1] two pills as in sol2-use[3]. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "No **Sides** Given!" (96 px, "Sides" in red). Figure big on the right: triangle ABC with three thick coloured medians labelled 9, 12, 15 and a green "?" under BC. No point letters, no flipped piece, no choices, no 73.
