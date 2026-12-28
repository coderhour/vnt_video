# Build brief: 2026-12-28-three-random-lengths-close-up

Question `amc_practice_amc10_mixed_template:c1-524` (level 4). Answer **C = 1/2** (index 2). Variant (sides 1/2, x, y) answer **5/8**.
Parent: `2026-11-30-random-triangle-cube` (same three numbers, plus "perimeter at most 2", answer 1/3). Reuse its cube, projection and corner pieces.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Three real numbers are chosen at random between \(0\) and \(1\), independently. What is the probability that they are the side lengths of a triangle?"
Choices: A \(\frac14\), B \(\frac13\), C \(\frac12\), D \(\frac23\), E \(\frac56\) (use `\dfrac`).

## What differs from the parent (delete these when copying its scenes)
- No perimeter rule: no `x+y+z \le 2`, no sol1-perim scene, no purple piece in any solution. The green part is what is left after THREE cuts, not a tetrahedron.
- The parent's hook says this question's answer ("exactly half the time") and its intro shows a "1/2" chip. Neither may appear here.
- Choice letters all move: 1/2 is C (was D), 1/3 is B (was C), 1/4 is A (was B), 2/3 is D (was E). 1/6 is not a choice; 5/6 (E) is new.
- New: sol1-overlap (own scene), sol1-total, sol2 (biggest number, flat square), traps E / D / B, the variant.

## Shared figure: the unit cube (parent's oblique projection, z up)
`P(x,y,z) = (560 + 380x + 190y, 780 - 380z - 140y)` px. Vertices:
(0,0,0)->(560,780) (1,0,0)->(940,780) (0,1,0)->(750,640) (1,1,0)->(1130,640)
(0,0,1)->(560,400) (1,0,1)->(940,400) (0,1,1)->(750,260) (1,1,1)->(1130,260).
Hidden edges (from (0,1,0)) dashed. Axis labels x (bottom front), y (depth), z (up). Equation rows on the right, x >= 1220.
Pieces (fill ~0.35, solid outline; at most 2 translucent pieces on top of each other, others as outlines):
- FAIL_Z (z >= x+y): (0,0,0), (0,0,1), (1,0,1), (0,1,1). Point at the bottom, base on the TOP face. Red.
- FAIL_X (x >= y+z): (1,0,0), (0,0,0), (1,1,0), (1,0,1). Red.
- FAIL_Y (y >= x+z): (0,1,0), (0,0,0), (1,1,0), (0,1,1). Red.
- FOURTH (x+y+z > 2): (1,1,1), (0,1,1), (1,0,1), (1,1,0). Traps scene only, green (these ARE triangles).
Each has volume 1/6 (verify.py).

## Not on screen too early
- No 1/2 as a chance, no C highlight and no "half" wording before sol1-total. The 1/2 in sol1-corner L1 is labelled "area".
- sol1-total: L0 `3/6 = 1/2` is tagged "fails" in red. L1 shows `1 - 1/2 = ?`. The green 1/2 and tick on C only on L2.
- Intro: ONE set of three bars, and no verdict (one set that closes next to one that doesn't would hint at 1/2).
- Corner cuts not before sol1-corner. 5/8 not before the end of variant-answer L5; no corner of the variant square is shaded in variant / try2.

## Scenes
- **intro**: from frame 0, a long bar lying flat with two shorter bars hinged at its ends, swinging towards each other. Stop before they meet. No numbers.
- **question**: L1 full question card (prompt verbatim). L2 `Mark` on "independently". L3 `Mark` on the goal. L4-L5 choices as read.
- **asked**: L0 the bars get labels x, y, z. L1 a dot flies into the cube at the bars' own values (0.62, 0.45, 0.72), dashed drop lines, label `(x, y, z)`. L2 "probability = volume of the good part", "whole cube = 1".
- **sol1-rule**: L1 rows `x+y>z`, `x+z>y`, `y+z>x`. L2 a long bar with two short ones that can't meet; `z \ge x+y` in red. L3 chip "Work with the opposite".
- **sol1-corner**: L0 FAIL_Z. L1 its top triangle, legs labelled 1 and 1, `area = 1/2`. L2 the height from (0,0,1) down to (0,0,0), label 1. L3 `1/3 · 1/2 · 1 = 1/6`.
  L4 FAIL_X, then FAIL_Y, each with its rule and a 1/6 tag.
- **sol1-overlap**: L0 rows `z \ge x + y` and `x \ge y + z`, FAIL_Z and FAIL_X outlined. L1 `z \ge (y + z) + y = z + 2y`. L2 `y = 0`; highlight the only shared line, (0,0,0) to (1,0,1), on the front face;
  "shared volume 0". L3 the other two shared lines light up: (0,0,0)-(0,1,1) and (0,0,0)-(1,1,0).
- **sol1-total**: L0 `3 · 1/6 = 3/6 = 1/2` "fails". L1 red corners fade to ghosts, `1 - 1/2 = ?`. L2 `= 1/2`, what's left turns green, Answer badge C.
- **sol2**: flat square, maths axes (y up), origin (360,760), side 440 px, side labelled z, axes x and y. L0 cube flattens to the square. L1 three bars, the longest highlighted.
  L2 0-to-z strips for x and y. L3 a dot lands in the square. L4 `x + y > z`, diagonal from (z,0) to (0,z) = px (800,760)-(360,320), labelled `x + y = z`.
  L5 upper-right half green, lower-left half red, 1/2. L6 the square grows and shrinks (relabelled z each time) with the diagonal still halving it; tags "x biggest", "y biggest". L7 tip card.
- **traps**: L0 card E `1 - 1/6 = 5/6`. L1 card D `1 - 2/6 = 2/3`. L2 all three corners pulse. L3 card B `1 - 4/6 = 1/3`, FOURTH appears on the cube.
  L4 `x + y + z > 2`, `each side \le 1`. L5 `any two sides > 1`, tick on FOURTH. L6 card A `1/4`. L7 a stick of length 1 cut twice, `a + b + c = 1`. L8 three separate bars x, y, z.
- **variant**: card "One side is 1/2. The other two, x and y, are random from 0 to 1. Probability of a triangle?" with a fixed bar 1/2 and two sliding bars.
- **variant-answer**: unit square, origin (360,760), side 440 px: `(px, py) = (360 + 440x, 760 - 440y)`. L0 empty square and a dot.
  L1 red corner (0,0), (1/2,0), (0,1/2), `x + y \le 1/2`, legs 1/2. L2 `1/2 · 1/2 · 1/2 = 1/8`. L3 red corner (1/2,0), (1,0), (1,1/2), `x \ge y + 1/2`, 1/8.
  L4 red corner (0,1/2), (0,1), (1/2,1), `y \ge x + 1/2`, 1/8; dots on the touching points (1/2,0) and (0,1/2). L5 `3/8` fails, then `1 - 3/8 = 5/8`; the five-sided rest turns green.
- **recap**: L0 a square and a cube, one dot each. L1 the cube's three corners lift off. L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 1/4: broken stick (pieces tied to a sum of 1) · B 1/3: a fourth corner cut, though it holds only triangles · D 2/3: two corners cut · E 5/6: one corner cut.

## Thumb
Chip "AMC 10 Practice", hook **"Will It Close?"** ("Close?" red). Figure: the intro's long bar and two hinged bars, ends apart, a "?" in the gap. No cube, no corners, no fractions.
Title picked: "3 Random Lengths: Triangle or Not?" beat "Will 3 Random Numbers Fit Together?" because it names the shape a parent searches for. No key word shared with the hook.

## As built
- Question and pause cards show the choices from frame ~20 of the scene (all five, not read one by one); asked/pause cards sit left, cube/bars right.
- sol1-total green part = GOOD tetrahedron + FOURTH corner (together 1/2). sol2's in-figure labels fade when the square starts to grow and shrink.
- variant-answer: right-hand rows 1-2 fade at L3 to make room; answer badge 5/8 at the right of the rows. recap: three corners lift off the cube.
