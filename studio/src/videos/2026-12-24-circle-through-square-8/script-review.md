# Script review: 2026-12-24-circle-through-square-8
Blind answer 25 pi (C): agrees. Variant recomputed from its wording: 100 pi, agrees.
1. NICE sol1-solve:4 "That leaves sixteen r equals eighty": the 80 has no "where from". Say sixteen plus sixty-four, as the variant does.
2. NICE verify.py: the true figure's coordinates in brief.md (height 6, y = -2) are not checked. Add them.

## Fixed
1. sol1-solve:4 now says 16 plus 64: 80 (brief already shows it that way).
2. verify.py asserts both coordinates.
