# Script review: 2026-12-24-light-hides-its-number
Blind answer 3 (n = 9, 18, 36) and variant 5 (3, 6, 12, 24, 48) agree.

1. MUST asked L1: "before thirty-six seconds, they never blink together" is false at 0 seconds, where they do blink together.
2. NICE sol2 L5: why only times 1, 2 and 4? Because 36 is 9 times 4 and the multiplier must divide 4.

## Fixed
1. Now "between now and thirty-six seconds".
2. Line gives 36 = 9 x 4; brief and verify.py follow.
