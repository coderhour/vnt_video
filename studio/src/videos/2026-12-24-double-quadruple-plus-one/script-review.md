# Script review: 2026-12-24-double-quadruple-plus-one

Blind solve, bank answer, script answer and variant agree.

1. MUST sol1-why L1: only the remainder is followed; nothing says what happens to the groups of three in p.
2. MUST variant-answer L4: remainder zero is never covered, so the list "two and three" has no reason to stop.
3. NICE sol1-why L5: "bigger than three" has no reason; the smallest prime gives five.
4. NICE variant captions mix "4 minus one" and "remainder one" with digits.

## Fixed

1. Line says groups of three stay groups; brief L1 too.
2. Line says three is the only prime left; brief L4 and verify.py too.
3. "Both results are at least five"; asserted in verify.py; brief L5.
4. Captions use 1 and − signs.
