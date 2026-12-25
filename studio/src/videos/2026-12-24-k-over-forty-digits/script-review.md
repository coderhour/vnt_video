# Script review: 2026-12-24-k-over-forty-digits

Blind answer agrees: yes (10, C); variant 45.

1. NICE sol2 L5: "multiples of four give whole tenths" doesn't say the other evens don't. Say "only multiples of four".
2. NICE variant-answer L3: same gap for multiples of twenty.

## Fixed

1. sol2 L5: "only" added, caption too.
2. variant-answer L3: "only" added, caption too; verify.py now asserts that only 20, 40, 60, 80, 100 give whole tenths.
