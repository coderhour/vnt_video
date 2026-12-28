# Build brief: 2026-12-28-eight-cubes-all-faces-even

Question `amc_practice_amc10_counting_template:c5-129` (AMC 10, level 4). Answer **C = 4/35** (index 2). Variant (3 white + 5 black, every
face at least one white) answer **4/7**.
Parent: `2026-12-01-balanced-cube-faces` (same cube, same 4 + 4 colors, same answer 4/35, also choice C). App-only repeat.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Eight small cubes, \(4\) white and \(4\) black, are put together at random to make a \(2\times2\times2\) cube, with every choice of which
\(4\) positions are white equally likely. What is the probability that each of the \(6\) faces of the big cube shows exactly \(2\) white and \(2\) black squares?"
Choices (`\dfrac`): A \(\frac{1}{35}\), B \(\frac{3}{35}\), C \(\frac{4}{35}\), D \(\frac{1}{7}\), E \(\frac{18}{35}\).

## What differs from the parent
- Badge, prompt text and choices B, D, E (the parent's 2/35, 8/35 and 12/35 must not appear anywhere).
- **question** has 5 lines, not 4. **traps** B, D, E are new cards. **variant**, **variant-answer** (10 lines) and **recap** are new.
- Unchanged: intro, asked, try1, sol1-total, sol1-side, sol1-diag, sol1-answer, sol2 and trap A. Take their scenes from the parent's `Composition.tsx`.

## Not on screen too early
- Before sol1-total: no good arrangement, no layer split, no checkerboard, no edge pair. The question figure is bad on purpose.
- 70 not before sol1-total L2. "8 good" not before sol1-answer L0. 4/35 as a result, or a tick on C, not before sol1-answer L2.
- 56 not before variant-answer L1, 32 not before L7, 4/7 not before L9 (L8 shows only `32/56`). variant and try2 show no hint.

## Figures (coordinates as in the parent)
- **CubeFig** (cabinet projection): cube (i, j, k), i = left 0 / right 1, j = front 0 / back 1, k = bottom 0 / top 1, unit s. The front square of (i, j, k) has its
  lower-left corner at `X = cx + i*s + j*s*0.5`, `Y = cy - k*s - j*s*0.5`. Visible: front (j = 0), top (k = 1), right (i = 1). Draw j = 1 before j = 0, k = 0 before k = 1.
  Cube (0,1,0) is hidden, so the solution works on layer maps. White cubes white with a #333 outline, black cubes #333333 with a light outline.
- **Question figure**: whites (0,0,1), (1,0,1), (1,0,0), (1,1,1). Its front face shows 3 whites, so it is not a good one (checked).
- **LayerMap**: two 2x2 grids seen from above, "TOP layer" x 980-1240 and "BOTTOM layer" x 1420-1680, y 300-560, cells 130 px. Bottom row = front, top row = back,
  left column = left. Front face = the front rows of both grids; back, left and right likewise. Small CubeFig (s ~ 80) at the left mirrors the maps.
- Outline a checked face in #0cc281 with its white count.

## Scenes
- **intro**: CubeFig from frame 0; the eight cubes snap in (done by ~2 s) to the question figure, then "?" on the faces.
- **question**: L0 prompt card, choice row and cube all in. L1 marks "4 white and 4 black" and "2x2x2". L2 marks "equally likely". L3 marks "each of the 6 faces … exactly
  2 white and 2 black". L4 chips pulse as read: 1/35, 3/35, 4/35, 1/7, 18/35.
- **asked**: L0 corner cube (1,0,1) lights up on the front, top and right faces, tag "3 faces". L1 front face outlined, "4 squares: 2 white + 2 black", then "x 6 faces".
- **try1**: pause card, prompt and choices visible.
- **sol1-total**: L0 8 empty slots, 4 white cubes. L1 `(8 x 7 x 6 x 5) / (4 x 3 x 2 x 1)`. L2 `= 70`, tag "equally likely". L3 the top layer lifts off, both layers become the
  maps, "4 cubes" each. L4 TOP grid outlined "2 white", then BOTTOM.
- **sol1-side**: L0 tags "side by side" and "diagonal"; the 4 edges of the TOP grid flash in turn, "4 ways". L1 front pair white on top, front face "2", bottom front cells
  turn black. L2 bottom back pair white; the 6 faces tick one by one, "2" each. L3 `4 x 1 = 4` good.
- **sol1-diag**: L0 the two top diagonals in turn, "2 diagonals". L1 front has 1, "needs 1 below"; same arrow for back, left, right. L2 bottom "1 per row, 1 per column".
  L3 both bottom diagonals with ticks, `2 x 2 = 4` good.
- **sol1-answer**: L0 `4 + 4 = 8` good, of 70. L1 `8/70`, "÷ 2" on top and bottom. L2 `= 4/35`, C green with a tick.
- **sol2**: gallery of 8 slots, CubeFigs s ~ 70. L0 empty slots, "2 kinds". L1 checkerboard, whites (0,0,0), (1,1,0), (1,0,1), (0,1,1). L2 the other checkerboard, counter 2.
  L3 edge pair, whites (0,0,0), (0,0,1) and (1,1,0), (1,1,1), dashed line through the center. L4 the 12 edges pair up, 6 slots fill one at a time, `12 ÷ 2 = 6`, `2 + 6 = 8`.
  L5 chip "picture shapes fast · layers check you missed none".
- **traps**: one red card per wrong choice.
  L0 card A: `1/35 = 2/70`, 2 checkerboards lit, 6 edge pairs grey.
  L1 card B: `3/35 = 6/70`, 6 edge pairs lit, 2 checkerboards grey. L2 the 2 checkerboards turn green, "balanced too".
  L3 card D: `1/7 = 10/70`, the 8 good minis (4 side by side, 4 diagonal). L4 `8 + 2 = 10` struck through; the 2 checkerboards inside the diagonal group are ringed, "already counted".
  L5 card E: `18/35 = 36/70`, only the top and bottom faces ticked. L6 `6 x 6 = 36`. L7 example with 2 on top and 2 below but a bad front: top front pair, bottom front pair;
  front face shows 4 whites, red.
- **variant**: L0 all-grey "?" CubeFig, tray of 3 white + 5 black. L1 tag "every face: at least 1 white". **try2**: pause card over it.
- **variant-answer**: L0 8 slots, 3 white cubes. L1 `(8 x 7 x 6) / (3 x 2 x 1) = 56`. L2 layer maps, tags "2 on top + 1 below" and "1 on top + 2 below".
  L3 TOP grid front pair white, "4 ways". L4 back face outlined, its 2 bottom cells glow, `4 x 2 = 8` (left and right already ticked: the front pair gives each one white). L5 TOP grid diagonal white, "2 ways", ticks on front, back, left, right.
  L6 all 4 bottom cells glow, `2 x 4 = 8`. L7 `8 + 8 = 16`, the maps swap places, `16 + 16 = 32`. L8 `32/56`, "÷ 8" on top and bottom. L9 `= 4/7`, green.
- **recap**: L0 a cube splits in the three directions in turn: top/bottom, front/back, left/right. L1 "good ways ÷ all equally likely ways".
  L2 `<SignOff text="Happy solving!" />`.

## Traps in one line each
A 1/35: only the 2 checkerboards · B 3/35: only the 6 edge pairs · D 1/7: all 8, then the 2 checkerboards again (10/70) · E 18/35: only the top and bottom faces (36/70).

## Thumb
Chip "AMC 10 Practice", hook **"Lucky Build?"** ("Build?" red). Figure: the question-figure CubeFig, big, a "?" beside it. No good arrangement, no layer maps, no 4/35, no choices.

## Title + thumb options
1. **8 Cubes, 2 Colors: All 6 Faces Even? | AMC 10 Probability** + "Lucky Build?" (picked: names the object and the condition, and differs from the parent's title)
2. 4 White, 4 Black: Can Every Face Match? | AMC 10 Probability + "Lucky Cube?" (60, but "match" sounds like all faces look the same)
3. How Often Is a Random 2×2×2 Cube Fair? | AMC 10 Probability + "Half and Half?" ("fair" is vague)

## As built (notes)
- Question card text: "4 white and 4 black small cubes make a 2 by 2 by 2 cube at random, with every choice of 4 white positions equally likely. …"; the pause card is w 1240 with the cube moved to x 1040.
- variant-answer: persistent "56 ways in all" chip from L2; tallies "side by side: 4 × 2 = 8" (from L4) and "diagonal: 2 × 4 = 8" (from L6) stay until L7, which shows 8 + 8 = 16, 16 + 16 = 32 with the two layer maps swapping places.
- recap L0: three small cubes split top/bottom, front/back, left/right; L1 the formula.
- Review changes: trap E uses one example (front pair on both layers) for "top ✓ bottom ✓" and the failing front face; trap D strikes only "+ 2"; variant-answer L4 back face shows its count 0;
  a "?" cube fills the start of sol1-total and variant-answer; the recap cubes are in from the start; note "the order of the picks doesn't matter" under both counts.
