# Build brief: 2026-12-24-four-sided-in-fan
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_geometry_template:c1-895`. Answer **18** (choice C, index 2). Variant answer **60**.
NEAR `2026-11-29-cevians-two-corners`: borrow its layout (figure left, rows right, line colours after the pause), not its figure or maths.
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim): "In the triangle shown, two segments go from the top corner to the bottom side, and two segments are drawn parallel to the bottom side. How many four-sided shapes are in the figure?"
Choices in order: A 9, B 12, C 18, D 24, E 36. The figure has no point labels, so the choice letters are safe.

## Figure (1920x1080 px, y down; scale as one group)
Top (900,140). Bottom side y = 800, feet s1 (360), s2 (760), s3 (1080), s4 (1560). Flat lines: upper f1 y = 400, lower f2 y = 600, bottom f3 y = 800,
each running from s1 to s4 only: f1 x 687.3 to 1160, f2 x 523.6 to 1360. No lengths: nothing is measured.
Variant: feet 360, 640, 900, 1200, 1560; cuts at y = 350, 500, 650.
Colours after the pause: slanted lines purple `#7b61ff`, flat lines green `#0cc281`.

## Must not appear early
- Before the pause: plain dark lines, no colour coding, no highlighted sub-shape, no line count.
- 18 or a tick on C before sol1-count L6; L5 shows "3 × 6" with no result. 60 only at variant-answer L5; L4 shows "6 × 10".

## Scenes
- intro: figure big, plain; pill "How many four-sided shapes?".
- question: figure left, prompt card right on L1; L2 the two inner slanted lines pulse; L3 the two flat segments pulse; L4 the question line lights; L5 chips A to E in turn.
- asked: L1 card "4 straight sides, all on drawn lines". L2 neutral icon of two pieces joining, drawn BESIDE the figure, not on it.
- try1: PauseCard, countdown 5.
- sol1-lines: L1 flat lines go green, row "3 flat". L2 slanted go purple, row "4 slanted". L3 two flat lines extend left and right, never meeting. L4 row "flat sides: at most 2", then "3 slanted?".
  L5 three slanted lines flash, all meeting at the top dot; red row "no length". L6 row "2 flat + 2 slanted".
- sol1-count: L1 three green chips, one greyed at a time, "3 ways". L2-3 pairs of s1..s4 as purple arcs: 3, then 2, then 1; "3 + 2 + 1 = 6". L4 one flat pair stays lit while the slanted pair changes; ONE shape filled at a time.
  L5 "3 × 6". L6 "= 18", C chip green; chime at line end.
- sol2: L1 the strip above f1 tints. L2 one bigger triangle outlined, "3 sides", then the strip greys out. L3 the two bands below f1 tint in turn. L4 three pieces per band. L5 slide one shape: 1 wide ×3, 2 wide ×2, 3 wide ×1; "3 + 2 + 1 = 6".
  L6 other band "6". L7 both bands joined, tall shape slides, "6". L8 "6 + 6 + 6 = 18". L9 "When to use it" pill.
- traps, one red card each: L1 (A 9) neighbour arcs only, "3 × 3 = 9". L2 (B 12) "2 × 6 = 12", ghost tall shape tagged "missing". L3 (D 24) the strip above f1 fills, "18 + 6 = 24". L4 tag "3 sides".
  L5 (E 36) "6 × 6 = 36". L6 three green chips, "3 pairs".
- variant / try2: variant figure, card "3 from the top, 3 parallel".
- variant-answer: L1 "4 flat, 5 slanted". L2 "3 + 2 + 1 = 6". L3 "4 + 3 + 2 + 1 = 10". L4 "6 × 10". L5 "= 60"; chime at line end.
- recap: L1 card "Pick the lines, multiply the choices". L2 SignOff "Catch you next time!".

## As built (where it differs)
- asked: the question card and choices stay up; the rule chip sits under them, the glue icon under the figure.
- sol1-lines L5: the middle slanted line shrinks into the top corner. sol1-count: the three chips read top / middle / bottom; arcs hang under the bottom side.
- sol2 L2: a bigger triangle, then a 5-sided shape. traps L6: three green arcs on the left side instead of chips.
- variant-answer: green arcs (flat pairs) and purple arcs (slanted pairs). Figure at s 0.6, x 90-810.

## Thumb
Chip "AMC 8 Practice", hook "Did You Get Them All?" (last word red). Figure: main figure, plain dark lines, no filled shape, no number.
