# Script review: 2026-12-24-four-zero-factorials-sum
Blind answer: 110 (C); variant 185. Agrees with the bank and the script.

1. MUST sol2:5. "Pick this one when n is big" after "divide n by five, round down": from 25 on that undercounts the zeros (35 / 5 = 7, but 35! has 8, the variant's own number). Fix: say the extra fives must be counted.
2. NICE traps:5. The reason for D did not say why the sum is five times a whole number. Fix: "our sum is five times the middle number".

## Fixed
1. sol2:5 reworded, note added to the brief's "When?" card, assert added in verify.py.
2. traps:5 reworded.
