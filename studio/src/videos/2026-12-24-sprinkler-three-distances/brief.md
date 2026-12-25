# Build brief: 2026-12-24-sprinkler-three-distances
AMC 8-style, `amc_practice_amc8_mixed_template:c1-771` (Level 4). Answer **10** (choice C, index 2). Variant (24-meter square) answer **15**.
NEAR `2026-10-31-tree-in-yard`: its 16 × 8 yard is exactly half of this square, so the algebra and the answer 10 are the same, but the question and figure differ. Its equation-row
and test-table layout can be reused with the numbers below; keep the look different (square, sprinkler, sprayed circle). Space the two apart when publishing.
Prompt (verbatim): "A square garden \(ABCD\) is \(16\) meters on each side. A sprinkler inside it is the same distance from corner \(A\), from corner \(B\), and from side \(CD\), the side opposite \(AB\). What is that distance, in meters?"
Choices: (A) 6, (B) 8, (C) 10, (D) 12, (E) 16.

## Must not be on screen early (lines are 1-based per scene)
- Middle line: not before sol1-setup L2; half-side 8: L3; h: L4; 16 − h: L5. h = 6: sol1-solve L5. 10 as a result / ✓ on C: sol1-solve L7.
- Before the pause: label 16 only, three equal tick marks on the three distances, sprinkler with "?". No circle through A and B before the reveal.
- Variant: 12 not before variant-answer L1, 9 not before L3, 15 not before L4.

## Figure (units of 1 m, A(0,0) bottom left, B(16,0) bottom right, C(16,16), D(0,16); y up)
- OFF-scale (intro … try1): sprinkler at (8, 3.5): lines to A and B, vertical line up to CD, one tick on each. Tag "Not drawn to scale". verify.py: every ruler misses 10.
- TRUE (from sol1-setup L1): sprinkler S(8, 6); S to CD = 10, S to A = S to B = 10. About 40 px per unit.
- Variant OFF-scale: same proportions as the off-scale figure; true shape S(12, 9) in a 24 square from variant-answer L1.
- Garden pale green, sprinkler and its three lines violet `#7b61ff`, right triangle fill green `#0cc281` at 20%.

## Scenes
- intro: sprinkler waters gently, the three lines draw from it. No numbers.
- question: figure left, card right, choice row by L2. L2 label 16; L3 A, B, then side CD flash in turn; L4 AB and CD flash as a pair; L5 choices pop.
- asked: L1 three ticks pulse (2 corners, 1 side); L2 right-angle mark where the vertical line meets CD, tag pulses.
- try1: pause card, Countdown 5, question + choices visible.
- sol1-setup: L1 morph to the true shape; L2 dashed middle line; L3 bracket 8 from A along AB; L4 vertical dashed part from AB up to S, label h; L5 upper part label `16 − h`.
- sol1-solve: L1 right triangle (0,0),(8,0),(8,6) shaded; L2 `8² + h² = (16 − h)²`; L3 expansion `256 − 32h + h²`; L4 both h² fade, `64 = 256 − 32h`; L5 `32h = 192`, `h = 6`;
  L6 `16 − 6`; L7 **10** on all three lines, ✓ on C, chime at line end; now a circle through A, B that touches CD may draw.
- sol2: table "distance | height above AB | 8² + height² | distance²": rows 6 | 10 | 164 | 36, 8 | 8 | 128 | 64, 10 | 6 | 100 | 100 (green). Each row on its own line; the 164 may show as `64 + 100`.
- traps: A = the height 6; B = S at the center (8, 8), lines to the corners visibly longer; D = row 12 | 4 | 80 | 144; E = S on AB at (8, 0).
- variant / try2: card + off-scale figure, label 24, no choices.
- variant-answer: `12² + h² = (24 − h)²`; `144 = 576 − 48h`; `48h = 432`, `h = 9`, `24 − 9`; **15**.
- recap: L1 middle line glows; L2 h and the two ways to write the distance; L3 SignOff "Then check that you've answered the real question. Until next time!"

## Thumb
Chip "AMC 8 Practice", hook **"Where's the Sprinkler?"**: off-scale square with label 16, three ticked lines and "?". No 8, no 6, no 10, no middle line.
