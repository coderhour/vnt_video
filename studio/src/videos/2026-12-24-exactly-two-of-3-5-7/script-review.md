# Script review: 2026-12-24-exactly-two-of-3-5-7
Blind answer 114 (B): agrees. Variant recomputed from its wording: 90, agrees.
1. MUST asked:1 "One hundred five ... does NOT count", right after the choices: 105 is choice A, so it sounds like A is ruled out before the pause. Use 210.
2. MUST variant-answer:1 "sixty, the number that fits all of them" is not true (120 fits too). Say "the first number".
3. NICE verify.py: assert both.

## Fixed
1. asked:1 now uses 210; brief asked beat 1 and its note updated (no 105 on the Venn before sol1-fifteen 5).
2. variant-answer:1 now says "the first number that fits all of them" (one parent recording no longer reused).
3. verify.py asserts 210 fits all three and is no choice, and 60 is the first number that fits 3, 4 and 5.
