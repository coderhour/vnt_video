# Script review: 2026-12-24-divisors-total-91
Blind answer 36 (C), variant 72: both agree with the bank and the script; both are the only solutions.
1. MUST variant-answer L2: "fits our lists", but the spoken lists stop at 91, so 1 x 195 was never ruled out. Give the next totals on both sides of 195.
2. NICE sol1-match L2-L3: the totals are listed without saying where they come from. Name the numbers being added.
3. NICE verify.py: assert the new gaps.

## Fixed
1. One line added (127 to 255, 121 to 364), and sol2 L3-L4 merged to stay at 46 lines; the pair line now says "Only the last pair fits"; brief.md line numbers updated.
2. Both list lines now start with what is added.
3. Asserts added.
