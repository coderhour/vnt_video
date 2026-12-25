# Builder brief: 2026-12-25-bug-on-trampoline-rim

Question `amc_practice_amc10_geometry_template:c1-659` (AMC 10, level 4).
Prompt: Square \(ABCD\) is inscribed in a circle. Point \(P\) is on the short arc \(AB\), with \(PA = 1\) and \(PC = 7\), as shown. What is \(PB\)?
Core trick: AC is a diameter (side 5), angle BPC = 45°; or Ptolemy on APBC: PC = PA + √2·PB.

Choices A 2√2, **B 3√2 (correct)**, C 4√2, D 5√2, E 6√2. Variant: PA = 7, PC = 17 → **PB = 5√2** (side 13). `verify.py` asserts every number and coordinate here.
57 lines. Line refs = L0, L1… within a scene. Hook pattern: **real-world setup** (as assigned): a bug on the rim of a round trampoline. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.
Nearest relative: `2026-12-25-square-rim-two-sums` (same figure family, but it gives a SUM of two distances and never finds a length). Here the main method is the diameter, the 45° angle and choosing between two roots. Don't reuse its wording or its title.

## Title + thumb hook
Title (54): "Square in a Circle, 1 and 7: Find PB | AMC 10 Geometry". **Thumb hook: "Next corner?"** ("corner?" in red).
Pairs considered: (1) the chosen one; (2) "A Bug on a Trampoline: How Far? | AMC 10 Geometry" + "1, 7, and…?"; (3) "3√2 or 4√2? One Point on a Circle | AMC 10 Geometry" + "Pick one"; (4) "Two Lengths Unlock This Square | AMC 10 Geometry" + "Only 1 and 7?"; (5) "1 and 7. How Long Is PB? | AMC 10 Geometry" + "Square inside". (1) beats (2) because it carries the search words "square in a circle"; (3) gives away too much.

## Figure (maths coords, y up, circle center (0,0), true lengths, to scale, same layout as the bank figure)
Main, radius 5/√2 ≈ 3.5355: A (−2.5, 2.5) top left, B (2.5, 2.5) top right, C (2.5, −2.5) bottom right, D (−2.5, −2.5) bottom left, P (−1.7, 3.1). Helpers: F (0.1, 0.7), Q (1.9, −1.7). P, F, Q, C lie on one line in that order.
Screen = (450 + 82.02x, 460 − 82.02y): A (245,255), B (655,255), C (655,665), D (245,665), P (311,206), F (458,403), Q (606,599); circle center (450,460), r 290.
Variant, radius 13/√2 ≈ 9.1924: corners (±6.5, ±6.5), same names; P (−0.0385, 9.1923), Q (3.8077, −0.0385). Scale 31.55 px per unit: same screen corners, P (449,170), Q (570,461).
Equation panel x ≈ 970–1880. PA is only 82 px long: put its "1" outside the circle, up-left, with a white halo; P's label above P; A's label left of A. In sol1-height and sol3-* a smooth zoom into the upper right part is welcome if labels crowd.

Colours, used for the same length in figure AND equations: PA amber, PC teal/blue, PB purple #7b61ff, square dark ink, circle grey. Traps #ef4343, correct #21c45d. Labels ≥ 48 px, `\dfrac` in KaTeX.

## Global rules: never show X before line Y
- The circle's center is close to PC but NOT on it, and AC is close to PC near C. Draw AC dashed and light, and don't draw a center dot except in sol1-side L0 (then fade it).
- Diagonal AC not before sol1-side L0 (it isn't in the prompt). Never draw diagonal BD.
- The side length 5 not before sol1-side L4. The 45° mark not before sol1-angle L1. F not before sol1-height L0. Q not before sol3-turn L1.
- PB always shows "?" until sol1-solve. No decimals anywhere.
- 3√2 outside the choice chips, and the lit chip B, not before sol1-solve (both candidates 3√2 and 4√2 appear at L4, chosen at L7).
- The quarter turn is one rigid rotation by a shared angle, never straight-line tweens of the corners.
- Variant: no 10, 13, 5, 12 or 5√2 before variant-sol says them. P looks like the middle of the arc but isn't: never put equal ticks on PA and PB (7 and 5√2 are different).
- Captions own y > 860. Every spoken number is on screen at that moment.

## Scenes
**intro** From frame 0: the figure's circle filled dark blue as a trampoline seen from above, a round leg cap at each corner, a faint square joining them, a small bug at P. L0: legs pop one by one, then the bug. L1: PA draws with "1 ft", PC with "7 ft", then PB dashed with "?" at "this one".
**question** The trampoline and bug fade into the plain figure. Full prompt card + five choice chips at once on L0. L0: square and corner labels trace. L1: the short arc A→B glows, P pops. L2: "PA = 1", "PC = 7", then "PB = ?" glow in turn. L3: name line, nothing new.
**asked** L0: PA glows, then PC, then PB with "?". L1: "?" on a side of the square, then on the circle's rim; both fade.
**try1** `<Countdown seconds={5}>`, figure, prompt and choices visible.

**sol1-side** L0: center dot pops, dashed AC draws through it, tag "diameter". L1: P glows, right-angle mark drops in at P between PA and PC; panel "diameter → 90°". L2: "1² + 7² = 1 + 49 = 50". L3: "AC² = 50"; triangle ABC fills lightly with the right-angle mark at B, side letter s on AB and BC; "s² + s² = 50", "s² = 25". L4: "s = 5" and 5 labels on AB and BC; small tick sound.
**sol1-angle** Fade AC and the triangle fill. L0: rays PB and PC glow; the arc from B down to C (right side of the circle) glows. L1: "angle on the circle = ½ · its arc", then "arc BC = 90°" (¼ of the circle), then "∠BPC = ½ · 90° = 45°" and a 45° mark at P between PB and PC.
**sol1-height** L0: segment BF draws from B to PC, right-angle mark at F, label F. L1: triangle PFB fills light purple, angles 45°, 90°, 45°, equal ticks on PF and BF, both labelled x. L2: a bracket along all of PC reads 7; FC gets "7 − x".
**sol1-solve** L0: triangle BFC fills light blue; legs x and 7 − x, long side 5. L1: "x² + (7 − x)² = 25". L2: small middle row "2x² − 14x + 24 = 0", then "x² − 7x + 12 = 0". L3: "(x − 3)(x − 4) = 0", "x = 3 or x = 4". L4: "PB = √2 · x", two cards "3√2" and "4√2", both with "?". L5: arc A→B glows, P slides a little along it and returns; PB and AB glow; "PB < 5". L6: card 4√2 gets "= √32 > √25 = 5", red cross. L7: card 3√2 gets "= √18 < √25 = 5", check mark; chip B lights, chime at the END of the line. Strong beat.

**sol2-rule** Clear helpers (F, x, angle marks). L0: title card "Ptolemy's theorem". L1: use a small GENERIC four-sided shape on a circle in the panel (corners at 100°, 205°, 290°, 20°), sides p, q, r, w, diagonals d₁, d₂: diagonals glow, then opposite pairs in two colours; "d₁ · d₂ = p·r + q·w". L2: main figure: outline A→P→B→C→A bold (AC is now a SIDE of this shape), then AB and PC thick as its diagonals.
**sol2-apply** L0: "AB = BC = 5", "AC = 5√2" on the figure. L1: "5 · 7 = 1 · 5 + PB · 5√2", term by term, lighting AB & PC, then PA & BC, then PB & AC. L2: strike the 5s with `\cancel`; "7 = 1 + √2 · PB". L3: "√2 · PB = 6", "PB = 6/√2 = 3√2", check mark.

**sol3-turn** Clean figure again: square, circle, PA, PB, PC; no side numbers. L0: triangle PAB fills light and starts turning 0→90° counterclockwise around B, leaving a ghost. THE motion beat of the video; it may run into L1. L1: equal ticks on BA and BC, right-angle mark at B; the copy of A lands on C, the copy of P lands on Q, label Q. L2: arc P→B glows; the same arc mark at A (∠PAB) and at C (∠PCB); "∠PAB = ∠PCB"; check mark at Q on PC. L3: "CQ = PA = 1" on the figure in amber; bracket P→Q "7 − 1 = 6".
**sol3-finish** L0: triangle PBQ fills, equal ticks on BP and BQ, right-angle mark at B; "PQ = √2 · PB", "6 = √2 · PB". L1: "PB = 6/√2 = 3√2", check mark. L2: tip card: "equal sides + right angle → quarter turn".

**traps** Figure left, one card per choice on the right, in the spoken order:
- A (L0): "√(1 + 7) = √8 = 2√2", red strike; small "1² + 7², not 1 + 7".
- C (L1): "x = 4 → 4√2" struck; then PD draws on the figure with "4√2 = PD".
- D (L2): AC draws dashed with "5√2 = AC".
- E (L3–L4): "6 · √2" struck beside "6 ÷ √2"; L4: "6√2 > 5√2 = diameter": a segment longer than AC pokes out of the circle.
**variant** Variant figure. Card: "Square ABCD is inscribed in a circle. P is on the short arc AB. PA = 7, PC = 17. PB = ?" L0: square + P. L1: 7, 17, then "?".
**try2** Countdown, figure and card visible.
**variant-sol** L0: the quarter turn around B again, A lands on C, P lands on Q. L1: "CQ = 7", "PQ = 17 − 7 = 10". L2: "10 = √2 · PB", "PB = 10/√2 = 5√2", pill, chime at the end of the line. L3: panel, second way: "7² + 17² = 338 = 2 · 13²", "side = 13", "x = 5 or x = 12". L4: "12√2 = √288 > √169 = 13" with a red cross, "5√2" with a check mark.
**recap** L0: main figure, APBC outlined, "7 · 5 = 1 · 5 + 3√2 · 5√2". L1: the two cards "3√2 ✓" and "4√2 ✗" beside the figure. L2: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Next corner?" ("corner?" in red). Figure big on the right: circle, square, P, thick amber PA with a big "1", thick blue PC with a big "7", thick purple PB with a big "?". Labels P and B only. No AC, no F or Q, no choices, no answer.
