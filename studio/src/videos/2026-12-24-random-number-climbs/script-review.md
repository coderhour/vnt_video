# Script review: 2026-12-24-random-number-climbs

Blind answer (own code) and variant answer agree with the bank and the script. Every spoken number, rule and trap was recomputed.

1. MUST traps L4: "counted every number from zero up" has no end and sounds like the climbers were counted wrongly; the slip is the total, 1000.
2. NICE sol1 L2: no reason why a zero would go first.
3. NICE traps L6: "how many numbers have three different digits" does not say three-digit numbers.

## Fixed

1. traps L4 now says "your total was every number from zero to nine hundred ninety-nine".
2. sol1 L2 gives the reason (the smallest digit must go first); L3 holds the zero rule and the digits 1 to 9. brief.md updated.
3. traps L6 now says it leaves out every number with a repeated digit; assert added.
