# Builder brief: 2026-12-01-whole-bisector-120

Question `amc_practice_amc10_geometry_template:c2-069` (AMC 10, level 5). Answer **120 (choice D, correct_index 3)**.
Hook pattern: trap-first (15, the 3-5-7 triangle). Sign-off "You have got this!" (`SignOff text="You have got this!"`).
Title: "Smallest 120° Triangle, Whole Bisector | AMC 10 Geometry". Thumb hook: **"Think It's 15?"** (15 in red).
Sibling note: `2026-12-01-whole-sides-120-degrees` (a different question: counting 120° triangles) draws the same kind of
helper 30-60-90 triangle; reuse its look if handy, but nothing is shared at runtime.
Letters: a, b = sides beside the 120° angle, c = far side, L = bisector (show plain italic L on screen, the voice says "L").

## Main figure (maths coords, y up; suggested scale 90 px/unit, origin C at about screen (760, 640), screen y = 640 − 90·y)
- C = (0, 0): the 120° corner. B = (5, 0). A = (−1.5, 2.598) (= 3·(cos120°, sin120°)). So CA = a = 3, CB = b = 5, AB = c = 7.
- D = (0.9375, 1.624): foot of the bisector on AB (AD:DB = 3:5). CD = L = 15/8 = 1.875, at 60° from CB.
- The 120° angle is obviously obtuse and the triangle is clearly scalene: nothing accidentally looks equal/perpendicular.
  Do NOT put a right-angle mark anywhere on the main triangle.
- Helper (sol1): F = (−1.5, 0) = foot of the perpendicular from A to line BC extended. Dashed extension C→F, dashed height AF
  (length a·√3/2 ≈ 2.598), right-angle mark at F. Outside angle ∠ACF = 60°.
- Equilateral (sol2): E = (−3, 0) on BC extended past C by a. Triangle ACE has all sides 3 (equilateral). AE ∥ CD (both at 60°).
  Fits: leftmost x = −3 → screen x ≈ 490; rightmost B → 1210. Keep the right panel (equations) at x ≥ 1250.

## Scenes
**intro** (1 line, ≤ 8 s): figure from frame 0: triangle with 120° arc at C, bisector CD dashed, sides labelled 3, 5, 7.
Big red "15?" chip next to it; on "It's wrong" stamp a red cross on it. Perimeter 3+5+7 = 15 may show as the trap sum.
**question**: question card (full prompt) + figure (generic labels a, b, c, L on the bisector) by ~8 s. Line 4–5: choices row
A 15 · B 60 · C 105 · D 120 · E 420 (`Choices`), each chip highlighted as read.
**asked**: line 0 highlight sides CA (a), CB (b) in primary green, far side AB (c) grey; line 1 bisector CD in purple with "L",
then four small "whole?" ticks next to a, b, c, L.
**try1**: pause card, `<Countdown seconds={5}>`, question + figure visible.

**sol1-helper** (chapter "Solution 1: Compare areas"):
- l1: equilateral triangle (side s, all 60°) splits down the middle into a 30-60-90 triangle; label the height √3/2 · side.
- l2: a slanted side of length s from a 60° corner, its height = (√3/2)·s, shown as a dashed vertical.
- l3: on the main figure: extension C→F, outside angle 60° at C marked, height AF = (√3/2)·a. Text "120° + 60° = 180°".
**sol1-areas**:
- l0: two 60° arcs at C either side of CD (the bisector).
- l1: shade triangle ACD (left part, green tint) + row `\tfrac12 \cdot a \cdot L \cdot \tfrac{\sqrt3}{2}`.
- l2: shade triangle DCB (right part, purple tint) + row `\tfrac12 \cdot b \cdot L \cdot \tfrac{\sqrt3}{2}`.
- l3: whole triangle outline pulse + row `\tfrac12 \cdot a \cdot b \cdot \tfrac{\sqrt3}{2}` (uses the 120° corner + helper).
- l4: equation row: `\tfrac12 ab\tfrac{\sqrt3}{2} = \tfrac12 aL\tfrac{\sqrt3}{2} + \tfrac12 bL\tfrac{\sqrt3}{2}`; highlight the factor ½·√3/2 in each term.
- l5: `\cancel` EVERY ½·√3/2 (all three terms), then row `ab = L(a+b)`.
- l6: boxed formula `L = \dfrac{ab}{a+b}` (keep it on screen in a corner for the rest of solution 1).
**sol1-family**:
- l1: on the helper picture: right triangle A-F-B with legs (√3/2)·a and b + a/2, hypotenuse c. Rows:
  `c^2 = \left(\tfrac{\sqrt3}{2}a\right)^2 + \left(b+\tfrac a2\right)^2` then `c^2 = a^2 + ab + b^2` (show both rows; the voice says "then tidy up" implicitly—don't skip the middle row).
- l2: `3^2 + 3\cdot5 + 5^2 = 9 + 15 + 25 = 49 = 7^2` with a green check.
- l3: small table of the three smallest: 3-5-7 (highlighted), 7-8-13, 5-16-19.
**sol1-scale**:
- l0: `L = \dfrac{3\cdot5}{3+5} = \dfrac{15}{8}` red "not whole".
- l1: triangle grows (scale animation, sides 3k, 5k, 7k) with `L = \dfrac{15k}{8}`. Step k through whole values only
  (k = 1, 2, …) if you show a counter; do NOT sweep past 8 into readouts that show 120 early (perimeter readout hidden until l5).
- l2: "15 and 8 share no factor" → `8 \mid k`.
- l3: sides 24, 40, 56 labelled, L = 15 on the bisector.
- l4: check row `24 \times 40 = 960 = 15 \times 64` (64 = 24 + 40, show it under the 64).
- l5: perimeter `24 + 40 + 56 = 120` — the answer reveal (`Answer` with chime at END of line), choice D highlighted.
**sol1-best**:
- l0: "shrink" arrow: any such triangle = k × (triangle with no common factor).
- l1–l2: rows `\gcd(ab,\, a+b) = 1`; reason card: "a factor p of ab divides a or b; if p also divides a+b, it divides both" (use words, not p, if it is cleaner; the voice says "a shared factor").
- l3: `k \ge a+b` → 3-5-7: `8 \times 15 = 120`.
- l4: 7-8-13: `15 \times 28 = 420`; then "the rest are bigger" (e.g. 5-16-19: 21 × 40 = 840 as a faint third row — it is true).

**sol2** (chapter "Solution 2: An equilateral triangle"), main figure (generic a, b, L):
- l0: extend BC past C to E with CE = a (draw the segment growing, label a).
- l1: angle ∠ACE marked 60° with "180° − 120° = 60°".
- l2: triangle ACE fills in light green, all three sides labelled a, three 60° marks → "equilateral".
- l3: AE and CD both highlighted purple with parallel arrow ticks (both at 60°).
- l4: small triangle B-C-D (sides b, L) vs big triangle B-E-A (sides a+b, a): show them side by side or outlined in two colours; matching sides: CD ↔ EA, BC ↔ BE.
- l5: row `\dfrac{L}{a} = \dfrac{b}{a+b}` → "same formula" (show `L = \dfrac{ab}{a+b}` next to it).
- l6: `\dfrac1L = \dfrac1a + \dfrac1b`.
- l7: `\dfrac13 + \dfrac15 = \dfrac{8}{15}` → `L = \dfrac{15}{8}`.
- l8: tip card: "120° angle → look for an equilateral triangle".

**traps** (chapter "Common traps"), one red trap card per choice, with its sum:
- A 15: `3 + 5 + 7 = 15`, but `L = \dfrac{15}{8}` (not whole).
- B 60: wrong formula `L = \dfrac{2ab}{a+b}` (red) → `\dfrac{15}{4}` → ×4 → 12, 20, 28, `12+20+28 = 60`; real `L = \dfrac{12\cdot20}{32} = \dfrac{15}{2}` (not whole).
- C 105: wrong `\dfrac{ab}{c} = \dfrac{15}{7}` → ×7 → 21, 35, 49, `21+35+49 = 105`; real `L = \dfrac{21\cdot35}{56} = \dfrac{105}{8}` (not whole).
- E 420: 7-8-13 × 15 → 105, 120, 195, `105+120+195 = 420`, L = 56 ✓ whole, but 420 > 120 (amber "works, too big", not red cross).

**variant** (chapter "Your turn: a variant"): card "120° angle, whole sides, bisector L = 45. Perimeter?" + small figure.
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-answer**:
- l0: `L = m \cdot ab`, other families `ab \ge 56 > 45` (7·8 = 56).
- l1: `\dfrac{15k}{8} = 45 \Rightarrow k = 24`.
- l2: sides `72, 120, 168` (= 3·24, 5·24, 7·24), `72+120+168 = 360` (answer chip with chime at end).
**recap** (chapter "Recap"): l0 key-idea card "Split the angle → compare areas → L = ab/(a+b)"; l1 "scale the smallest triangle until every length is whole"; l2 `<SignOff text="You have got this!" />`.

## Thumb (`Thumb` on `ThumbFrame`, chip "AMC 10 Practice")
Hook (96 px): "Think It's **15**?" with 15 in red. Figure: the 3-5-7 triangle (same coordinates, big), sides labelled 3, 5, 7,
120° arc at C, bisector CD in purple with a big "L = ?" label. No answer (no 120 perimeter, no 24/40/56), no choice row.
