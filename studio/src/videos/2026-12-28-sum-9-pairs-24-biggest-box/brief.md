# Build brief: 2026-12-28-sum-9-pairs-24-biggest-box

Question `amc_practice_amc10_mixed_template:c3-002` (level 4). Answer **C = 20** (index 2), at (2, 2, 5). Variant (sum 12, pairs 36) answer **32**, at (2, 2, 8).
Parent: `2026-11-30-sum-six-squares-fourteen`. Same box, shift, two-equal step, graph proof and scene order.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line
(sol2-graph L5, variant-answer L5). The bank has no figure.

Prompt (verbatim): "Real numbers \(x\), \(y\), and \(z\) satisfy \(x + y + z = 9\) and \(xy + yz + zx = 24\). What is the largest possible value of \(xyz\)?"
Choices: A \(16\), B \(18\), C \(20\), D \(24\), E \(27\). They are short: one row of five chips under the card.

## What differs from the parent
- The second fact is the PAIR total 24, not a sum of squares: scene `sol1-squares` is replaced by `sol1-pairs`. No `x^2 + y^2 + z^2` anywhere.
- Average 3 (not 2); xyz = 18 + abc; t = +1 or -1; no square roots anywhere; graph is c^3 - 3c on [-2, 2]; the answer is choice C (not D).
- Every trap card is new except the "lowest point" line. New variant. Sign-off "You have got this!".
- The first line of sol1-shift checks (1, 4, 4), product 16 (the parent used 1, 2, 3).

## Not on screen too early
- 20, (2, 2, 5) and abc = 2: not before sol1-equal L4 / L5. The tick on C only at sol2-graph L5.
- `18 + abc`: not before sol1-product L3. No shifted letters or graph before the first pause.
- 32, (2, 2, 8), (-2, -2, 4): not before variant-answer L3 / L5.
- (4, 4, 1) as the smallest: only in traps. In sol1-shift L0, 16 has a "biggest?" bubble, never a cross.

## Figures
- **Box** (intro to try1, thumb): edges x (length, green), y (depth, violet), z (height, orange), no numbers on edges. Drawn from a true but
  unremarkable solution, 4.43 x 1.07 x 3.50 (volume 16.62, verify.py). Scale 72 px/unit: front face 319 x 252, top left (360, 360), depth offset (+67, -39).
  Every real solution has all three numbers between 1 and 5, so the box story is exact. Tags under it: `x+y+z=9`, `xy+yz+zx=24`.
- **Number line** (sol1-shift, sol1-equal): 0 to 6, "average 3" at 3. Stacked a, b at 2, c at 5 in sol1-equal L5.
- **Graph** of f(c) = c^3 - 3c: X = 580 + 173c, Y = 500 - 135f, only on -2 <= c <= 2. Left end (234, 770), hump at c = -1 (407, 230),
  valley at c = 1 (753, 770), right end (926, 230). Tick labels on both axes (c: -2, -1, 1, 2; f: -2, 2), as the axes have different scales; no square grid.
  Keep the 2 on the f axis off until sol2-graph L1. Dashed verticals at c = -2 and c = 2.
- Colours: a green, b violet, c orange throughout.

## Scenes
- **intro**: box from frame 0. L0 ("Three edges total nine, and three face areas total twenty-four.") sweeps the three edges, then lights front, side and top faces in turn (front xz, side yz, top xy). L1 question card, choices, "volume = ?".
- **question**: L0 card and tags. L1 marks "largest possible value of xyz". L2 choices as read. L3 name line.
- **asked**: L0 highlights both tags. L1 `max xyz = ?`.
- **sol1-shift**: L0 check card `1 + 4 + 4 = 9`, `4 + 16 + 4 = 24`, `1 x 4 x 4 = 16`, bubble "biggest?". L1 number line, `9 / 3 = 3`.
  L2 `x = 3 + a`, `y = 3 + b`, `z = 3 + c`. L3 `9 + a + b + c = 9`, then `a + b + c = 0`.
- **sol1-pairs**: L0 `(3 + a)(3 + b) = 9 + 3a + 3b + ab`. L1 the other two products in the same columns:
  `(3 + b)(3 + c) = 9 + 3b + 3c + bc`, `(3 + c)(3 + a) = 9 + 3c + 3a + ca`; the 9 column totals 27. L2 middle terms total `6(a + b + c) = 0`.
  L3 `27 + (ab + bc + ca) = 24`, then boxed `ab + bc + ca = -3`, labelled "new pairs".
- **sol1-product**: L0 `(3 + a)(3 + b)(3 + c) = 27 + 9(a + b + c)`. L1 `+ 3(ab + bc + ca) + abc`. L2 strike the sum part to 0, `3 x (-3) = -9`.
  L3 `27 - 9 + abc`, big `xyz = 18 + abc`, pill "how big can abc get?".
- **sol1-equal**: L0 `a = b = t`, `c = -2t`. L1 `t^2 - 2t^2 - 2t^2 = -3t^2` (under it ab, bc, ca). L2 `-3t^2 = -3`, `t^2 = 1`, `t = 1 or -1`.
  L3 `t = -1`: `a = b = -1, c = 2`. L4 `abc = (-1)(-1)(2) = 2`. L5 `(2, 2, 5)` on the number line, `18 + 2 = 20`, with a "max?" tag, no tick, no chime.
- **sol2-fix**: L0 "fix c". L1 `a + b = -c`. L2 `ab + c(a + b) = ab - c^2 = -3`. L3 `ab = c^2 - 3`, `abc = c^3 - 3c`. L4 `(a - b)^2 >= 0`.
  L5 `(a + b)^2 - 4ab = c^2 - 4(c^2 - 3) = 12 - 3c^2 >= 0`, `c^2 <= 4`. L6 `-2 <= c <= 2`.
- **sol2-graph**: L0 curve draws, dashed line at Y = 230 touches hump and right end, both pulse. L1 label that line 2, `c^3 - 3c - 2`.
  L2 `= (c + 1)^2 (c - 2)`. L3 `>= 0` under the square, `<= 0` under the other factor. L4 `abc <= 2`, area above the line shaded "never".
  L5 `max xyz = 18 + 2 = 20`, tick on C. L6 pill "good guess -> proof".
- **traps**: graph faint at left. L0-L1 card A `t = 1: a = b = 1, c = -2 -> (4, 4, 1)`, `abc = -2`; L1 valley and left end glow, "smallest".
  L2 card B `27 - 9 = 18`, "+ abc" missing, in red. L3 card D `xy + yz + zx = 24`, not `xyz`. L4 card E `3 x 3 x 3 = 27`, `9 + 9 + 9 = 27`, not 24.
- **variant**: card `x + y + z = 12`, `xy + yz + zx = 36`, largest xyz? No choices, no main-question box figure.
- **variant-answer**: L0 `12 / 3 = 4`, `3 x 16 = 48`, `48 + (new pairs) = 36`. L1 `new pairs = -12`, `64 + 4(-12) + abc = 64 - 48 + abc`.
  L2 `xyz = 16 + abc`, `-3t^2 = -12`. L3 `t = -2, c = 4`, `abc = 16`. L4 `c^3 - 12c - 16 = (c + 2)^2 (c - 4)`, small `c <= 4` (from `48 - 3c^2 >= 0`).
  L5 `16 + 16 = 32`, `(2, 2, 8)`.
- **recap**: L0 `x = average + a`, shifts add to 0. L1 `(2, 2, 5)` "largest 20" beside `(4, 4, 1)` "smallest 16".
  L2 `(c + 1)^2 (c - 2) <= 0`, then `<SignOff text="You have got this!" />`.

## Traps in one line each
A 16: positive t, the smallest product · B 18: stops before adding abc · D 24: the pair total · E 27: 3, 3, 3, whose pairs add to 27.

## Thumb
Chip "AMC 10 Practice", hook **"Max Volume?"** ("Volume?" red). Figure: the box, big, edges x, y, z, tags "sum 9" and "pairs 24". No edge numbers, no graph, no answer.
- Built: sol1-product shows its two halves on two rows (y 110 / 235); sol1-pairs columns are letter-aligned (9 | 3a | 3b | 3c | pair); variant shows no box.
- Review: try1 shows the small box too; the graph's vertical axis is labelled abc; the t = -2 row of the variant shows a, b and c.
