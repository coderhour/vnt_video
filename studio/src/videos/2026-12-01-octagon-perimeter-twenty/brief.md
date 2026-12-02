# Builder brief: 2026-12-01-octagon-perimeter-twenty

Question: amc_practice_amc10_mixed_template:c2-054 (AMC 10, level 5). Answer **C, 13 + 12√2** (correct_index 2).
60 lines. Hook: trap-first (regular octagon, choice D). Sign-off: "Now go try the variant again without me!"
verify.py prints every coordinate below (all tilings checked: no gaps, no overlaps, tile areas match).

Coordinates are MATH coordinates (y up, units = side length 1). Flip y for the screen. Suggested scale 95–110 px/unit,
stage above y ≈ 860. Sides are named in walk order from the bottom-left corner going counterclockwise:
a = bottom (flat), b = lower-right slant, c = right (upright), d = upper-right slant, then a (top), b (upper-left),
c (left), d (lower-left). Opposite sides are equal.

Choices (KaTeX, use \dfrac): A 12+12\sqrt2, B 12+\dfrac{25}{2}\sqrt2, C 13+12\sqrt2, D \dfrac{25}{2}+\dfrac{25}{2}\sqrt2, E 22+12\sqrt2.

## Figures
- **Winner W = (a,b,c,d) = (2,3,2,3)**: vertices (0,0) (2,0) (4.121,2.121) (4.121,4.121) (2,6.243) (0,6.243) (−2.121,4.121) (−2.121,2.121).
  Tiles: flat×flat square (2.121,2.121)-(4.121,2.121)-(4.121,4.121)-(2.121,4.121) [a·c = 4]; slant×slant tilted
  square (0,2) (2.121,4.121) (0,6.243) (−2.121,4.121) [b·d = 9]; leaning tiles (0,0)(2,0)(4.121,2.121)(2.121,2.121);
  (2.121,4.121)(4.121,4.121)(2,6.243)(0,6.243); (0,0)(2.121,2.121)(2.121,4.121)(0,2); (0,0)(0,2)(−2.121,4.121)(−2.121,2.121).
  Box: x ∈ [−2.121, 4.121], y ∈ [0, 6.243] → a square of side 2+3√2 ≈ 6.243.
- **Letter figure L = (2,1,4,3)** (all four sides different, so no letter looks equal to another by accident; its area
  11+12√2 is NOT a choice, so it can't leak or mislead): vertices (0,0) (2,0) (2.707,0.707) (2.707,4.707) (0.586,6.828)
  (−1.414,6.828) (−2.121,6.121) (−2.121,2.121). Tiles: a×c rectangle (0.707,0.707)(2.707,0.707)(2.707,4.707)(0.707,4.707);
  b×d tilted rectangle (0,4)(0.707,4.707)(−1.414,6.828)(−2.121,6.121); a×b (0,0)(2,0)(2.707,0.707)(0.707,0.707);
  a×d (0.707,4.707)(2.707,4.707)(0.586,6.828)(−1.414,6.828); b×c (0,0)(0.707,0.707)(0.707,4.707)(0,4);
  c×d (0,0)(0,4)(−2.121,6.121)(−2.121,2.121).
- Do NOT draw W with side labels before the `split` scene's four-and-six lines (it gives the answer away). Intro/question
  use a neutral equal-angle octagon: L (no labels) or a ghost regular octagon for the hook only.
- Variant V = (1,2,1,2): vertices (0,0)(1,0)(2.414,1.414)(2.414,2.414)(1,3.828)(0,3.828)(−1.414,2.414)(−1.414,1.414). Show only at the variant answer line.

## Scenes
- **intro** (chapter The question): L1 a regular octagon (ghost, grey) with "2.5" on every side; L2 red ✗ over "2.5",
  chip "sides must be whole numbers" (20 ÷ 8 = 2.5 on screen). Figure on screen from frame 0.
- **question**: question card + figure L unlabelled + the five choices row (A–E as above), each choice highlighted as read
  (L4 A,B; L5 C; L6 D; L7 E). Name line last.
- **asked**: L1 "angle sum = 1080°" (6 × 180°); L2 "1080° ÷ 8 = 135°" with 135° arc marks at all 8 corners of L;
  L3 highlight "whole numbers", "sum = 20" (Mark sweeps) on the question card.
- **try1**: pause card, Countdown seconds=5, question still visible.
- **closing** (chapter Opposite sides match): on L. L1 an arrow walks the sides, a 45° turn arc at each corner (the
  exterior turn, not the 135° interior). L2 colour sides: flat (a, top a, c, left c) teal `#0cc281`, slanted purple `#7b61ff`.
  L3 zoom on one slant: a little dashed square with the slant as its diagonal, label "side × √2 = slant".
  L4 a slant of 3 with its across-part "3/√2" drawn as a horizontal dashed leg (= 3√2/2). L5 left/right arrows: "right moves =
  left moves". L6 two columns "whole numbers" (flat sides) vs "√2 amounts" (slants). L7 "√2 is not a fraction → can't cancel".
  L8 equation bottom = top, both flat horizontal sides flash together. L9 the two slanted pairs flash in matching colours.
  (Show rows: across: a₁ − a₅ = 0 and a₂ + a₈ = a₄ + a₆; up/down: a₃ = a₇ and a₂ + a₄ = a₆ + a₈ ⇒ a₂ = a₆, a₄ = a₈.)
- **letters**: L1 labels a, b, c, d, a, b, c, d appear in walk order on L (each letter its own colour, opposite sides
  same colour). L2 row "2(a+b+c+d) = 20 ⇒ a+b+c+d = 10".
- **tiles** (chapter Solution 1): on L, cut into the 6 tiles listed above (draw the cut lines, then fill).
  L2 fill the a×c rectangle, label "a·c"; L3 fill the b×d tilted rectangle with a right-angle mark, label "b·d";
  L4 the four leaning tiles get a lighter fill; L5 zoom on the a×b tile: base a, dashed height b/√2 (drop from (0.707,0.707)
  to (0.707,0)); L6 label "ab/√2" on it, then "ad/√2", "cb/√2", "cd/√2" on the other three; L7 row
  (ab+ad+cb+cd)/√2 = (a+c)(b+d)/√2; L8 boxed formula: Area = ac + bd + \dfrac{(a+c)(b+d)}{\sqrt2}, "whole part" under ac+bd, "√2 part" under the fraction.
- **split** (chapter The best split): right panel table. L1 p = a+c, q = b+d, p+q = 10. L2 row \dfrac{pq}{\sqrt2} = \dfrac{pq}{2}\sqrt2.
  L3 small pairs: 2×3=6 vs 1×4=4 (close parts win). L4 row p=5,q=5: ac = 2·3 = 6, bd = 2·3 = 6. L5 = 12 + \dfrac{25}{2}\sqrt2.
  L6 p=4,q=6: flat 2,2 slanted 3,3 (NOW W can appear with labels). L7 = 4 + 9 + 12√2 = 13 + 12√2.
  L8 "+1 whole, −\dfrac{\sqrt2}{2}" and "\dfrac{\sqrt2}{2} < 1" (≈ 0.71 on screen only, never spoken). L9 p=3,q=7: 1·2 + 3·4 = 14 → 14 + \dfrac{21}{2}\sqrt2 (red "smaller").
  L10 full table (p: whole + coef√2 ≈): 2: 17 + 8√2 ≈ 28.31 | 3: 14 + 10.5√2 ≈ 28.85 | 4: 13 + 12√2 ≈ 29.97 | 5: 12 + 12.5√2 ≈ 29.68 |
  6: 13 + 12√2 ≈ 29.97 | 7 ≈ 28.85 | 8 ≈ 28.31; rows 4 and 6 tie (W flipped: flat 3,3 slanted 2,2 is the same area). Answer chip
  C 13 + 12√2 with chime at END of L10.
- **box** (chapter Solution 2): on W. L1 draw the bounding box (x −2.121..4.121, y 0..6.243). L2 bottom edge split:
  3/√2 | 2 | 3/√2, row 2 + 2·\dfrac{3}{\sqrt2} = 2 + 3\sqrt2. L3 row (2+3√2)² = 4 + 12√2 + 18 = 22 + 12√2 (show the middle step).
  L4 one corner triangle (e.g. (2,0),(4.121,0),(4.121,2.121)) shaded red, its dashed square of diagonal 3 completed, label "9/4".
  L5 four corners shaded, row 4 · \dfrac94 = 9; 22 − 9 = 13 → 13 + 12√2 ✓. L6 two chips: "Box & cut: one shape" / "Tiles: every shape".
- **traps** (chapter Common traps), cards with red sums: E: box (2+3√2)² = 22 + 12√2, corners not cut (W with box, corners
  hatched red). D: 20 ÷ 8 = 2.5, not whole (regular octagon ghost), area \dfrac{25}{2} + \dfrac{25}{2}\sqrt2. B: p=q=5,
  6 + 6 + \dfrac{25}{2}\sqrt2 = 12 + \dfrac{25}{2}\sqrt2 ≈ 29.68 < 29.97. A: flat 1,3, slanted 3,3: 1·3 + 3·3 + \dfrac{4·6}{2}\sqrt2 = 12 + 12√2.
- **variant** (chapter Your turn): card "Equal angles, whole sides, perimeter 12. Largest area?"; try2 pause, Countdown 5.
- **variant-sol**: L1 a+b+c+d = 6; p=q=3: 1·2 + 1·2 + \dfrac{9}{2}\sqrt2 = 4 + \dfrac92\sqrt2. L2 p=2,q=4: 1·1 + 2·2 + \dfrac{8}{2}\sqrt2 = 5 + 4√2 (green, "bigger").
  L3 draw V with labels 1,2,1,2,…; answer chip 5 + 4√2, chime at line end.
- **recap** (chapter Recap): L1 key idea card: "whole part = whole part, √2 part = √2 part". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice". Hook (96 px, "Regular?" dark, "Not Allowed" red): **"Regular? Not Allowed"**. Figure: big ghost
regular octagon with "2.5" on its sides and a red ✗, beside/behind it the unlabelled lopsided octagon L with "?" on its sides. No
answer, no W labels, no choices. Title "Biggest Octagon With Perimeter 20? | AMC 10 Geometry" shares no word with the hook.
Title runner-up: "Octagon Perimeter 20: The Max-Area Trap" (lost: weaker query match on "biggest/largest area").
