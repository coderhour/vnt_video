# Script review: 2026-12-24-neighbor-cubes-minus-one

Blind answer agrees with the bank, the script and the coded variant.

1. MUST — traps L2: peeling a flat square gives 2 only when divided by n; over 2025 × 2024, as here, it does not. Fix: counted only two of the three rectangles; assert to match.
2. NICE — variant-answer L1: "The top" collides with the cube's top face. Fix: "The top of the fraction".
3. NICE — sol2 L2: the expansion of (n + 1)³ comes from nowhere. Fix: new line links the terms to the cube pieces.
4. NICE — sol2 L6: "Divide by six" has no "where from". Fix: "The bottom is two times three, which is six".
5. NICE — verify.py: choice letters typed. Fix: parsed from the lines.

## Fixed
- 1. traps L2: counted only two of the three rectangles; assert to match.
- 2. variant-answer L1: "The top of the fraction".
- 3. sol2 L2: new line links the terms to the cube pieces.
- 4. sol2 L6: "The bottom is two times three, which is six".
- 5. verify.py: parsed from the lines.
- lint.py and verify.py: OK
