# Script review: 2026-12-24-flip-and-add-888

Blind solve agrees with the bank, the script and the variant answer.

1. MUST sol2 L2: voice 'That's twenty times', caption 'That's 20'. Say 'twenty'.
2. MUST sol2 L3-L5: 'outer total' was never defined, and 'twenty middles' is unclear by ear. Say '101 times the end digits' total, plus 20 times the middle digit'.
3. MUST variant-answer L5: the answer had no line of its own. Split into 'Four numbers!' and the check line.
4. NICE verify.py: assert the place-value rule and that only totals 8 and 18 give a last digit 8.

## Fixed
1. sol2 L2 ends 'That's twenty.'
2. sol2 L3, L4, L5 reworded around 'the end digits' total'.
3. variant-answer L5 = 'Four numbers!', new L6 = the check 174 + 471 (brief updated).
4. verify.py asserts added.
