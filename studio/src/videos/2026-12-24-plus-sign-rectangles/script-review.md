# Script review: 2026-12-24-plus-sign-rectangles

Blind answer 29 (D), variant 33: both agree. Both counts (15 + 15 - 1 and 9 + 8 + 6 + 4 + 2), the no 2 by 2 block argument and all traps recomputed.
1. NICE, verify.py: a comment says 24 unit edges, the assert (rightly) 28.
2. NICE, verify.py: the spoken variant doesn't say where the row crosses; check that it doesn't matter.

## Fixed
1. Comment corrected.
2. Assert added: 33 for every inner crossing place.
