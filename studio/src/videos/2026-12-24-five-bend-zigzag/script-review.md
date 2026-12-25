# Script review: 2026-12-24-five-bend-zigzag
Blind answer 50 (own code) = bank index 2 = script. Variant 65 agrees.
1. MUST asked L1-L2: "which way the angles open" (left / right) is the key idea, given before the pause. Fix: move both lines to the start of sol1-add; neutral goal lines in asked.
2. NICE verify.py: six matching pairs, one left and one right in each, was not derived. Fix: assert it.

## Fixed
1. Lines moved word for word to sol1-add L1-L2, two new asked lines, brief line numbers updated.
2. Pair check added, plus an assert that asked does not mention opening.
