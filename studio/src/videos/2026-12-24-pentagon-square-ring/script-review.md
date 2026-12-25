# Script review: 2026-12-24-pentagon-square-ring
Blind answer 144 (choice D), variant 150: both agree with the bank and the script.

1. NICE, brief.md, Figure P: size "564 x 536" is wrong; bank geometry x 2.2 is 542 x 516 px corner to corner. Fix: correct it.
2. NICE, verify.py: the turn-and-flip argument of solution 2 and the triangle counts 3, 8, 4 were not checked. Fix: compute the symmetries.

## Fixed
1. brief.md size corrected.
2. verify.py: a fifth of a turn plus the flip reach all ten corners; the flip swaps one square's two outer corners; fans counted.
