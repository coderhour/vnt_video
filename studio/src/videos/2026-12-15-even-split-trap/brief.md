# Builder brief: 2026-12-15-even-split-trap

Question `amc_practice_amc10_algebra_template:c6-053` (AMC 10, level 5): real x + y = 6, smallest (x²+4)(y²+4)?
Choices A 100, B 144, C 160, D 169, E 196. Answer **144 (B)**, at x = 3 ± √5 (xy = 4). `verify.py` asserts every number.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: trap-first (the even split x = y = 3 gives 169). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
Thumb hook (chosen with the title): **"Think It's 169?"**. 60 narration lines.

## Global rules
- Never highlight choice B / show "= 144" as THE answer before `sol1-check` line 6 ("The smallest value is…"). The
  algebra rows "(p − 4)² + 144" and "≥ 144" in `sol1-square` are fine (they are the derivation); no green answer badge before then.
- Never show x = 3 ± √5 before `sol1-check` line 5.
- Do not show the graph (below) before the `traps` scene; never animate a readout sliding along the curve (it would pass 144/160/169).
- Variant answer 25 must not appear before `variant-answer` line 6.
- Use p (not S) for xy; KaTeX `\dfrac` not needed (no fractions). Keep KaTeX ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860.
- Colours: trap red `#ef4343`, correct `#21c45d`, the "p" substitution in secondary purple `#7b61ff` everywhere it appears.

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: question card top: "x + y = 6" and "(x² + 4)(y² + 4)" big, "smallest = ?".
L0: a red trap card "x = 3, y = 3 → 13 × 13 = 169" with a red ✗ stamped at end of line ("It's wrong"). L1: a 6-unit bar split 3 | 3 (even
split) with a small "trap" tag.

**question**: full question card by ~8 s: prompt + choice row A 100 · B 144 · C 160 · D 169 · E 196 (neutral colours).
L0 "Hi, I'm Vantee." (shared name line). L3/L4 highlight each choice as it is read.

**asked**: Mark-sweep "real numbers" (L0, small chips "−2", "0.5", "√2" appear as examples of allowed values), Mark "x + y = 6" and
"smallest" (L1).

**try1** (pause, hold 5, `<Countdown seconds={5}>`): question + choices still visible.

**sol1-expand** (chapter "Solution 1: rewrite with xy"): right panel equation rows.
L1 row: (x²+4)(y²+4) = x²y² + 4x² + 4y² + 16 (four terms pop in order as spoken). L2: the middle two terms bracket together →
x²y² + 4(x² + y²) + 16.

**sol1-p**: L0 big purple "p = xy" chip. L1: x²y² morphs into p² (purple). L2: row (x + y)² = 6² = 36. L3: row 36 = x² + y² + 2p.
L4: row x² + y² = 36 − 2p (2p travels across, sign flips). Keep the target row "p² + 4(x²+y²) + 16" pinned at top.

**sol1-square**: L0: x² + y² slot in the pinned row is replaced by (36 − 2p): p² + 4(36 − 2p) + 16. L1: = p² − 8p + 160 (show the
in-between "p² + 144 − 8p + 16" as a faint step row first so no step is skipped). L2: side row p² − 8p = (p − 4)² − 16.
L3: = (p − 4)² − 16 + 160 → (p − 4)² + 144 (two rows). L4: under "(p − 4)²" a label "≥ 0"; row "product ≥ 144" (neutral, not green).

**sol1-check**: L0: big "p = 4 possible?" with a question mark. L1: number line 0..6 with a midpoint at 3; x at 3 + d, y at 3 − d,
equal arrows of length d each side (mirror). Use d = √5 ≈ 2.24 for the final pose, but during L1–L2 show a generic d (e.g. 1.5)
and animate d stepping. L2: row xy = (3 + d)(3 − d) = 9 − d² ≤ 9. L3: row 9 − d² = 4 ⇒ d² = 5. L4: points land at
x = 3 + √5 ≈ 5.24 and y = 3 − √5 ≈ 0.76 on the number line (labels). L5: green answer: choice B 144 highlighted + `Answer` with chime at
end of line.

**sol2** (chapter "Solution 2: two squares"). L0: 4 → 2² in both factors. L1: x² + 2² and y² + 2² (optionally two little square
tiles per factor, side x & side 2). L2–L3: identity row (x² + 2²)(y² + 2²) = (xy − 4)² + (2x + 2y)². L4: first square expands
x²y² − 8xy + 16. L5: second 4x² + 8xy + 4y². L6: −8xy and +8xy struck with ONE `\cancel` each (both terms), remaining
x²y² + 4x² + 4y² + 16 shown next to the earlier expanded product with a green ✓ "same". L7: 2x + 2y = 2(x + y) = 2 × 6 = 12, 12² = 144.
L8: product = (xy − 4)² + 144. L9: "(xy − 4)² = 0 when xy = 4 ✓ (x = 3 ± √5)". L10: tip card "sum of squares × sum of squares → two squares".

**traps** (chapter "Common traps"): the graph. Plot y = (x² + 4)((6 − x)² + 4) on maths axes (y up): x from −0.5 to 6.5,
y from 130 to 205 (put a "≈" axis break at the bottom; y axis does NOT start at 0, say so with the break mark). Sample values
(exact, from verify.py): x = −0.5 → 196.6; x = 0 → 160; x = 0.76 → 144 (min); x = 3 → 169 (local max bump); x = 5.24 → 144;
x = 6 → 160; x = 6.5 → 196.6. Curve is a W: symmetric about x = 3. Compute the curve from the formula, don't hand-draw.
L0: curve draws left to right. L1: red trap card D "x = y = 3: 13 × 13 = 169", red dot at (3, 169). L2: label "p = 9 (largest)".
L3: red dot pulses on the bump; two green dots appear at the two minima (x ≈ 0.76, 5.24) at height 144, labelled 144.
L4: trap card C "x = 0, y = 6: 4 × 40 = 160", red dot at (0, 160) (and mirror (6, 160) faint). L5: label "p = 0".
L6: trap card E "196: x ≈ 6.49, y ≈ −0.49" dot at the right edge (6.49, 196), "happens, but not smallest". L7: trap card A "100":
a dashed red line at height 100 would be off the axis: instead show the card "(xy − 4)² + 144 ≥ 144 > 100" with ✗.
Each trap card shows its sum (13 × 13 = 169, 4 × 40 = 160).

**variant** (chapter "Your turn: a variant"): card "x + y = 2. Smallest (x² + 4)(y² + 4)?" **try2** pause (hold 5, `<Countdown seconds={5}>`),
card stays.

**variant-answer**: rows: L0 x² + y² = 4 − 2p; L1 p² + 4(4 − 2p) + 16 = p² − 8p + 32 = (p − 4)² + 16. L2: number line around 1:
x = 1 + d, y = 1 − d, row p = 1 − d². L3: "p ≤ 1", and a p-number-line with a red ✗ on 4 and an arrow showing the allowed region
p ≤ 1 (shaded). L4: dot at p = 1 (closest to 4), x = y = 1. L5: (1 − 4)² = 9, 9 + 16 = 25 (green answer 25, chime at end).
L6: 5 × 5 = 25, "even split wins this time".

**recap** (chapter "Recap"): two rule cards: "x + y fixed → rewrite with p = xy" (L0), "best p → check it can happen (p ≤ (sum/2)²)"
(L1). L2: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **169**?" (169 in red). Figure: big KaTeX "x + y = 6" and "(x² + 4)(y² + 4)"
with "min = ?" on the left; on the right the W curve (same formula, no y numbers, no 144), a red dot on the middle bump with tag
"3 + 3". No answer, no choices, no captions.

## Title (5 pairs considered)
1. "Split 6 Into x + y: Why 3 and 3 Loses | AMC 10 Algebra" / "Think It's 169?"  ← chosen
2. "Smallest (x²+4)(y²+4)? Not 169! | AMC 10 Algebra" / "Split 6 Evenly?"
3. "Think It's 169? The Even-Split Trap | AMC 10 Algebra" / "3 + 3 = Best?"
4. "x + y = 6: Find the Smallest Product | AMC 10 Algebra" / "Even Split Wins?"
5. "3 and 3 Is a Bump, Not the Bottom | AMC 10 Min Problem" / "Think It's 169?"
#1 beats #3: problem numbers (6, 3 and 3) lead and read alone at 40 chars, and the 169 trap lives only on the thumb, so the pair
promises the same thing in different words. Queries: "AMC 10 minimum value problem", "x+y=6 smallest (x^2+4)(y^2+4)",
"AMC 10 algebra min product" → hit by title + description lines 1–3.
