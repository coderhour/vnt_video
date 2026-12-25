# Script review: 2026-12-24-twelves-from-one-to-twenty

Blind answer (own code) agrees with the bank, the script and the variant answer.

1. MUST sol2 L4: the layers of twos stop at 16 with no reason given (only the threes get one). Say that 32 is past 20.
2. NICE verify.py: assert both stopping reasons.
3. MUST traps L1: the slip behind 6 is not in the bank's notes, so word it "what you'd get if…"; verify.py doesn't check the trap lines.

## Fixed

1. sol2 L4 says thirty-two is past twenty; brief sol2 L4 shows 32 struck out.
2. verify.py asserts both.
3. traps L1 reworded; verify.py checks the trap numbers.
