# Builder brief: 2026-12-01-square-roots-of-roots

Question `amc_practice_amc10_mock_test_template:c4-051`. Answer **D, 6**. Variant (x³ − 13x² + 26x − 1): **5**.
Line numbers L1-L59 are global (counted across all scenes in narration.json order). 59 lines.
Hook pattern: real-world setup (three square tiles in a row whose areas are the roots). Sign-off: "Keep that pencil moving!"
Title: "x³ − 18x² + 69x − 1: Add the Square Roots | AMC 10 Algebra". Thumb hook: **"Think It's √18?"** (red).
verify.py asserts every number below. meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.

Real values (for honest drawing): roots r ≈ 12.476, s ≈ 5.510, t ≈ 0.0145; sides √r ≈ 3.532, √s ≈ 2.347, √t ≈ 0.120.
(Naming: r = big, s = middle, t = tiny throughout.)

## Core figure A: the tile row (to scale), reuse in intro / question / asked / sol2 / traps
Three squares sitting on one baseline, touching, left to right big, middle, tiny. Scale 180 px per unit:
big side 636 px, middle 422 px, tiny 22 px (a sliver; that IS the joke and the Solution 2 point). Baseline y = 760,
x from 420: big x 420-1056, middle 1056-1478, tiny 1478-1500. Labels inside: "area r", "area s"; tiny: label "t" with a
pointer arrow from above. Under the row: a bracket spanning 420-1500 with "length = ?" (NEVER a ruler, ticks or a number:
the row is exactly 6 units, a ruler would leak the answer). On the question card shrink the row (e.g. scale 0.5, top right).

## Core figure B: the area grid (schematic, NOT to scale)
Big square of side u split 3x3. Use proportions 3:2:1 so all 9 pieces are visible (true sizes would make the t-strip
invisible): 540 px square, column/row widths 270/180/90. Small grey note "not to scale" in a corner.
Top edge labels √r, √s, √t over the columns; left edge the same for rows; overall label "u" on top with a brace.
Diagonal pieces (green #0cc281 tint): r, s, t. Off-diagonal (purple #7b61ff tint): √r√s twice, √s√t twice, √r√t twice,
each pair the same shade so the "matching pairs" read. KaTeX labels ≥ 48 px (shrink to symbol only, e.g. √rs, in the 90-px
strips if needed, or label pieces from outside with leader lines).
Second grid (for v): same layout, edges √rs, √st, √tr; diagonal pieces rs, st, tr; off-diagonal cross pieces.

## Scenes
- **intro** (L1-2): figure A on screen from frame 0. L1: the three tiles pop in left to right (one strong motion beat),
  areas labelled r, s, t; the cubic x³ − 18x² + 69x − 1 = 0 fades in above them. L2: the "length = ?" bracket draws under the row.
- **question** (L3-8): full question card by ~8 s: "x³ − 18x² + 69x − 1 = 0 has three positive real roots r, s, t.
  What is √r + √s + √t?" Choice row (A) 3 (B) 4 (C) 5 (D) 6 (E) 9 appears on L7-L8. Small figure A at the side.
- **asked** (L9-10): L9 arrows tile area r → side √r (show √r along the big tile's top edge, √s, √t likewise).
  L10: highlight the goal √r + √s + √t = row length (bracket "?") with Mark sweep; put "equation → areas only" as a small note.
- **try1** (L11): pause card, Countdown seconds={5}, question still visible.
- **sol1-facts** (L12-15): three fact rows, each appearing on its line with the matching coefficient highlighted in the
  equation above: L12 r + s + t = 18 (−18 circled, sign flip arrow), L13 rs + st + tr = 69 (69 circled),
  L14 rst = 1 (−1 circled, sign flip). L15: u = √r + √s + √t (purple box), row figure small with bracket now labelled u.
- **sol1-square** (L16-19): L16 figure B draws (outer square, then the grid lines, edges √r √s √t, brace u).
  L17 diagonal pieces fill green, labels r, s, t, then side row r + s + t = 18. L18 the six off-diagonal pieces fill purple,
  the √r√s pair flashes together. L19 equation row: u² = 18 + 2v with v = √rs + √st + √tr written under it (2v under the six purple pieces).
- **sol1-again** (L20-25): L20 second grid (for v) draws; edges √rs, √st, √tr. L21 diagonal rs, st, tr → "= 69".
  L22 one cross piece highlighted: √rs · √st. L23 row: √rs·√st = √(rst)·√s = 1·√s (show the middle step, √(rst) = √1 = 1,
  struck through to 1). L24 the three different cross products: √rst·(√r + √s + √t) = u. L25 the pairs pulse (each twice),
  row v² = 69 + 2u. Keep both equations boxed at the end: u² = 18 + 2v, v² = 69 + 2u.
- **sol1-test** (L26-33): table with columns u | v = (u² − 18)/2 | v² | 69 + 2u.
  L26 note "v > 0 → u² > 18". L27 rows 3 (9 < 18) and 4 (16 < 18) appear and get red strike-through.
  L28 row 5: v = 7/2. L29 v² = 49/4 ≈ 12 vs 79 → red ✗. L30 row 9: v = 63/2, v² = 3969/4 ≈ 992 vs 87 → red ✗.
  L31 row 6: v = 9. L32 81 = 81 green ✓. L33 Answer reveal "D: 6" (Answer + chime at END of L33), row bracket labelled u = 6.
  Do not show the 6 row before L31 (fill rows in the order 3, 4, 5, 9, 6).
- **sol2** (L34-43): figure A full size again. L34 product 1 vs sum 18 notes; tiny tile highlighted (zoom inset on the sliver).
  L35 x³ − 18x² + 69x = 1, fade x³ and 18x² grey → 69x ≈ 1. L36 t ≈ 1/69, √t ≈ 0.12 ("a bit more than 1/10").
  L37 for big x: drop −1 (grey strike). L38 x² − 18x + 69 ≈ 0 (show "÷ x"). L39 x = 9 ± √12. L40 ≈ 12.46 and ≈ 5.54.
  L41 √12.46 ≈ 3.53 and √5.54 ≈ 2.35 written on the big and middle tile tops. L42 sum row 3.53 + 2.35 + 0.12 ≈ 6.00,
  bracket "≈ 6". L43 two pills: "choices far apart" and "check your algebra".
- **traps** (L44-48): trap cards in red. B: √18 ≈ 4.24 → "4", with the grid figure small: diagonal pieces only (green) and
  the six purple pieces flashing "missing!"; note u² = 18 + 2v > 18 (L45). A: √v = √9 = 3. E: v = 9 (the products, not the
  sides). C: 3.53 + 2.35 = 5.88 → round down "5", with the tiny tile flashing (L47); L48 "5 failed: 49/4 ≠ 79" (reuse the table row).
  Each card fades to grey once explained; 6 stays green.
- **variant** (L49-50): x³ − 13x² + 26x − 1 = 0, three positive roots, find √r + √s + √t. No choices.
- **try2** (L51): pause card, Countdown seconds={5}.
- **variant-sol** (L52-55): L52 rows u² = 13 + 2v, v² = 26 + 2u. L53 "u² > 13 → start at 4": 3² = 9 < 13 note, u = 4: v = 3/2,
  v² = 9/4 vs 34 ✗. L54 u = 5: v = 6, 6² = 36, 26 + 10 = 36 ✓. L55 answer 5 (chime at end of line).
- **recap** (L56-59): three rule cards: "square the sum → new sum v", "square again: √(rst) links back to u",
  "test choices, keep positive sums". L59 `<SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's √18?" at 96 px, "√18" in red #ef4343. Figure: the three tiles in a row (figure A,
big and middle tiles labelled r and s, the tiny sliver t with an arrow), bracket underneath with "?". The equation
x³ − 18x² + 69x − 1 = 0 small above the tiles is optional. No answer, no ruler, no choice row.
