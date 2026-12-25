# Script review: 2026-12-24-four-hats-in-a-box

1. **MUST** sol2:5-8: "if three kids are right, we took it out three times, added it back three" describes a case that cannot happen (three right forces the fourth), and the next line counts the very same way as out 4, back 6. The two stories contradict each other. Fix: say exactly three is impossible, count the one all-right way as 1 − 4 + 6 = 3, take away 3: 12 − 3 = 9 (brief and verify.py follow).
2. **MUST** traps:1: choice C story ("forgot to add the last one back") relied on the old steps. Fix: now "took away four, one for each group of three": 8/24, and why that is wrong.
3. **NICE** sol2:1 and last trap caption: "3 times 2 times 1, 6 ways" and "of 3. 7 isn't" misread as numbers. Fix: caption overrides.

Everything else (counts, traps under their letters, variant, leaks, brief, meta) checked against a separate blind solve and holds.

## Fixed
1. Done: say exactly three is impossible, count the one all-right way as 1 − 4 + 6 = 3, take away 3: 12 − 3 = 9 (brief and verify.py follow).
2. Done: now "took away four, one for each group of three": 8/24, and why that is wrong.
3. Done: caption overrides.
