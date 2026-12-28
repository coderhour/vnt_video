# Build brief: 2026-12-28-hidden-triangle-5-7-8

Question `amc_practice_amc10_mock_test_template:c3-002` (AMC 10, level 5). Answer **B = 49** (index 1). Variant (4, 49, 49) answer **43**.
Parent: `2026-12-15-hidden-120-triangle` (right sides 27, 16, 43, asks for xy + yz + zx = 24). App-first: `"mp4": "pending"`.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
`\dfrac` for fractions, badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line.
The bank has no figure.

Prompt (verbatim): "Positive real numbers \(x\), \(y\), and \(z\) satisfy \[x^2 + xy + y^2 = 25, \qquad y^2 + yz + z^2 = 49, \qquad z^2 + zx + x^2 = 64.\] What is \(x^2 + y^2 + z^2\)?"
Choices: A \(40\), B \(49\), C \(69\), D \(89\), E \(98\).

## What differs from the parent
- Asks for the sum of **squares**. K = xy + yz + zx = 40 is a step (and choice A), so K never gets the final-answer style, chime or confetti.
- Triangle is 5, 7, 8: **no right angle anywhere in ABC**. Delete the parent's right-angle mark at B, "27 + 16 = 43", 3√3 and 6√3.
- New scenes: `sol1-heron` (replaces `sol1-right`), `sol1-finish` (add the equations). `sol2-add` is gone: 2(x² + y² + z²) + K = 138 comes from `sol1-finish`.
- `sol2-subtract` uses eq 2 - eq 1 = (z - x)T (the parent used x - z). All four trap cards and the variant are new.
- Same as parent, reusable: `intro`, `try1`, `sol1-pattern`, layout of `sol1-build` and `sol1-slices`.

## Not on screen too early
- 5, 7, 8 as side lengths: not before sol1-build L3 (L1, L2 show the squares 25, 49, 64). 10√3 not before sol1-heron L1.
- K = 40: not before sol1-solve L1. 138 not before sol1-finish L1, 98 not before L2.
- 49 as the answer, or a tick on B: not before the END of sol1-finish L3. 49 is also equation 2's right side and BC²: never colour or pulse
  it there as if it were the answer, and don't link the two (that match is a coincidence of these numbers; the variant breaks it).
- Variant: K = 16 not before variant-solve L2; 43 not before L3.
- x, y, z as numbers: never (they are 40, 25 and 64 over √129).

## Figures (maths coordinates, y up; checked in verify.py)
**Main (to scale):** A = (0, 0), C = (8, 0), B = (2.5, 4.330), P = (2.791, 2.148). AB = 5, BC = 7, CA = 8 (bottom side).
PA = x = 3.522, PB = y = 2.201, PC = z = 5.635; all three angles at P are 120°. P is inside ABC.
The angle at A happens to be exactly 60°: don't mark it, nothing in the script uses it.
**Height for slice PAB (sol1-slices L1):** extend AP past P (dashed) to the foot H = (3.663, 2.820); BH is perpendicular to AH, PH = y/2, BH = y√3/2, angle BPH = 60°.
H lies inside slice PBC, that is expected; dim the other slices on this line.
**Derivation (sol1-pattern), as in the parent:** O = (0, 0), a from O to A' = (-3, 0), b from O to Q = (1, √3), F = (1, 0) on the dashed extension, right angle at F. Letters only, no lengths.
**Variant (variant-solve):** A = (0, 0), B = (2, 0), C = (1, 6.928): AB = 2, BC = CA = 7. Tall and thin: about 600 px high.

## Scenes
- **intro**: L0 the three equations right, campfire with three trails left from frame 0; trails glow in turn. L1 dashed arrow from campfire to equations. No triangle.
- **question**: L1 "x, y, z > 0". L2-L4 tint the equation being read. L5 `x² + y² + z² = ?`, then the five choices as read.
- **asked**: L0 target `x² + y² + z²` in a green box; "x, y, z one by one" softly struck. L1 a "messy" scribble tag, no numbers.
- **try1**: countdown, question visible.
- **sol1-pattern**: L0 `x² + xy + y²` with `+ xy` purple, beside it `a² + b² = c²`. L1 right angle opens to 120°, claim `c² = a² + ab + b²` with "?". L2 derivation figure, then the dashed extension.
  L3 60° arc, QF with right-angle mark, tag "30-60-90". L4 `b/2`, `b√3/2`. L5 `c² = (a + b/2)² + (b√3/2)²`. L6 `= a² + ab + b²/4 + 3b²/4 = a² + ab + b²`, "?" becomes a tick.
- **sol1-build**: L0 P and trails x, y, z to A, B, C, three 120° arcs. L1 draw AB, `AB² = 25`, tint eq 1. L2 BC `BC² = 49` with eq 2, CA `CA² = 64` with eq 3. L3 labels turn into 5, 7, 8; tag "Heron's formula".
- **sol1-heron** (trails dimmed): keep `Area = √( s(s-5)(s-7)(s-8) )`, "s = half the perimeter" on screen. L0 `s = (5 + 7 + 8)/2 = 10`, then `10-5 = 5`, `10-7 = 3`, `10-8 = 2`.
  L1 `10 · 5 · 3 · 2 = 300`, `Area = √300 = √100 · √3 = 10√3`.
- **sol1-slices**: L0 three slices tinted. L1 slice PAB, height BH as above. L2 `½ · x · (y√3/2) = (√3/4)xy`. L3 the other two slices, `(√3/4)(xy + yz + zx)`, pill `K = xy + yz + zx`.
- **sol1-solve**: L0 `(√3/4)K = 10√3`. L1 `K = 10√3 · 4/√3 = 40` (√3 struck twice), then the target `x² + y² + z² = ?` pulses at "not done yet".
- **sol1-finish**: L0 the three equations stacked with a sum bar; each x², y², z² lights up twice, then xy, yz, zx collect into K. L1 `2(x² + y² + z²) + K = 138`, small note `25 + 49 + 64 = 138`.
  L2 `2(x² + y² + z²) = 138 - 40 = 98`. L3 `x² + y² + z² = 98 ÷ 2 = 49`, B green, chime at line end, light confetti.
- **sol2-subtract**: L0 `K = xy + yz + zx = ?`; keep `2(x² + y² + z²) + K = 138` as a kept fact. L1 eq 3 - eq 2, both z² struck. L2 `x² - y² + z(x - y) = 15`, `(x - y)(x + y + z) = 15`.
  L3 pill `T = x + y + z`; rows `(x - y)T = 15` (eq 3 - eq 2), `(z - x)T = 24` (eq 2 - eq 1), `(z - y)T = 39` (eq 3 - eq 1).
- **sol2-square**: L0 `[(x - y)² + (z - x)² + (z - y)²] · T² = 15² + 24² + 39² = 2322`. L1 bracket `= 2(x² + y² + z²) - 2K = (138 - K) - 2K = 138 - 3K`.
  L2 `T² = (x² + y² + z²) + 2K = (138 - K)/2 + 2K = (138 + 3K)/2`.
- **sol2-finish**: L0 `(138 - 3K) · (138 + 3K)/2 = 2322`, a "× 2" tag, `(138 - 3K)(138 + 3K) = 4644`. L1 `138² = 19044`, `9K² = 19044 - 4644 = 14400`.
  L2 `K² = 1600`, `K > 0`, `K = 40`, then `(138 - 40)/2 = 49`. L3 two cards: "Picture: spot a² + ab + b²" (star) and "Algebra: no picture needed".
- **traps**: L1-L4 one card each, sums below.
- **variant** / **try2**: `x² + xy + y² = 4`, `y² + yz + z² = 49`, `z² + zx + x² = 49`, find `x² + y² + z²`.
- **variant-solve**: L0 variant triangle, `s = (2 + 7 + 7)/2 = 8`. L1 `8 · 6 · 1 · 1 = 48`, `√48 = 4√3`. L2 `(√3/4)K = 4√3`, `K = 16`. L3 `4 + 49 + 49 = 102`, `102 - 16 = 86`, `86 ÷ 2 = 43`, chime at line end.
- **recap**: L0 card "a² + ab + b² means a 120° triangle. Join three, then find the big triangle's area two ways." with a mini main figure. L1 `<SignOff start={at('recap', 1, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 40: stops at K = xy + yz + zx · C 69: `138 ÷ 2`, K never taken away · D 89: `40 + 49`, both sums added · E 98: `138 - 40`, not halved.

## Thumb
Chip "AMC 10 Practice", hook **"Too Messy to Solve?"** ("Solve?" red). Figure: the three equations, big, with 25, 49, 64 bold. No campfire, trails, triangle, K or choices.

## As built (differences from the plan above)
- `sol1-slices`: the slice PAB is drawn as a separate schematic inset (x, y, extension, height BH, 60° arc, right angle) at the right, the main figure only tints/dims slices (no H on the main figure).
- `sol1-heron`: the area formula + "s = half the perimeter" sit at the top, the working at the right (`s-5=5, s-7=3, s-8=2` on one row).
- `sol1-build` rows show `AB² = 25 ⇒ AB = 5` etc. and a "Heron's formula" pill; `sol1-solve` shows K = 40 in violet (no chips, chime or confetti); chime + confetti + green B only at the end of `sol1-finish` L3.
- `recap` L0 reworded to "...Join three, then find the big area twice." (caption fit); `variant-solve` L1 starts "Multiply eight times six..." (the voice dropped "Heron:"); pills in recap: "Heron's formula" / "the three slices".
- Thumb: chip, "Too Messy to Solve?" ("Solve?" red), the three equations with 25, 49, 64 bold.

## Changed in review
`asked` also shows the equations and choices, the pause card also shows the campfire; K is pink (#d946a8) everywhere; rows in sol1-pattern, sol1-heron, sol1-finish and variant-solve were respaced (positions: Composition.tsx).
