# Script review: 2026-12-24-ten-numbers-pick-signs
Blind solve (own brute force) agrees with the bank, the script and the variant answer.

1. NICE sol1-sums:1-3 the worked example is 37, which is also the variant's answer: a listener has heard it before the pause. Use 38.
2. NICE sol2:6 "twenty-eight odd numbers" has no where-from: odd and even alternate with both ends odd. Split into two lines.

## Fixed
- 1: 38 = 10 + 9 + 8 + 7 + 4 (6 and 5 too big); verify.py and brief.md follow.
- 2: two lines (sol2:6, :7), count asserted in verify.py, brief.md updated.
