# Build brief: 2026-12-24-close-pair-under-line

Question `amc_practice_amc8_mixed_template:c1-584` (level 5). Answer **B = 7/32** (index 1). Variant answer **8/25**.
Parent (TWIN): `2026-11-18-random-pair-close` (0 to 2, difference rule only, answer 3/4). Copy its Composition.tsx + parts.tsx; its colours stay
(band green, cut-off corners red, sum line violet). The new parts are the sum line and the fold.
`narration.json` (50 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920×1080, y down, stage above
y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, ticks on both pauses.

Prompt (verbatim): "Two numbers \(x\) and \(y\) are each chosen at random between \(0\) and \(4\). What is the probability that \(x\) and \(y\) differ by less than \(1\) and also \(x + y < 4\)?"
Choices: A 3/16, B 7/32, C 1/4, D 7/16, E 1/2 (`\dfrac`).

## Not on screen too early
- 7/32 (outside the choices) or ✓ on B: not before sol1-line L4 (L3 shows 3 1/2 out of 16). 7/16: only in traps L1. 8/25: not before variant-answer L4.
- **Before the pause no square, no plane**: only the parent's number line, 0 to 4. Off-scale: dots x and y 0.7 of a unit apart (7/40 of the line; asserted
  not nearest the answer). Variant line 0 to 5: dots 1.2 units apart. No square there either.

## Geometry (after the pause, to scale)
- `P4 = { L: 4, U: 140, OX: 300, OY: 780 }`, ticks 0–4. `Fig` hard-codes the edges at distance 1: give it a parameter k (variant k = 2), and the line x + y = L.
- Band: (0,0) (1,0) (4,3) (4,4) (3,4) (0,1). Corners: (0,1) (0,4) (3,4) and (1,0) (4,0) (4,3), legs 3. Sum line: (0,4) to (4,0).
- Good region: (0,0) (1,0) (5/2,3/2) (3/2,5/2) (0,1). Solution 2 corners: (0,1) (0,4) (3/2,5/2) and (1,0) (4,0) (5/2,3/2).

## Scenes
- **intro**: number line 0–4 with dots x and y, two rule cards "rule 1", "rule 2" flip in (text only: "less than 1 apart", "sum less than 4").
- **question**: prompt card at L0 (mark 0 to 4); L1 marks both rules; the choice row is on screen from the start of the scene (not read); L2 name line, nothing new.
- **asked**: L0 parent asked L1 (dot at 1 1/2). L1 goal chips "less than 1 apart" AND "sum less than 4".
- **try1**: parent.
- **sol1-square**: parent; L2 braces 4 and 4, `4 × 4 = 16`.
- **sol1-band**: parent, edges at distance 1 on the 4-square.
- **sol1-area**: L0 the gap from (0,0) to (0,1) marked 1, then braces `4 − 1 = 3` on the left edge and 3 on the top. L1 `(3 × 3)/2 = 4 1/2`. L2 the same on the other triangle, `4 1/2 + 4 1/2 = 9`. L3 `16 − 9 = 7`, band labelled 7. No fraction.
- **sol1-line** (new): L0 the violet line draws from (0,4) to (4,0), label "x + y = 4". L1 "sum less than 4" below, "sum more than 4" above (above part dims).
  L2 the upper half folds over the line onto the lower half: the band matches exactly. Hinge the flap (scaleX about the line, −45° frame); the flap ends on the lower half.
  L3 lower half band labelled `7 ÷ 2 = 3 1/2`, row `3 1/2 out of 16`, then "×2, ×2" arrows, no result. L4 `7/32`, B badge, confetti.
- **sol2** (new): L0 fresh square, lower triangle shaded, `16 ÷ 2 = 8`. L1 two corners turn red. L2 brace 3 on the left edge from 1 to 4.
  L3 point (3/2, 5/2) with dashed guides 1 1/2 and 2 1/2; height arrow 1 1/2 from the left edge. L4 `3 × 1 1/2 ÷ 2 = 2 1/4`; the lower corner gets 2 1/4 too.
  L5 `2 1/4 + 2 1/4 = 4 1/2`, `8 − 4 1/2 = 3 1/2` ✓. L6 chips "fold: quickest", "this way: works even if the line isn't halfway".
- **traps** (red cards): L0 E: whole lower triangle, `8/16 = 1/2`. L1 D: whole band, 7/16. L2 C: `1 out of 4 = 1/4`. L3 "forgets the sum rule"; mini number line, x at 2,
  window from 1 to 3. L4 A 3/16. L5 unit grid on the lower half: cells at (0,0), (1,1) "1", cells (0,1), (1,0) "1/2"; `1 + 1 + 1/2 + 1/2 = 3`.
  L6 the pieces in cells (1,2) and (2,1) glow, "1/4" each, `1/4 + 1/4 = 1/2`.
- **variant**: parent's variant card, 0 to 5, "differ by less than 2, and add to less than 5". **try2**: parent.
- **variant-answer**: `P5 = { L: 5, U: 112, OX: 300, OY: 780 }`, k = 2. Corners (0,2) (0,5) (3,5) and (2,0) (5,0) (5,3). L0 `5 × 5 = 25`. L1 `5 − 2 = 3`. L2 `(3 × 3)/2 = 4 1/2`, `4 1/2 + 4 1/2 = 9`.
  L3 `25 − 9 = 16`, sum line from (0,5) to (5,0), lower half darker, `16 ÷ 2`, no 8. L4 `= 8`, `8/25` badge.
- **recap**: L0 parent. L1 "good area (both rules true) ÷ whole area". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />`.

## Traps in one line each
A 3/16 misses two quarter squares · C 1/4 "one is a quarter of four" · D 7/16 no sum rule · E 1/2 no difference rule.

## Thumb
Chip "AMC 8 Practice", hook **"Close AND Small?"** ("Small?" red); figure: number line 0 to 4 with dots x and y (0.7 unit apart) and a `?`. No square, no line x + y, no answer.
