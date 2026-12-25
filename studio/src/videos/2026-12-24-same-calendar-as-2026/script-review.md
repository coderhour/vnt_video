# Script review
Blind answer 2037 (C): agrees. Variant recomputed: 2038, agrees. All other lines, traps and brief values checked.

1. MUST sol2:4-5: 2037 is accepted on 14 moves alone, though 2032 was just rejected for being a leap year. Say that 2037 is not a leap year.
2. NICE variant-answer:0: caption mixes "at one" and "at 3". Use "at 1".

## Fixed
1. sol2:5 now says it is not a leap year; the tip is its own line (sol2:6). Brief and verify.py updated.
2. Caption override changed, verify.py follows.
