# Script review: 2026-12-24-aaa-plus-bbb-pairs
Blind solve (own brute force) agrees with the bank, the script and the variant answer.

1. NICE sol2:5 rules out A = 9 with no reason: B would then be 1, which C uses.
2. NICE verify.py did not tie the numbers of sol2:4-5 to the lines.

## Fixed
- 1: "It can't be nine, or B is one."
- 2: says() checks added.
