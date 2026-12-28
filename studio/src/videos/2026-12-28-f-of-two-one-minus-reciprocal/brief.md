# Build brief: 2026-12-28-f-of-two-one-minus-reciprocal

Question `amc_practice_amc10_mixed_template:c4-017` (AMC 10, level 4). Answer **B = 3/4** (index 1). Variant answer **11**.
Prompt (verbatim): "A function \(f\) is defined for all real numbers except \(0\) and \(1\), and \(f(x)+f\!\left(1-\frac1x\right)=1+x\) for every such \(x\). What is \(f(2)\)?"
Choices: A \(0\), B \(\frac34\), C \(\frac32\), D \(\frac94\), E \(3\). The bank has no figure.
Parent: `2026-12-22-function-loop-of-three` (f(x) + f(1/(1 − x)) = x, sum of x with f(x) = 2). Reuse its loop triangle, rule card and equation rows.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
App only (`"mp4": "pending"`): no video.mp4 render.

## What differs from the parent
- Second input is `1 − 1/x`, right side is `1 + x`. The loop runs the OTHER way: **2 → 1/2 → −1 → 2** (parent: 2 → −1 → 1/2).
- Right sides 3, 3/2, 0 (parent 2, −1, 1/2); total 9/4; f(2) = 3/4, f(1/2) = 9/4, f(−1) = −3/4 (parent 7/4, −5/4, 1/4).
- No general formula, no cubic, no roots, no A/B/C stop names (letters A–E are only answer choices here). Solutions 2 and 3, traps and variant are new.

## Not on screen too early
- Loop arrows, the stops 1/2 and −1 as nodes, and the word "loop": not before sol1-loop (the intro may show f(1/2) only). The chapter pill is the exception.
- 9/4 as the total: not before sol1-system L6. f(2) = 3/4 or a tick on B: not before sol1-system L8. f(1/2), f(−1) values: not before sol1-check.
- Variant: 11 not before variant-answer L3; never show f(2/3) = 25 or f(−1/2) = −17 (not narrated).

## Colours and figure
- Input colours all the way through: 2 green `#0cc281`, 1/2 purple `#7b61ff`, −1 amber `#f59e0b`; each f value takes its input's colour.
- Loop triangle: nodes r ~ 70 at "2" (960, 260), "1/2" (1260, 700), "−1" (660, 700). Arrows clockwise 2 → 1/2 → −1 → 2, each trimmed to the
  circle edges. It is a diagram of order, not a number line: no axis. Place edge workings outside the triangle, clear of the nodes.
- Shrunk loop for sol1-system on: scale 0.5 inside x 80–620, y 260–700; equation rows in the panel x 700–1840.
- Rule card `f(x) + f\left(1-\dfrac{1}{x}\right) = 1 + x` pinned top-left from asked through sol3. Use `\dfrac` everywhere.

## Scenes
- **intro**: rule card centred from frame 0. L0 card `f(2) + f(1/2) = 3`, with `f(2)` and `f(1/2)` as two "?" boxes (no arrow from one to the other).
  L1 tags "1 equation", "2 unknowns".
- **question**: full card up by ~8 s. L0 name line. L1 the rule. L2 "x ≠ 0, 1". L3 "f(2) = ?". L4–L5 choices as read.
- **asked**: L0 box the second input `1 − 1/x`. L1 "f(x) = ???" greyed, `f(2)` highlighted as the goal. L2 chips `x ≠ 0` with "1/0 ✗" and `x ≠ 1` with "1 − 1/1 = 0 ✗".
- **try1**: pause, question card with choices.
- **sol1-loop**: L0 node 2, arrow to 1/2, working `1 − 1/2 = 1/2`. L1 arrow to −1, workings `1 ÷ 1/2 = 2`, then `1 − 2 = −1`.
  L2 arrow back to 2, workings `1/(−1) = −1`, then `1 − (−1) = 2`; node 2 pulses. L3 whole loop glows, label "loop of 3".
- **sol1-system**: loop shrinks left; each row lights its loop edge. L0 "right side = 1 + input". L1 `f(2) + f(1/2) = 1 + 2 = 3`.
  L2 `f(1/2) + f(−1) = 1 + 1/2 = 3/2`. L3 `f(−1) + f(2) = 1 + (−1) = 0`. L4 a "+" bracket on the three rows.
  L5 `2 · [f(2) + f(1/2) + f(−1)] = 3 + 3/2 + 0 = 9/2` (colours show each value twice). L6 `f(2) + f(1/2) + f(−1) = 9/4`.
  L7 highlight the middle row; bracket the same pair inside the total. L8 `f(2) = 9/4 − 3/2 = 9/4 − 6/4 = 3/4`, badge "B 3/4", chime.
- **sol1-check**: three slots. L0 `f(1/2) = 3 − 3/4 = 9/4` (row 1). L1 `f(−1) = 0 − 3/4 = −3/4` (row 3). L2 `9/4 + (−3/4) = 6/4 = 3/2`, tick on row 2.
  f(1/2) = 9/4 equals the total 9/4 because f(2) + f(−1) = 0: keep the total off this scene so the two are not confused.
- **sol2**: a token "t" travels round the loop. L0 the three equations, loop with empty value slots. L1 slot 2: `t`; slot 1/2: `3 − t`.
  L2 slot −1: `3/2 − (3 − t) = 3/2 − 3 + t = t − 3/2`. L3 `(t − 3/2) + t = 0`. L4 `2t = 3/2`, `t = 3/4`, tick.
- **sol3**: L0 the three rows with signs `+`, `−`, `+` in front. L1 strike BOTH copies of f(1/2) and BOTH of f(−1); left `2 · f(2)`.
  L2 right column `3 − 3/2 + 0 = 3/2`. L3 `f(2) = 3/4`. L4 chip "loop of 3, all plus signs, one value".
- **traps**: four red cards, a small green `f(2) = 3/4` at the side. L0 the four empty cards with their numbers. L1 E `f(2) + f(1/2) = 3`.
  L2 D `f(2) + f(1/2) + f(−1) = 9/4`. L3 C `f(1/2) + f(−1) = 3/2`, then `9/4 − 3/2`. L4 A `f(−1) + f(2) = 0`.
- **variant**: new card. L0 `f(x) + f(1 − 1/x) = 12x` (12x highlighted as the change). L1 `x ≠ 0, 1`, `f(3) = ?`. No choices.
- **try2**: pause, variant card.
- **variant-answer**: L0 loop 3 → 2/3 → −1/2 → 3 with workings `1 − 1/3 = 2/3`, `1 − 3/2 = −1/2`, `1 + 2 = 3`.
  L1 rows `f(3) + f(2/3) = 36`, `f(2/3) + f(−1/2) = 8`, `f(−1/2) + f(3) = −6`. L2 `36 + 8 − 6 = 38`, `38 ÷ 2 = 19`.
  L3 middle row highlighted, `f(3) = 19 − 8 = 11`, badge, chime.
- **recap**: L0 loop icon with unlabelled nodes. L1 "a rule at every stop → combine". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 0: third right side, f(−1) + f(2) · C 3/2: the other two values added (also 2·f(2) in solution 3, before halving) · D 9/4: all three added · E 3: first right side, f(2) + f(1/2).

## Thumb
Title: "Can You Pin Down f(2)? | AMC 10 Functional Equation". Chip "AMC 10 Practice", hook **"One Rule, Two Unknowns"** ("Unknowns" red).
Figure: the rule card big, two "?" boxes under it. No loop, no 1/2 or −1, no choices, no answer.
It beat "Find f(2) From One Rule" + "No Formula Given": a challenge aimed at the exact value asked, with the search words at the end.

## As built
Scenes follow the plan above. `Eq` rows are placed by their vertical centre. Differences: sol1-check is three rows with the source equation of each beside it; `asked` also shows the choices; the green f(2) = 3/4 chip in traps sits top centre; sol2 shows a travelling token "t" and value slots beside the loop nodes; sol3 uses signed rows with strikes and the result in a right column;
the intro already shows the question card, the two unknown boxes and the choices (so they are visible by frame ~240); the thumbnail is the rule card plus two "?" boxes.
Panels sit at x >= 900 (rule card pinned top-left, y 112-280). Node labels are `1/2`, `2/3`, `-1/2` as plain text (a `\dfrac` does not fit a node).
