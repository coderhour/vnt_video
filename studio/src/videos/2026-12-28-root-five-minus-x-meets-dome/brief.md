# Build brief: 2026-12-28-root-five-minus-x-meets-dome

Question `amc_practice_amc10_algebra_template:c1-801` (AMC 10, level 4). Answer **2** (choice C, index 2): x = (−1 + √21)/2 ≈ 1.791 and
x = (1 − √17)/2 ≈ −1.562. Variant √(1 − x) = 1 − x² answer **3** (x = 0, 1, (√5 − 1)/2).
Parent: `2026-12-21-root-equals-square-minus-two` (√(x + 2) = x² − 2, sum of the solutions).
`narration.json` (58 lines, `caption_digits` + `captions` map: keep both) and `verify.py` are the contract. Lines are 0-indexed (L0 = first
line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the
question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many real numbers \(x\) satisfy \(\sqrt{5-x}=5-x^2\)?"
Choices: A \(0\), B \(1\), C \(2\), D \(3\), E \(4\).

## What differs from the parent
- It asks HOW MANY, not the sum. Choices are counts, so no root-five choices and no "sum" row anywhere.
- The quartic x⁴ − 10x² + x + 20 has NO whole-number roots, so the parent's Solution 1 (easy roots, factor, check four cards) is gone.
  Solution 1 here is new: two curves and a table of whole numbers.
- Mirror trick: the second factor is y + x − 1 (parent: x + y + 1), case 2 is y = 1 − x, and the check is x ≤ 1 (parent: x ≤ −1).
- The parabola opens DOWN (dome) and its mirror opens LEFT. Do not copy the parent's curves, dots or labels.
- Variant, all trap stories and the sign-off are new.

## Colours
Dome y = 5 − x² / right side = primary green `#0cc281`. Root curve, mirror curve and left side = purple `#7b61ff`.
Kept = success `#21c45d` ✓, rejected = red `#ef4343` ✗.

## Not on screen too early
- No curves before sol1-curves. No crossing dot before sol1-table L3 (right one) and L6 (left one). Both curves are drawn in full in
  sol1-curves, so give no dot, ring or count there.
- No "2 solutions", no tick on C before sol1-count L4. The counter reads "at least 1", "at least 2" in sol1-table, not "2 solutions".
- No exact root or its decimal before sol2-cases. The mirror's lower half and the four crossings only in sol2-graph.
- Variant: no 0, 1 or 3 before their lines; "1 + 2 = 3" only on variant-answer L4.

## Figure (maths plane, y up; same drawing helper in sol1 and sol2-graph)
- Sol 1 window: x from −3.4 to 5.4, y from −4.5 to 5.6, unit ticks. Dome: vertex (0, 5), crosses y = 0 at x = ±√5 ≈ ±2.236, passes (±1, 4), (±2, 1), (±3, −4).
  Root curve y = √(5 − x): starts at (5, 0), passes (4, 1), (1, 2), (0, 2.236), (−1, 2.449), (−2, 2.646), (−3, 2.828).
- Crossings: (1.791, 1.791) and (−1.562, 2.562). Compute them from the formulas; do not place them by hand.
- sol2-graph window: x and y from −4 to 5.6, EQUAL scales on both axes (the mirror needs it). Mirror curve x = 5 − y²: vertex (5, 0), opens left.
  Four crossings: (1.791, 1.791) and (−2.791, −2.791) on the line y = x; (−1.562, 2.562) and (2.562, −1.562) on the line y = 1 − x.

## Scenes
- **intro**: √(5 − x) = 5 − x² big from frame 0. L0 arrow "square both sides" drops four blank "?" chips. L1 pill "How many really work?", chips wiggle.
- **question**: card with prompt and choices. L0 name line. L1 "how many real numbers" marked. L2 the equation marked. L3 choices light as read.
- **asked**: L0 chips "which x?" (faded) and "how many x?" (lit). L1 note "√ ≥ 0" beside √(5 − x).
- **try1**: pause card.
- **sol1-curves**: L0 split the equation into a purple tile √(5 − x) and a green tile 5 − x², empty axes. L1 rule pill "curves meet = both sides equal"
  (no dots). L2 draw the dome, mark (0, 5). L3 draw the root curve left to right, it ends at (5, 0).
- **sol1-table**: plane on the left, table on the right with columns x | 5 − x² | √(5 − x) | higher. A vertical probe line sits at the tested x.
  L0 0 | 5 | √5 ≈ 2.2. L1 1 | 4 | √4 = 2 | dome. L2 2 | 1 | √3 ≈ 1.7 | root curve. L3 shade the strip 1 < x < 2 and pop the right dot.
  L4 −1 | 4 | √6 ≈ 2.4 | dome. L5 −2 | 1 | √7 ≈ 2.6 | root curve. L6 shade −2 < x < −1 and pop the left dot. Decimals are small grey notes, never spoken.
  Row 0 gets "dome" in the last column on L0.
- **sol1-count**: same plane, one shaded strip per line. L0 x ≤ 0: up arrow on the dome, down arrow on the root curve, "1 crossing".
  L1 0 to 1: band "dome ≥ 4" and band "root ≤ √5", a clear gap, "0 crossings". L2 1 to 3: steep and gentle arrows, "1 crossing".
  L3 x > 3: dome under the axis, "dome < 0, √ ≥ 0", "0 crossings". L4 1 + 0 + 1 + 0 = 2, C lights, chime at the end.
- **sol2-mirror** (rows only): L0 y = √(5 − x), y ≥ 0 (the y ≥ 0 pill stays through sol2-cases). L1 y² = 5 − x → x = 5 − y².
  L2 y = 5 − x² (green) next to x = 5 − y² (purple) with a swap arrow. L3 y − x = (5 − x²) − (5 − y²) = y² − x², both 5s struck.
  L4 y − x = (y − x)(y + x). L5 (y − x)(y + x − 1) = 0. L6 underline the two factors: case 1, case 2.
- **sol2-cases**: two columns. Case 1: L0 y = x → x = 5 − x² → x² + x − 5 = 0. L1 x = (−1 ± √21)/2. L2 (−1 − √21)/2 struck ("y = x < 0"), (−1 + √21)/2 ✓.
  Case 2: L3 y = 1 − x → 1 − x = 5 − x² → x² − x − 4 = 0. L4 x = (1 ± √17)/2. L5 "1 − x ≥ 0 → x ≤ 1", (1 + √17)/2 struck, (1 − √17)/2 ✓.
  L6 the two survivors with ≈ 1.79 and ≈ −1.56 as grey notes, C lights, chime at the end.
- **sol2-graph**: L0 dome, dashed line y = x, then the dome mirrors across it into x = 5 − y². L1 four neutral dots pop, counter 4.
  L2 lower half (y < 0) goes dashed, "not √"; upper half thickens, "y = √(5 − x)"; the two lower dots turn red ✗, the two upper dots green ✓.
  L3 hold, pill "the root side undoes the other side".
- **traps**: one red card per choice. L0 E: 2 + 2 = 4, no check. L1 B: case 1 only, 1. L2 D: checked 1 + unchecked 2 = 3. L3 A: whole numbers tried, "no match".
  L4 small dome and root curve with both dots between the ticks.
- **variant**: √(1 − x) = 1 − x², "how many real x?". **try2**: pause card.
- **variant-answer**: L0 (y − x)(y + x − 1) = 0, with y = √(1 − x) ≥ 0. L1 x² + x − 1 = 0, x = (−1 ± √5)/2, minus root struck, plus root ✓.
  L2 1 − x = 1 − x² → x = x² → x = 0 or 1. L3 x = 0: √1 = 1 = 1 − 0 ✓; x = 1: √0 = 0 = 1 − 1 ✓. L4 1 + 2 = 3, chime at the end.
- **recap**: L0 chips "name it y" → "subtract" → "factor" → "check each case". L1 pill "√ is never negative" stamps ✗ on a fake root.
  L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 0: only whole numbers tried · B 1: only the case y = x · D 3: negative check done in one case only · E 4: all four numbers from squaring, no check.
Only B and E are in the bank's `choice_notes`; A and D are "what you'd get if…" stories.

## Thumb
Chip "AMC 10 Practice", hook **"Where Do They Meet?"** ("Meet?" red). Figure: the equation big on top; below it two SEPARATE small panels, the dome in green and
the root curve in purple, with a "?" between them. Never both curves on one plane (the crossings give the answer). No choices, no count.
Title: "A Square Root Equation: How Many x Work? | AMC 10 Algebra" (57 characters; no key word shared with the hook).

## As built
Composition.tsx follows the scenes above. Differences: the "y ≥ 0" pill is pinned top centre (x 780, y 24) (asked's "√ ≥ 0" stays mid-screen), not top right; sol1-count has an extra
right-hand panel per strip; sol2-cases shows the roots in boxes with ✓/✗ and an approx value under each survivor; the variant keeps its two columns (case 1 / case 2).
Thumb: hook "Where Do They Meet?", two separate panels (dome green, root curve purple) with a "?" between, no dots.
Review: the question card (`QCard`) already fades in at the end of the intro; sol1-count keeps a running "so far: 1 + 0 + …" row.
