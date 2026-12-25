# Script review: 2026-12-24-board-minus-two-corners

Blind solve by own enumeration: 5, choice C; agrees with the bank, the script and verify.py. All lines, traps and the variant checked.

1. MUST variant 0: "Same board, but now both TOP corners are missing" can be heard as three corners missing. Start from a full 3 by 4 board.
2. NICE sol2 1: "odd, so an odd number must cross" skips why. Say an inside domino covers two left squares; one new line, brief numbering moved.
3. NICE sol2 4 (top-row crossing): "is left" next to left/right side is confusing when heard. Say "remains on the left".
4. NICE variant-answer 3: "that domino" was not named yet. Say "its domino".
5. NICE verify.py: assert 1 or 3 crossings in every covering.

## Fixed
- 1: applied as written.
- 2: applied as written.
- 3: applied as written.
- 4: applied as written.
- 5: applied as written.
