# Builder brief: 2026-12-25-diagonals-add-to-34

Question `amc_practice_amc10_geometry_template:c2-048` (AMC 10, level 4).
Prompt: Convex quadrilateral ABCD has perpendicular diagonals whose lengths add up to 34. The segment joining the midpoints of AB and CD has length 13. What is the area of ABCD?
Core trick: one more midpoint makes a right triangle with legs = half the diagonals, so sum + hypotenuse give the product of the diagonals.
Choices A 60, **B 120 (correct)**, C 144, D 169, E 240. Variant (total 18, segment 7): **32**. `verify.py` asserts every number and coordinate below.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. In meta.json, replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **trap-first** (as assigned). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
57 lines; `caption_digits` + `captions` are already in narration.json. Line refs L0, L1… are 0-based.
Related, not a duplicate: `2026-12-01-rhombus-diagonal-sum` (side + diagonal sum of a rhombus: same algebra at the end, but its right triangles
are given at once; here finding the triangle through a third midpoint is the point). Solution 2 here is a picture (square with a tilted hole), not x and y.

## Title / thumb pairs considered
1. "Perpendicular Diagonals Add to 34: Area? | AMC 10 Geometry" + **"Is That Enough?"** <- chosen: the title holds the words people search, the thumb asks the real doubt (two numbers, no side known).
2. "34 and 13: Can You Find the Area? | AMC 10 Geometry" + "Nothing Else?" (runner-up: good puzzle, but no search words)
3. "Diagonals Unknown. Find the Area! | AMC 10 Geometry" + "Only a Total"
4. "Two Midpoints, One Area | AMC 10 Geometry" + "What's 13 For?"
5. "The Square Trick for a Hidden Area | AMC 10 Geometry" + "Skip the Diagonals" (gives solution 2 away)

## Main figure (screen px, y DOWN, 36 px per unit, true to scale)
- A (100, 520), B (388, 268), C (964, 520), D (388, 628). Diagonals cross at (388, 520). Convex, four different sides, neither diagonal is cut in half: no tick marks on sides or diagonals except where stated.
- Midpoints: M of AB (244, 394), N of CD (676, 574), K of BC (676, 394), L of DA (244, 574; only for trap A).
- MN = 13, MK = 12 (horizontal), KN = 5 (vertical). MN does NOT pass through the crossing point (it misses it by over 60 px); don't put a dot where MN meets a diagonal.
- M, N, K, L are never spoken: midpoints get dots, no letters. Labels ≥ 48 px: A left, B above, C right, D below; "13" below-left of MN, centered near (312, 478): clear of BD, of AC and of the hidden triangle.
- Colors: outline dark `#333`, pale green fill; diagonal AC green `#0cc281`, BD amber; MN purple `#7b61ff`; MK in AC's green, KN in BD's amber (each leg shares its diagonal's color all video long); traps `#ef4343`.
- Panel x 1040–1880; stage above y ≈ 860.

## Global rules
- Never show 120 as the area, or highlight choice B, before `sol1-area` L4 (the neutral choice row is fine; 240 shows in the intro as a trap).
- K, MK and KN not before `sol1-half` L0; the hidden triangle is not filled before `sol1-triangle` L1.
- No 5, 12, 10 or 24 as lengths before `sol1-triangle` L3 (5, 12) and `sol1-area` L0 (10, 24). Never write "not to scale" or print the coordinates.
- "x² + y²" algebra is not needed anywhere; if a label is wanted, use "long leg", "short leg".
- Variant: 32 not before `variant-answer` L2; 13.12, 4.88, 6.56 and 2.44 never appear.
- Chimes at the END of `sol1-area` L4 and `variant-answer` L2.

## Scenes
**intro** (≤ 8 s): figure with both diagonals, right-angle mark and MN (13) from frame 0. L0: "240?" pops in the panel, then a red ✗. L1: figure pulses, "?" inside; do not draw the triangle.

**question**: full question card (KaTeX, bank wording) in the panel at once, figure left. L0: AC and BD glow, right-angle mark at the crossing, chip "AC + BD = 34". L1: midpoint dots of AB and CD pop (equal ticks on the two halves), MN draws with "13". L2: fill glows, "?". L3: five choice pills pop as spoken. L4: name line, hold.

**asked**: L0: right-angle mark enlarges, then the outline glows. L1: "AC + BD = 34", "AC = ?", "BD = ?". L2: MN pulses, "13 = ?".

**try1**: pause card, `<Countdown seconds={5}>`, question, figure, choices.

**sol1-half**: L0: the two known dots pulse, K's dot pops on BC (ticks on both halves of BC). L1: triangle ABC shaded, BD dimmed, MK draws. L2: a copy of ABC scales from 1 to ½ about B; its bottom side lands exactly on MK. L3: panel row "top segment = ½ · AC", matching parallel arrows on both. L4: triangle BCD shaded; KN draws; a copy scales to ½ about C so that BD lands on KN; row "side segment = ½ · BD".

**sol1-triangle**: L0: right-angle mark at the crossing slides/copies to K. L1: triangle MKN fills purple, "13" on its longest side. L2: rows "½ AC + ½ BD = ½ · 34", "legs add to 17". L3: a "5, 12, 13" chip. L4: row "5² + 12² = 25 + 144 = 169 = 13²". L5: "5 + 12 = 17 ✓"; labels 12 on MK, 5 on KN.

**sol1-area**: L0: "2 × 5 = 10", "2 × 12 = 24", "10 + 24 = 34 ✓"; labels on BD and AC. L1: cut along AC; triangles ABC and ACD in two tints, slide 20 px apart, then back. L2: AC glows as "base 24"; the parts of BD above and below AC glow, one brace "10" along all of BD (do not print 7 and 3). L3: "½ × 24 × 10". L4: "= 120", choice B green, chime, confetti.

**sol2-square** (main motion beat): L0: figure fades to the hidden triangle, its leg labels 12 and 5 fade out (keep "13"). L1: big square corners (120, 160), (732, 160), (732, 772), (120, 772), same scale. The triangle slides by (56, −234) into the top-right corner, then three copies appear one at a time, each the previous one turned 90° about the square's center (426, 466). L2: top side: two braces "long leg" / "short leg" (short part 120–300, long part 300–732), then "17". L3: hole with corners (300, 160), (732, 340), (552, 772), (120, 592); "13" on each side; "square?". L4: zoom at (300, 160): the hole corner sits between two different sharp angles (one from each neighboring triangle); show "sharp + sharp = 90°", then "180° − 90° = 90°" and the corner's right-angle mark. L5: "4 triangles = 17² − 13²". L6: "289 − 169 = 120".

**sol2-match**: L0: figure returns in the box x 100–964, y 268–628; no 24 or 10 on it. L1: diagonals run to the box edges and make four different-size rectangles; in each, the inside half is tinted and the outside half is white. L2: "shape = ½ box". L3: fade the shape and diagonals; draw the box's MIDDLE lines x = 532 and y = 448 (not the diagonals): four equal rectangles, each "long leg × short leg"; one diagonal in each gives eight hidden triangles, counter ×1…×8. L4: "½ × 8 = 4 triangles" beside a small icon of the big square with its four triangles. L5: two small icons: triangle / square.

**traps** (choice pill red with ✗, one at a time): L0 E: box filled, "10 × 24 = 240". L1: only the shape filled, "½ × 240". L2 A: rectangle through all four midpoints (244, 394), (676, 394), (676, 574), (244, 574), "5 × 12 = 60". L3 D: tilted square, "13 × 13 = 169". L4 C: "17 + 17 = 34", "½ × 17 × 17 = 144.5 ≈ 144" (keep the wording "what you'd get if"). L5: right triangle with legs 8.5 and 8.5, "√(8.5² + 8.5²) ≈ 12.02 ≠ 13".

**variant**: 64 px per unit: A (100, 520), B (420, 315), C (940, 520), D (420, 627); midpoints of the opposite sides AB (260, 418) and CD (680, 574). No corner letters (never spoken). L0: diagonals, right-angle mark, "total 18". L1: segment "7". L2: "area = ?", chip "legs: not whole".
**try2**: pause card, `<Countdown seconds={5}>`, variant figure + question.
**variant-answer**: L0: third midpoint (680, 418), hidden triangle fills, "legs add to 18 ÷ 2 = 9". L1: square 9 × 9 with the tilted 7 × 7 inside (long part 6.56/9 of each side; draw to scale, no leg numbers). L2: "81 − 49 = 32", chime. L3: "diagonals = ?" with a wink.

**recap**: L0: main figure, MK glows with AC, KN with BD. L1: big square, "(leg + leg)² − (longest side)² = shape's area" (the quadrilateral, not the hidden triangle). L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Is That Enough?"** at 96 px, "Enough?" in red. Right: main figure big: thick outline, pale green fill with "?", both diagonals with the right-angle mark, purple segment with "13", tag "diagonals: 34 total". No third midpoint, no hidden triangle, no 120, no choices. Check at 0.25 scale.
