# Script review: 2026-12-24-pencils-four-students
Blind solve (own brute force): 84, variant 36. Agrees with the bank, the script and the variant.

1. NICE asked L2: "All six for the first student is not all six for the last" is hard to follow by ear. Say "is not the same as".
2. NICE sol2-pair L3: the rule "one more than the pencils" is stated from one example. Give the reason (zero up to all).

## Fixed
- 1. reworded
- 2. reason added; verify.py already asserts it for 0 to 6 pencils
