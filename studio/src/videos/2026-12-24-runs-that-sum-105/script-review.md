# Script review: 2026-12-24-runs-that-sum-105
Blind answer 7 (D) = bank = script; variant 126 → 5 agrees.
1. MUST, sol2-table L3: "Every other length leaves a remainder" can be heard as "every second length", which is false. Fix: "All the other lengths leave a remainder."
2. NICE, verify.py: the failing lengths (4, 8, 9, 11, 12, 13, shown in the brief) were not asserted. Fix: assert them.

## Fixed
1. sol2-table L3 reworded.
2. verify.py asserts the six failing lengths and the new line.
