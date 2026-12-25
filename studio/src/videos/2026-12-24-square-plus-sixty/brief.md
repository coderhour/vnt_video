# Build brief: 2026-12-24-square-plus-sixty

AMC 8-style, `amc_practice_amc8_arithmetic_template:c1-683`. Answer **2, choice B** (index 1): k = 2 and k = 14. Variant answer **3** (k = 2, 6, 22).
NEAR `2026-12-14-ten-n-square-or-cube` (topic only). Everything below is new drawing. No bank figure. Lines are 1-based inside each scene.

Prompt (verbatim): "For how many positive whole numbers \(k\) is \(k^2 + 60\) a perfect square?"
Choices A-E: 1, 2, 3, 4, 6.

## Colors
The k × k square = blue #3c83f6; the 60 added tiles = green #0cc281 (strips) and violet #7b61ff (corner); traps #ef4343.

## Key visual: the growing square
Blue square labelled k by k. Growing by j adds a right strip (j wide, k tall), a bottom strip (k wide, j tall) and a j × j corner.
Schematic: k is unknown, so draw the blue side about 7 times the strip width for "grow by 1" and don't draw countable tiles inside the blue square.
In the k = 2 check it may be redrawn true (2 × 2 inside 8 × 8).

## Must not show early
- Before try1 ends: no growing square with strips, no factor pairs, no 2, 14, 64 or 256 as a hit. Example is k = 1 only.
- Before sol1-more L6: "2" as a count, a tick on B, a winner counter. k = 14 and k = 2 appear as found values, not numbered.
- Before variant-answer L5: 3 as a count.

## Scenes
- intro: equation "square + 60 = square?" with plain squares of no stated size.
- question: L1 card + chips both in. L2 k → k² → k² + 60. L3 mark "perfect square". L4 pulse chips.
- asked: L1 25 = 5 × 5, 49 = 7 × 7. L2 1 + 60 = 61, cross. L3 two squares, "60 apart".
- try1: pause card, 5 s, question visible.
- sol1-grow: L1 the blue square and a pile of 60. L2 two strips k and corner 1. L3 "2k + 1 = odd", 60 even, cross. L4 rows 3, 5, 7 crossed, "even + odd = odd".
- sol1-two: L1 strips 2k, 2k, corner 4; 4k + 4 = 60. L2 4k = 56, k = 14. L3 196 + 60 = 256 = 16².
- sol1-more: L1 8k + 16 = 60, 8k = 44, cross. L2 12k + 36 = 60, k = 2. L3 4 + 60 = 64 = 8² (true-size drawing). L4 an 8 × 8 corner, 64 > 60, stop.
  L5 both found values glow. L6 "2 values", B ticks.
- sol2: L1 m² − k² = 60. L2 (m − k)(m + k) = 60. L3 six pair cards. L4 number line m − k → m → m + k, two steps of k.
  L5 four mixed cards fade. L6 28 ÷ 2 = 14, 4 ÷ 2 = 2. L7 "when to use" pill.
- traps: one card per choice in spoken order E, A, D, C, others dimmed.
- variant: card k² + 45. No choices. try2: pause over it.
- variant-answer: L1 cards 1 & 45, 3 & 15, 5 & 9. L2 all "odd, odd". L3 k = 22, 6, 2. L4 4 + 45 = 49 = 7². L5 "3 values".
- recap: L1 (m − k)(m + k). L2 even-even / odd-odd badges. L3 SignOff "Have fun!".

## Traps
- A 1: stopped at the first k found. C 3: no natural slip; it would need a third same-parity pair.
- D 4: also counted k = −2 and k = −14. E 6: all six factor pairs of 60 (bank note), four of them mixed.

## Thumb
Hook "Square + 60 = Square?" Figure: a blue square, a pile tagged "60", an arrow to a bigger square with "?". No sizes, no factor pairs.
