# Script review: area-240-square-tiles
Blind answer: 2 × 120, 6 × 40, 8 × 30, 10 × 24, so 4, index 3, agrees. Variant 3 × 108 and 12 × 27, so 2, agrees.

1. MUST asked:2 named the method (greatest common factor) before the pause. Fix: move it to sol1-list:0.
2. NICE brief: the 7 to 3 generic floor is almost the real 10 by 24 (12 to 5). Fix: 4 to 3.
3. NICE sol1-list: "too big" did not say for what. Fix: "Stop before 16, since 16 × 16 is already 256".
4. NICE meta description left out "whole-number". Fix: added.

## Fixed
1. Line moved to sol1-list:0, brief scenes and "Not on screen early" updated.
2. Brief changed, verify.py asserts the gap.
3. Line rewritten.
4. Added.
