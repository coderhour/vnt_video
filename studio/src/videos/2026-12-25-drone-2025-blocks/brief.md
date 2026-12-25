# Builder brief: 2026-12-25-drone-2025-blocks

Question: `amc_practice_amc10_mixed_template:c2-024` (AMC 10, level 4)
Prompt: How many ordered pairs \((x,y)\) of integers satisfy \(x^2+y^2=2025^2\)? (Note that \(2025=3^4\cdot5^2\).)
Choices (fixed order): A 12, B 16, **C 20 (correct)**, D 24, E 36. Variant (117²): 12.
Core trick: 3 divides x² + y² only if 3 divides both x and y, so divide out all the 3s and count lattice points on the radius-25 circle: 4 + 8 + 8 = 20.

`verify.py` asserts every number below. Line refs = `scene[i]`, 0-based. Hook pattern: **real-world setup** (as assigned): a drone over a street grid.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`. App-first: no mp4 render, keep `"mp4": "pending"`.
Replace the CHAPTERS line in meta.json with the chapter list from tts.py.
Related video to copy circle/dot helpers from: `2026-12-15-right-triangles-on-65-circle` (its count is a different one: 36 points on radius 65).

Title + thumb pairs considered:
1. **"x² + y² = 2025²: How Many Pairs? | AMC 10 Number Theory" + "Where Can It Land?"** (chosen)
2. "2025 Blocks From Home: Which Corners? | AMC 10 Circles" + "Where Can It Land?"
3. "Whole Points on a Giant Circle | AMC 10 Number Theory" + "Only Four Spots?"
4. "Shrink a Circle of Radius 2025 | AMC 10 Number Theory" + "Too Big to List?"
5. "2025² as Two Squares: How Many Ways? | AMC 10 Practice" + "Just the Axes?"
Chosen over #2 because it carries the equation people search for, and the thumb brings the drone story. #4 gives the key idea away.
Query test: "x^2 + y^2 = 2025^2 integer solutions", "AMC 10 number theory problem", "integer points on a circle": title + first description lines.

## Global rules
- Before `sol1-count[1]`: never show the count 8 for a family; before `sol1-count[4]`: no "= 20", no highlighted choice (the plain choices row is fine).
- Before `sol1-list[4]`: never mark, stop at or label (0, 25), (7, 24), (15, 20) or their mirror points on any circle, and no axis dots. Before `sol1-shrink[4]`: radius 25 not named.
- Before `sol1-count[0]`: only the three points (0, 25), (7, 24), (15, 20) may be marked, not their mirrors.
- Before `variant-answer[2]`: no points on the variant circle. Before `variant-answer[4]`: no count 12 in the variant.
- Never draw a unit grid on a circle of radius 2025 (it would be solid ink). The city grid is only in the intro and the thumb, tagged "not to scale".
- Equal x and y scales in every plot. y up in maths, down on screen.
- Colours: axis points amber `#f59f0a`; (7, 24) family violet `#7b61ff`; (15, 20) = 3-4-5 family green `#0cc281`; traps `#ef4343`; correct `#21c45d`.
  Keep one colour per family through list, count and Solution 2.
- KaTeX at least 48 px, `\\` doubled in JS strings. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figures
- **City (intro)**: street lines every 60 px, home at (560, 560), landing corner "?" at (860, 380), which is 5 streets right and 3 up. This direction is NOT a real solution: keep it generic. Tag "not to scale".
- **Big circle**: centre (480, 450), drawn radius 300, axes through the centre, home icon at the centre, one radius line at 28° labelled 2025. No dots. Right panel x 860–1880.
- **Small circle**: M(m, n) = (480 + 12m, 450 − 12n), radius 25 → 300 px. First-quarter points on screen: (7, 24) → (564, 162), (24, 7) → (768, 366), (15, 20) → (660, 210), (20, 15) → (720, 270), (0, 25) → (480, 150), (25, 0) → (780, 450). Dot radius ≈ 11. Labels OUTSIDE the circle.
  A faint 5-unit grid is fine here (60 px), no unit dots.
- **Variant circle**: V(m, n) = (480 + 22m, 450 − 22n), radius 13 → 286 px. Points: (5, 12) → (590, 186), (12, 5) → (744, 340), (0, 13) → (480, 164), (13, 0) → (766, 450).

## Scenes
- **intro**: city grid, home and drone from frame 0. [0] drone flies along the straight line, label "2025 blocks", lands on the corner in a "?" ring. [1] the ring blinks; a dashed arc of the circle sweeps out both ways from it. No other corners marked.
- **question**: full question card with the note + choices row, all visible from the first frame. [0] sweep "ordered pairs (x, y) of integers". [1] sweep x² + y² = 2025². [2] choices pulse A to E. [3] name line, no wordmark.
- **asked**: big circle. [0] home at the centre, radius labelled 2025. [1] tag "x, y whole numbers", chips "0 is OK", "negatives are OK". [2] panel "2025 = 3⁴ · 5²".
- **try1**: pause card, question and choices visible.
- **sol1-threes** (number work, no circle): [0] a long list 2025² − 0², 2025² − 1², 2025² − 2², … scrolls and is swept away; header "÷ 3: what's left over?". [1] row "(3k)² = 9k²", remainder pill 0. [2] number line with 3k marked and its neighbours 3k − 1, 3k + 1; row "(3k ± 1)² = 9k² ± 6k + 1", the 9k² ± 6k part tagged "multiple of 3", remainder pill 1. [3] tile squares: 4 × 4 = five groups of 3 + 1 loose tile, "16 = 15 + 1"; 5 × 5 = eight groups of 3 + 1, "25 = 24 + 1". [4] 2 × 2 addition table of remainders 0/1: 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1, 1 + 1 = 2; the 0 cell lights green, "both multiples of 3" boxed.
- **sol1-shrink** (aha beat): circle left, rows right. [0] "x² + y² = 2025²", "2025² = 3 · (3⁷ · 5⁴)", so "3 | x and 3 | y" written as "x, y: multiples of 3". [1] row "(x/3)² + (y/3)² = (2025/3)² = 675²"; the circle shrinks a little, label 2025 → 675. [2] two concentric circles 2025 and 675 with one generic point at 28° on each, both tagged only "point"; arrow in "÷ 3", arrow out "× 3". [3] pill "same number of points". [4] chain 2025 → 675 → 225 → 75 → 25 with "÷ 3" on each arrow, each number landing on its word; the circle shrinks at each step (schematic, tag "not to scale"). [5] "25 = 3 · 8 + 1", stop; the radius-25 circle grows to the small-circle figure. Side note "2025 = 81 · 25".
- **sol1-list** (small circle left without dots, rows right): [0] "m² + n² = 25² = 625". [1] chip "signs later", "m = smaller number". [2] "18² + 18² = 324 + 324 = 648 > 625", then "m ≤ 17". [3] table of m = 0…17 in 3 columns of 6, "625 − m²": 625, 624, 621, 616, 609, 600 | 589, 576, 561, 544, 525, 504 | 481, 456, 429, 400, 369, 336; cells fill quickly, all the same grey (no hint which work). [4] on the words, the rows m = 0, 7, 15 light up: "625 = 25²", "576 = 24²", "400 = 20²"; the others dim. [5] pairs (0, 25), (7, 24), (15, 20) as coloured pills, one dot each on the circle.
- **sol1-count**: small circle left, count rows right. [0] violet: (7, 24) and (24, 7) dots, then the mirror dots in all quarters (±7, ±24), (±24, ±7). [1] "2 · 2 · 2 = 8" with labels "order, sign, sign"; then green (±15, ±20), (±20, ±15), "8". [2] "−0 = 0" ; amber dots (0, ±25), (±25, 0), "4". [3] "4 + 8 + 8". [4] "= 20", badge "C: 20", chime at the END of the line. Small note "each one × 81 → a point on the 2025 circle".
- **sol2-family**: big circle left. [0] a point P in the first quarter, generic at 28°, line from P to the x-axis with a right-angle mark. [1] triangle fills, legs |x|, |y|, long side 2025. [2] "÷ greatest common factor g": legs |x|/g, |y|/g, long side 2025/g. [3] "long side = 3 · ▢ ?" red ✗; recall chip from sol1-threes[4] "both legs multiples of 3", then "all three share a 3" ✗. [4] "3⁴ · 5²" with 3⁴ struck out; three slots "1", "5", "25".
- **sol2-count**: table, columns "long side | small triangle | stretch | points". [0] row 1: flat, "0² + 1² = 1²", × 2025, points 4 (amber). [1] row 5: 3-4-5 drawn to scale, "9 + 16 = 25". [2] row 25: 7-24-25 drawn to scale, "49 + 576 = 625"; beside it "15-20-25 = (3, 4, 5) × 5" struck, moves up to row 5. [3] stretch column: "× 405 → (1215, 1620)", points 8; "× 81 → (567, 1944)", points 8. [4] "4 + 8 + 8 = 20"; pill "know your triangles → families".
- **traps** (one card at a time): [0] B: small circle, amber dots as hollow ghosts, "8 + 8 = 16". [1] D: "8 + 8 + 8 = 24" red, then "(25, −0) = (25, 0)". [2] A: card "shortcut: 4 × (number of 5s + 1)", small tag "3s don't add points here". [3] "2025 = 3⁴ · 5²" → "4 × (2 + 1) = 12" red. [4] "2025² = 3⁸ · 5⁴" → "4 × (4 + 1) = 20" green. [5] E: "4 + 8 + 8 + 8 + 8 = 36" red, the two extra 8s tagged "9-12-15" and "27-36-45". [6] three rows: "(3, 4) × 405", "(9, 12) × 135", "(27, 36) × 45", all "= (1215, 1620)", arrows into one dot.
- **variant**: card "How many ordered pairs (x, y) of integers satisfy x² + y² = 117²?" No choices, no hint about 13.
- **try2**: pause card, card visible.
- **variant-answer**: variant circle left without dots. [0] chain "117 → 39 → 13". [1] "m² + n² = 13² = 169"; "10² + 10² = 200 > 169", then "m ≤ 9". [2] list "169 − m²" for m = 0…9: 169, 168, 165, 160, 153, 144, 133, 120, 105, 88; "169 = 13²" and "144 = 12²" light; dots (0, 13), (5, 12). [3] mirrors appear: "4", then "8", "4 + 8". [4] "= 12", chime at the end.
- **recap**: [0] "x² + y² = multiple of 3 → x and y are multiples of 3", chain 2025 → … → 25. [1] small circle with all 20 dots in family colours, "−0 = 0" beside an amber dot. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Where Can It **Land?**" (96 px, "Land?" in red). Figure right, big: a few bold street lines, home icon low left of centre, the drone on a thick line to one corner with a large "?", label "2025" along the line, a dashed arc through the corner. No circle dots, no shrinking, no choices.
