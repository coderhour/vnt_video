# Script review: 2026-12-24-clear-view-from-corner
Blind answer 23 by own gcd count (agrees, C); variant 35 agrees.

1. MUST variant-answer L3: "Only seven, seven is blocked" is false for the whole 7 by 7 grid (14 dots are blocked). Give the range: of the new dots.
2. MUST variant-answer L2: "shares a factor with nothing from one to six" is untrue, one is a shared factor. Say "a factor bigger than one".

## Fixed
1. "Of the new dots, only seven, seven is blocked."; verify.py asserts it.
2. "Seven is prime, so nothing from one to six shares a factor bigger than one with it."; verify.py asserts it.
