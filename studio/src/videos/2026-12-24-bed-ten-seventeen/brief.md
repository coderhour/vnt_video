# 2026-12-24-bed-ten-seventeen (TWIN of 2026-12-01-triangle-sail-cloth: sides 17, 25, 28 -> 10, 17, 21)
Question `amc_practice_amc8_mixed_template:c1-745`. Answer **84** square meters (choice B, index 1). Variant (sides 25, 29, 36) answer **360**.
Prompt: "A triangular garden bed has sides of \(10\), \(17\) and \(21\) meters. What is its area in square meters?"
Choices: A 42, B 84, C 85, D 105, E 168.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Traps #ef4343, right answer #21c45d. Reveal lines: chime at line end. One equation per row, never a chained false one.
question: prompt card + chips A to E up by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question still visible.

## Figure (base left corner at (200, 740), y down; soil brown tint with green sprouts instead of the parent's sail)
- **Before the pause OFF-scale**, 36 px per unit, shape: base 21, apex 5.4 along and 5 up = corners (200, 740), (956, 740), (394, 560). Labels 10 left, 17 right, 21 below.
  Tag "not to scale". verify.py checks that no side used as a ruler lands nearest 84. No height, no foot, no right-angle mark.
- sol1-split L1 morphs to TRUE scale: foot 6 along, 8 up = apex (416, 452), foot (416, 740). Remove the tag.
- Height green #0cc281; left right triangle pale teal, right one pale violet #7b61ff. Equations at x >= 1040.
- **Never before sol1-area L3:** 84 as a result, a tick on B. 8, 6, 15 first appear in sol1-triples; 168 as a product in sol1-area L2.

## Scenes (parent's scene of the same id, new numbers)
- intro: garden bed at frame 0, three fence sides draw in, "?" on the soil. question L2: side labels pulse. L3: soil glows.
- asked L1: base and height as words. L2: "no right angle" pill.
- sol1-split L1: morph, 21 flat. L2: height stays inside. L3: height drops. L4: two pieces, 10 and 17. L5: shared height pulses.
- sol1-triples L1: card 6-8-10 = (3, 4, 5) x 2. L2: card 8-15-17. L3: the 8s snap together. L4: 6 + 15 = 21 under the base. L5: height label 8.
- sol1-area L1: 1/2 x base x height. L2: 21 x 8 = 168, half (no result). L3: = 84, chip B ticks: main motion beat.
- sol2 L1: x and 21 - x under the base. L2: x^2 + h^2 = 100. L3: (21 - x)^2 + h^2 = 289. L4: h^2 cancels. L5: (21 - x)^2 - x^2 = 189 (289 - 100). L6: the two factors, sum 21.
  L7: (21 - 2x) x 21 = 189, 21 - 2x = 9. L8: 2x = 12, x = 6. L9: h^2 = 100 - 36 = 64, h = 8. L10: pill.
- traps: L1 E 168, rectangle 21 by 8 around the triangle. L2 A 42 = 84 / 2. L3-4 D 105 = 21 x 10 / 2; the slanted 10 beside the straight 8. L5 C 85 = 10 x 17 / 2, a right-angle mark with "?" at the top corner. L6: 100 + 289 = 389, 21^2 = 441, the mark is crossed out.
- variant: plain triangle, OFF-scale: base 36, apex 12 along and 14 up; 21 px per unit; tag "not to scale". Labels 25, 29, 36.
- variant-answer L1: true scale, foot 15 along, 20 up; 15-20-25. L2: 20-21-29 with 400 + 441 = 841. L3: 15 + 21 = 36. L4: 36 x 20 = 720, half (no result). L5: = 360.
- recap L1: height drops, two right triangles. L2: "triples or squares, then half of base x height". L3 SignOff "Keep growing!".

## Traps
E 168: no half (bank). A 42: halved twice (bank). D 105: slanted 10 as the height. C 85: 10 and 17 used as legs of a right triangle.

## Thumb
Chip "AMC 8 Practice". Hook "How Much Soil?". The OFF-scale bed with sprouts, labels 10, 17, 21. No height, no 8, no 84.
